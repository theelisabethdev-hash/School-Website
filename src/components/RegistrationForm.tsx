"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import { API_BASE } from "@/lib/api";
import { trackPaymentStep, trackRegistrationSubmit } from "@/lib/analytics";

import s from "./RegistrationForm.module.css";

/* ─── helpers ─── */

function getToday() {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

/**
 * Age rules from the 2027-28 admissions poster, as on 31 March 2027:
 * [min, max) completed years. A child who turns exactly 4 on 31 March is
 * 4+ and so eligible for LKG, not Nursery (the school confirmed this).
 */
const AGE_ON = { year: 2027, monthDay: "03-31", label: "31 March 2027" };
const CLASS_AGES: Record<string, { label: string; min: number; max: number }> = {
  Nursery: { label: "Nursery", min: 3, max: 4 },
  LKG: { label: "LKG", min: 4, max: 5 },
  UKG: { label: "UKG", min: 5, max: 6 },
  CLASS1: { label: "Class I", min: 6, max: 7 },
  CLASS2: { label: "Class II", min: 7, max: 8 },
  CLASS3: { label: "Class III", min: 8, max: 9 },
  CLASS4: { label: "Class IV", min: 9, max: 10 },
  CLASS5: { label: "Class V", min: 10, max: 11 },
};

/**
 * Birth-date window for a class, compared as YYYY-MM-DD strings so there are
 * no time zones or day lengths involved. A child is N+ on 31 March Y when born
 * on or before 31 March (Y - N), and below M when born after 31 March (Y - M).
 */
function dobWindow(min: number, max: number) {
  return {
    after: `${AGE_ON.year - max}-${AGE_ON.monthDay}`, // exclusive
    onOrBefore: `${AGE_ON.year - min}-${AGE_ON.monthDay}`,
  };
}

const ddmmyyyy = (iso: string) => iso.split("-").reverse().join("-");
const dayAfter = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
};

/* ─── tiny shared sub-components ─── */

function FieldRow({ children }: { children: React.ReactNode }) {
  return <div className={s.grid}>{children}</div>;
}

const SPAN: Record<number, string> = {
  3: s.span3,
  4: s.span4,
  6: s.span6,
  12: "",
};

function Col({
  size = 3,
  label,
  required,
  hint,
  children,
}: {
  size?: 3 | 4 | 6 | 12;
  label?: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`${s.col} ${SPAN[size]}`}>
      {label && <Label text={label} required={required} />}
      {children}
      {hint && <p className={s.hint}>{hint}</p>}
    </div>
  );
}

function Label({
  text,
  required,
}: {
  text: string;
  required?: boolean;
}) {
  return (
    <label className={s.label}>
      {text}
      {required && <span className={s.req}> *</span>}
    </label>
  );
}

function Choice({
  name,
  value,
  defaultChecked,
  onChange,
}: {
  name: string;
  value: string;
  defaultChecked?: boolean;
  onChange?: () => void;
}) {
  return (
    <label className={s.choice}>
      <input
        type="radio"
        name={name}
        value={value}
        defaultChecked={defaultChecked}
        onChange={onChange}
      />
      {value}
    </label>
  );
}

function YesNo({
  name,
  defaultNo = true,
  onChange,
}: {
  name: string;
  defaultNo?: boolean;
  onChange?: (val: string) => void;
}) {
  return (
    <div className={s.choices}>
      <Choice
        name={name}
        value="Yes"
        defaultChecked={!defaultNo}
        onChange={() => onChange?.("Yes")}
      />
      <Choice
        name={name}
        value="No"
        defaultChecked={defaultNo}
        onChange={() => onChange?.("No")}
      />
    </div>
  );
}

/** A question on the left, its answer controls on the right. */
function QRow({
  question,
  children,
}: {
  question: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className={s.qrow}>
      <label className={s.question}>{question}</label>
      <div className={s.qa}>{children}</div>
    </div>
  );
}

/** A file input that also says which file was picked. Presentational only. */
function FilePicker(props: React.ComponentProps<"input">) {
  const [file, setFile] = useState<File | null>(null);
  return (
    <div className={s.file}>
      <input
        {...props}
        type="file"
        className={s.fileInput}
        onChange={(e) => setFile(e.currentTarget.files?.[0] ?? null)}
      />
      {file && (
        <p className={s.fileChosen} aria-live="polite">
          <span aria-hidden="true">&#10003;</span>
          <span>{file.name}</span>
          <span className={s.fileSize}>{formatSize(file.size)}</span>
        </p>
      )}
    </div>
  );
}

function formatSize(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function DocRow({
  letter,
  title,
  children,
}: {
  letter: string;
  title: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className={s.doc}>
      <strong className={s.docLetter}>{letter}</strong>
      <div className={s.docMain}>
        <label className={s.question}>{title}</label>
        {children}
      </div>
    </div>
  );
}

function SectionBox({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className={s.section}>
      <legend className={s.legend}>{title}</legend>
      {children}
    </fieldset>
  );
}

/* ─── main component ─── */

type Status = "idle" | "sending" | "sent" | "error";
type Page = "form" | "payment";

export default function RegistrationForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [studId, setStudId] = useState<string>("");
  const [page, setPage] = useState<Page>("form");

  // conditional field states
  const [specialNeed, setSpecialNeed] = useState(false);
  const [allergy, setAllergy] = useState(false);
  const [lastSchool, setLastSchool] = useState(false);

  // guardian auto-fill
  const fatherNameRef = useRef<HTMLInputElement>(null);
  const motherNameRef = useRef<HTMLInputElement>(null);
  const studentNameRef = useRef<HTMLInputElement>(null);
  const guardianNameRef = useRef<HTMLInputElement>(null);
  const studentNameUnderRef = useRef<HTMLInputElement>(null);

  // refs for validation
  const formRef = useRef<HTMLFormElement>(null);
  const regClassRef = useRef<HTMLSelectElement>(null);
  const studentNameInputRef = useRef<HTMLInputElement>(null);
  const dobRef = useRef<HTMLInputElement>(null);
  const nationalityRef = useRef<HTMLInputElement>(null);
  const fatherNameInputRef = useRef<HTMLInputElement>(null);
  const fatherProfRef = useRef<HTMLInputElement>(null);
  const frAddressRef = useRef<HTMLTextAreaElement>(null);
  const fMobileRef = useRef<HTMLInputElement>(null);
  const fEmailRef = useRef<HTMLInputElement>(null);
  const mNameRef = useRef<HTMLInputElement>(null);
  const childPhotoRef = useRef<HTMLInputElement>(null);
  const childCertRef = useRef<HTMLInputElement>(null);
  const residenceProofRef = useRef<HTMLInputElement>(null);
  const guardianTypeRef = useRef<HTMLInputElement>(null);
  const studentNameUnderInputRef = useRef<HTMLInputElement>(null);

  // today's date
  const today = getToday();

  function guardianAutoFill(val: string) {
    const father = fatherNameRef.current?.value || "";
    const mother = motherNameRef.current?.value || "";
    const student = studentNameRef.current?.value || "";
    if (guardianNameRef.current) {
      guardianNameRef.current.value = val === "Father" ? father : mother;
    }
    if (studentNameUnderRef.current) {
      studentNameUnderRef.current.value = student;
    }
  }

  function validateForm(): boolean {
    const regClass = regClassRef.current?.value || "";
    const studentName = studentNameInputRef.current?.value.trim() || "";
    const dob = dobRef.current?.value || "";
    const nationality = nationalityRef.current?.value.trim() || "";
    const fatherName = fatherNameInputRef.current?.value.trim() || "";
    const fatherProf = fatherProfRef.current?.value.trim() || "";
    const frAddress = frAddressRef.current?.value.trim() || "";
    const fMobile = fMobileRef.current?.value.trim() || "";
    const fEmail = fEmailRef.current?.value.trim() || "";
    const mName = mNameRef.current?.value.trim() || "";
    const childPhoto = childPhotoRef.current?.files?.length || 0;
    const childCert = childCertRef.current?.files?.length || 0;
    const residenceProof = residenceProofRef.current?.files?.length || 0;
    const guardianNameVal = guardianNameRef.current?.value.trim() || "";
    const studentNameUnder = studentNameUnderRef.current?.value.trim() || "";

    // gender
    const genderRadios = document.getElementsByName("sex") as NodeListOf<HTMLInputElement>;
    const genderChecked = Array.from(genderRadios).some((r) => r.checked);

    // category
    const categoryRadios = document.getElementsByName("category") as NodeListOf<HTMLInputElement>;
    const categoryChecked = Array.from(categoryRadios).some((r) => r.checked);

    // guardian type
    const guardianTypeRadios = document.getElementsByName("guardian_type") as NodeListOf<HTMLInputElement>;
    const guardianTypeChecked = Array.from(guardianTypeRadios).some((r) => r.checked);

    if (!regClass) {
      alert("Please select a Registration for Class");
      regClassRef.current?.focus();
      return false;
    }
    if (!studentName) {
      alert("Student name is empty");
      studentNameInputRef.current?.focus();
      return false;
    }
    if (!dob) {
      alert("Date of birth is empty");
      dobRef.current?.focus();
      return false;
    }

    // age validation (dob is YYYY-MM-DD from <input type="date">)
    const rule = CLASS_AGES[regClass];
    if (rule) {
      const { after, onOrBefore } = dobWindow(rule.min, rule.max);
      if (!(dob > after && dob <= onOrBefore)) {
        alert(
          `For ${rule.label}, the child must be ${rule.min}+ and upto ${rule.max} years as on ${AGE_ON.label}, ` +
            `i.e. born between ${ddmmyyyy(dayAfter(after))} and ${ddmmyyyy(onOrBefore)}.`,
        );
        dobRef.current?.focus();
        return false;
      }
    }

    if (!genderChecked) {
      alert("Please select Gender");
      return false;
    }
    if (!nationality) {
      alert("Nationality is empty");
      nationalityRef.current?.focus();
      return false;
    }
    if (!categoryChecked) {
      alert("Please select Category");
      return false;
    }
    if (!fatherName) {
      alert("Father name is empty");
      fatherNameInputRef.current?.focus();
      return false;
    }
    if (!fatherProf) {
      alert("Father Profession is empty");
      fatherProfRef.current?.focus();
      return false;
    }
    if (!frAddress) {
      alert("Father Residential Address is empty");
      frAddressRef.current?.focus();
      return false;
    }
    if (!fMobile) {
      alert("Father Mobile Number is empty");
      fMobileRef.current?.focus();
      return false;
    }
    if (!fEmail) {
      alert("Father Email ID is empty");
      fEmailRef.current?.focus();
      return false;
    }
    if (!mName) {
      alert("Mother name is empty");
      mNameRef.current?.focus();
      return false;
    }
    if (childPhoto === 0) {
      alert("Child Passport Photo is required");
      childPhotoRef.current?.focus();
      return false;
    }
    if (childCert === 0) {
      alert("Child Birth Certificate is required");
      childCertRef.current?.focus();
      return false;
    }
    if (residenceProof === 0) {
      alert("Residence Proof is required");
      residenceProofRef.current?.focus();
      return false;
    }
    if (!guardianNameVal) {
      alert("Guardian/Parent name in undertaking is empty");
      guardianNameRef.current?.focus();
      return false;
    }
    if (!guardianTypeChecked) {
      alert("Please select Father or Mother in undertaking");
      return false;
    }
    if (!studentNameUnder) {
      alert("Student name in undertaking is empty");
      studentNameUnderRef.current?.focus();
      return false;
    }
    return true;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = e.currentTarget;
    try {
      const res = await fetch(`${API_BASE}/register`, {
        method: "POST",
        body: new FormData(form),
      });
      if (!res.ok) throw new Error("Request failed");
      const json = await res.json();
      setStudId(json.stud_id || "");
      trackRegistrationSubmit();
      setStatus("sent");
      form.reset();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className={s.root}>
        <div className={s.done}>
          <h2 className={s.doneTitle}>Thank you!</h2>
          <p>
            Your registration has been submitted successfully
            {studId && (
              <>
                . Your form number is <strong>{studId}</strong>. Please quote it in all future communication
              </>
            )}
            . We will contact you soon.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={s.root}>
      {/* ─── Instructions ─── */}
      <div className={s.intro}>
        <div>
          <h4 className={s.introTitle}>Instructions for Filling up the Online form:</h4>
          <ul className={s.rules}>
            <li>
              Please read the instructions carefully to avoid rejection of your
              form.
            </li>
            <li>
              <b>DO NOT</b>{" "}press ENTER KEY to move from one field to another. Use
              &ldquo;TAB KEY&rdquo; or mouse control.
            </li>
            <li>
              After completing the registration form, click on{" "}
              <b>&ldquo;Continue For Payment&rdquo;</b> for final registration.
            </li>
            <li>
              <b>DO NOT</b> fill more than one form per applicant.
            </li>
            <li>Incomplete forms will not be accepted by the system.</li>
          </ul>
        </div>
        <a
          className={s.registered}
          href="https://storage.googleapis.com/the-elisabeth-gauba-scho-534b5.firebasestorage.app/Registration%20Form.pdf"
          target="_blank"
          rel="noopener noreferrer"
        >
          Already Registered, click here
        </a>
      </div>

      {/* ─── Where am I ─── */}
      <ol className={s.steps} aria-label="Registration steps">
        <li
          className={`${s.step} ${page === "form" ? s.stepNow : s.stepDone}`}
          aria-current={page === "form" ? "step" : undefined}
        >
          <span className={s.stepMark} aria-hidden="true">
            {page === "form" ? "1" : "✓"}
          </span>
          <span className={s.stepText}>Application details</span>
        </li>
        <li
          className={`${s.stepLine} ${page === "payment" ? s.stepLineDone : ""}`}
          aria-hidden="true"
        />
        <li
          className={`${s.step} ${page === "payment" ? s.stepNow : ""}`}
          aria-current={page === "payment" ? "step" : undefined}
        >
          <span className={s.stepMark} aria-hidden="true">
            2
          </span>
          <span className={s.stepText}>Payment</span>
        </li>
      </ol>

      <div className={s.stage}>
      <form ref={formRef} onSubmit={handleSubmit} encType="multipart/form-data">
        {/* ══════════════════════════ BLOCK 1 ══════════════════════════ */}
        <div id="reg-block1" style={{ display: page === "form" ? "block" : "none" }}>

          {/* ── Registration Details ── */}
          <SectionBox title="Registration Details:">
            <div className={s.body}>
              <FieldRow>
                <Col size={3} label="Registration for Class" required>
                  <select
                    ref={regClassRef}
                    name="reg_class"
                    id="reg_class"
                    className={s.control}
                    required
                    defaultValue=""
                  >
                    <option value="" disabled>Select</option>
                    <option value="Nursery">Nursery</option>
                    <option value="LKG">LKG</option>
                    <option value="UKG">UKG</option>
                    <option value="CLASS1">CLASS 1</option>
                    <option value="CLASS2">CLASS 2</option>
                    <option value="CLASS3">CLASS 3</option>
                    <option value="CLASS4">CLASS 4</option>
                    <option value="CLASS5">CLASS 5</option>
                  </select>
                </Col>
                <Col size={3} label="Academic Year" required>
                  <input
                    name="academic"
                    type="text"
                    value="2027-28"
                    readOnly
                    className={s.control}
                  />
                </Col>
                <Col size={3} label="Registration Date" required>
                  <input
                    name="today_date"
                    type="text"
                    value={today}
                    readOnly
                    className={s.control}
                  />
                </Col>
              </FieldRow>
            </div>
          </SectionBox>

          {/* ── Student Details ── */}
          <SectionBox title="Student's Details:">
            <div className={s.body}>
              <FieldRow>
                <Col size={3} label="Name of the Student" required>
                  <input
                    ref={(el) => {
                      (studentNameInputRef as React.MutableRefObject<HTMLInputElement | null>).current = el;
                      (studentNameRef as React.MutableRefObject<HTMLInputElement | null>).current = el;
                    }}
                    name="student_name"
                    id="student_name"
                    type="text"
                    maxLength={90}
                    className={s.control}
                    placeholder="Name of the Student"
                    required
                  />
                </Col>
                <Col size={3} label="Date of Birth" required>
                  <input
                    ref={dobRef}
                    name="studdob"
                    id="studdob"
                    type="date"
                    className={s.control}
                    required
                  />
                </Col>
                <Col size={3} label="Date of Birth (In words)">
                  <input
                    name="words_dob"
                    type="text"
                    maxLength={150}
                    className={s.control}
                    placeholder="Date of Birth (In words)"
                  />
                </Col>
                <Col size={3} label="Sex" required>
                  <div className={s.choices}>
                    <Choice name="sex" value="Male" defaultChecked />
                    <Choice name="sex" value="Female" />
                  </div>
                </Col>
                <Col size={3} label="Nationality" required>
                  <input
                    ref={nationalityRef}
                    name="nationality"
                    id="nationality"
                    type="text"
                    maxLength={30}
                    className={s.control}
                    placeholder="Nationality"
                    required
                  />
                </Col>
                <Col
                  size={6}
                  label="Applying Under Category"
                  required
                  hint="(In case of OBC / SC / ST, enclose a self-attested certificate)"
                >
                  <div className={s.choices}>
                    {["General", "OBC", "SC", "ST"].map((cat) => (
                      <Choice key={cat} name="category" value={cat} />
                    ))}
                  </div>
                </Col>
                <Col size={3} label="Aadhar Card No. of the child">
                  <input
                    name="adhar_card_no"
                    type="text"
                    maxLength={12}
                    className={s.control}
                    placeholder="Aadhar No"
                  />
                </Col>
              </FieldRow>
            </div>
          </SectionBox>

          {/* ── Father's Details ── */}
          <SectionBox title="Father's Details:">
            <div className={s.body}>
              <FieldRow>
                <Col size={3} label="Father's Name" required>
                  <input
                    ref={(el) => {
                      (fatherNameInputRef as React.MutableRefObject<HTMLInputElement | null>).current = el;
                      (fatherNameRef as React.MutableRefObject<HTMLInputElement | null>).current = el;
                    }}
                    name="father_name"
                    id="father_name"
                    type="text"
                    maxLength={150}
                    className={s.control}
                    placeholder="Father Name"
                    required
                  />
                </Col>
                <Col size={3} label="Profession" required>
                  <input
                    ref={fatherProfRef}
                    name="father_profession"
                    id="father_profession"
                    type="text"
                    maxLength={50}
                    className={s.control}
                    placeholder="Profession"
                    required
                  />
                </Col>
                <Col size={3} label="Is the Job Transferable?">
                  <YesNo name="job_transfer" />
                </Col>
                <Col size={3} label="Designation">
                  <input
                    name="f_designation"
                    type="text"
                    maxLength={40}
                    className={s.control}
                    placeholder="Designation"
                  />
                </Col>
                <Col size={6} label="Office Address">
                  <textarea
                    name="f_address"
                    rows={3}
                    className={s.control}
                    placeholder="Office Address"
                    maxLength={200}
                  />
                </Col>
                <Col size={6} label="Residential Address" required>
                  <textarea
                    ref={frAddressRef}
                    name="fr_address"
                    rows={3}
                    className={s.control}
                    placeholder="Residential Address"
                    maxLength={200}
                    required
                  />
                </Col>
                <Col size={3} label="Residential Telephone No">
                  <input
                    name="f_telephone"
                    type="text"
                    maxLength={12}
                    className={s.control}
                    placeholder="Residential Telephone No"
                  />
                </Col>
                <Col size={3} label="Office Telephone No">
                  <input
                    name="fo_number"
                    type="text"
                    maxLength={12}
                    className={s.control}
                    placeholder="Office Telephone No"
                  />
                </Col>
                <Col size={3} label="Mobile No" required>
                  <input
                    ref={fMobileRef}
                    name="f_mobile_no"
                    id="f_mobile_no"
                    type="tel"
                    maxLength={10}
                    className={s.control}
                    placeholder="Mobile No"
                    required
                  />
                </Col>
                <Col size={3} label="Email ID" required>
                  <input
                    ref={fEmailRef}
                    name="f_mail_id"
                    id="f_mail_id"
                    type="email"
                    maxLength={60}
                    className={s.control}
                    placeholder="Email ID"
                    required
                  />
                </Col>
              </FieldRow>
            </div>
          </SectionBox>

          {/* ── Mother's Details ── */}
          <SectionBox title="Mother's Details:">
            <div className={s.body}>
              <FieldRow>
                <Col size={3} label="Mother's Name" required>
                  <input
                    ref={(el) => {
                      (mNameRef as React.MutableRefObject<HTMLInputElement | null>).current = el;
                      (motherNameRef as React.MutableRefObject<HTMLInputElement | null>).current = el;
                    }}
                    name="m_name"
                    id="m_name"
                    type="text"
                    maxLength={80}
                    className={s.control}
                    placeholder="Mother Name"
                    required
                  />
                </Col>
                <Col size={3} label="Profession">
                  <input
                    name="m_profession"
                    type="text"
                    maxLength={40}
                    className={s.control}
                    placeholder="Profession"
                  />
                </Col>
                <Col size={3} label="Is the Job Transferable?">
                  <YesNo name="m_transfer" />
                </Col>
                <Col size={3} label="Designation">
                  <input
                    name="m_designation"
                    type="text"
                    maxLength={50}
                    className={s.control}
                    placeholder="Designation"
                  />
                </Col>
                <Col size={6} label="Office Address">
                  <textarea
                    name="mo_address"
                    rows={3}
                    className={s.control}
                    placeholder="Office Address"
                    maxLength={200}
                  />
                </Col>
                <Col size={6} label="Residential Address">
                  <textarea
                    name="mr_address"
                    rows={3}
                    className={s.control}
                    placeholder="Residential Address"
                    maxLength={200}
                  />
                </Col>
                <Col size={3} label="Residential Telephone No">
                  <input
                    name="m_telephone"
                    type="text"
                    maxLength={12}
                    className={s.control}
                    placeholder="Residential Telephone No"
                  />
                </Col>
                <Col size={3} label="Office Telephone No">
                  <input
                    name="mo_telephone"
                    type="text"
                    maxLength={12}
                    className={s.control}
                    placeholder="Office Telephone No"
                  />
                </Col>
                <Col size={3} label="Mobile No" required>
                  <input
                    name="m_mobile"
                    id="m_mobile"
                    type="tel"
                    maxLength={10}
                    className={s.control}
                    placeholder="Mother Mobile No"
                    required
                  />
                </Col>
                <Col size={3} label="Email ID" required>
                  <input
                    name="m_email_id"
                    id="m_email_id"
                    type="email"
                    maxLength={100}
                    className={s.control}
                    placeholder="Mother Email ID"
                    required
                  />
                </Col>
              </FieldRow>
            </div>
          </SectionBox>

          {/* ── Guardian's Details ── */}
          <SectionBox title="Guardian's Details:">
            <div className={s.body}>
              <FieldRow>
                <Col size={4} label="Guardian's Name">
                  <input
                    ref={guardianNameRef}
                    name="g_name"
                    type="text"
                    maxLength={100}
                    className={s.control}
                    placeholder="Guardian Name"
                  />
                </Col>
                <Col size={4} label="Relation with the child">
                  <input
                    name="g_relation"
                    type="text"
                    maxLength={50}
                    className={s.control}
                    placeholder="Relation with child"
                  />
                </Col>
                <Col size={4} label="Profession">
                  <input
                    name="g_profession"
                    type="text"
                    maxLength={50}
                    className={s.control}
                    placeholder="Profession"
                  />
                </Col>
                <Col size={4} label="Is the Job Transferable?">
                  <YesNo name="g_transer" />
                </Col>
                <Col size={4} label="Designation">
                  <input
                    name="g_designation"
                    type="text"
                    maxLength={30}
                    className={s.control}
                    placeholder="Designation"
                  />
                </Col>
                <Col size={6} label="Office Address">
                  <textarea
                    name="go_address"
                    rows={3}
                    className={s.control}
                    placeholder="Office Address"
                    maxLength={150}
                  />
                </Col>
                <Col size={6} label="Residential Address">
                  <textarea
                    name="gr_address"
                    rows={3}
                    className={s.control}
                    placeholder="Residential Address"
                    maxLength={200}
                  />
                </Col>
                <Col size={3} label="Residential Telephone No">
                  <input
                    name="g_telephone_no"
                    type="text"
                    maxLength={12}
                    className={s.control}
                    placeholder="Residential Telephone No"
                  />
                </Col>
                <Col size={3} label="Office Telephone No">
                  <input
                    name="go_telephone"
                    type="text"
                    maxLength={12}
                    className={s.control}
                    placeholder="Office Telephone No"
                  />
                </Col>
                <Col size={3} label="Mobile No">
                  <input
                    name="g_mobile"
                    type="tel"
                    maxLength={10}
                    className={s.control}
                    placeholder="Mobile No"
                  />
                </Col>
                <Col size={3} label="Email ID">
                  <input
                    name="g_mail_id"
                    type="email"
                    maxLength={100}
                    className={s.control}
                    placeholder="Email ID"
                  />
                </Col>
              </FieldRow>
            </div>
          </SectionBox>

          {/* ── Other Details ── */}
          <SectionBox title="Other Details:">
            <div className={s.body}>
              <QRow question="Are you a Single Parent?">
                <YesNo name="single_parent" />
              </QRow>

              <QRow
                question={
                  <>
                    Does the child have some special needs?{" "}
                    <em>(If yes, kindly attach Medical Certificate)</em>
                  </>
                }
              >
                <YesNo
                  name="special_child"
                  onChange={(v) => setSpecialNeed(v === "Yes")}
                />
                <input
                  name="special_child_details"
                  type="text"
                  maxLength={100}
                  className={s.control}
                  placeholder="Please specify Details"
                  disabled={!specialNeed}
                />
              </QRow>

              <QRow
                question={
                  <>
                    Is any sibling of the student studying in the school?
                    Please reply only with reference to real sister or
                    brother (Not cousins).{" "}
                    <em>(If yes, kindly give the sibling details.)</em>
                  </>
                }
              >
                <YesNo name="sibling" />
                <input
                  name="sibling_name"
                  type="text"
                  maxLength={50}
                  className={s.control}
                  placeholder="Sibling Student Name"
                />
                <input
                  name="sibling_section"
                  type="text"
                  maxLength={50}
                  className={s.control}
                  placeholder="Class &amp; Section"
                />
              </QRow>

              <QRow
                question={
                  <>
                    Name and address of last school attended (If applicable){" "}
                    <em>(If yes, kindly give the details.)</em>
                  </>
                }
              >
                <YesNo
                  name="last_school"
                  onChange={(v) => setLastSchool(v === "Yes")}
                />
                <input
                  name="last_school_name"
                  type="text"
                  maxLength={100}
                  className={s.control}
                  placeholder="Last School Name"
                  disabled={!lastSchool}
                />
                <input
                  name="last_school_address"
                  type="text"
                  maxLength={200}
                  className={s.control}
                  placeholder="Last School Address"
                  disabled={!lastSchool}
                />
              </QRow>

              <QRow question="Is either of the parents an Alumni of the school?">
                <YesNo name="alumni" />
              </QRow>

              <QRow question="Is the school transportation required?">
                <YesNo name="sc_transport" />
              </QRow>
            </div>
          </SectionBox>

          {/* ── Medical History ── */}
          <SectionBox title="Medical History of the child">
            <div className={s.body}>
              <QRow question="Blood Group">
                <input
                  name="blood_group"
                  id="blood_group"
                  type="text"
                  maxLength={20}
                  className={s.control}
                  placeholder="e.g. B+"
                />
              </QRow>
              <QRow question="General Health">
                <input
                  name="health"
                  id="health"
                  type="text"
                  maxLength={100}
                  className={s.control}
                  placeholder="General Health"
                />
              </QRow>
              <QRow
                question={
                  <>
                    Any previous record of illness / disease:{" "}
                    <em>(If yes, kindly attach a medical certificate)</em>
                  </>
                }
              >
                <YesNo name="illness" />
              </QRow>
              <QRow
                question={
                  <>
                    Is the child on any specific medication?{" "}
                    <em>(If yes, kindly attach a medical certificate)</em>
                  </>
                }
              >
                <YesNo name="medication" />
              </QRow>
              <QRow question="Does the child have allergy to any food or medication?">
                <YesNo
                  name="allergy"
                  onChange={(v) => setAllergy(v === "Yes")}
                />
                <input
                  name="allergy_specify"
                  id="allergy_specify"
                  type="text"
                  maxLength={200}
                  className={s.control}
                  placeholder="Please specify allergy"
                  disabled={!allergy}
                />
              </QRow>
            </div>
          </SectionBox>

          {/* ── Documents ── */}
          <SectionBox title="Documents">
            <div className={s.body}>
              <p className={s.note}>
                Self-attested photocopy of the following documents to be
                enclosed along with this registration form:
              </p>
              <DocRow
                letter="a)"
                title={
                  <>
                    Child Passport Photo <span className={s.req}>*</span>
                  </>
                }
              >
                <FilePicker
                  ref={childPhotoRef}
                  name="child_photo"
                  id="child_photo"
                  accept="image/*"
                />
              </DocRow>
              <DocRow
                letter="b)"
                title={
                  <>
                    Birth Certificate of the child{" "}
                    <span className={s.req}>*</span>
                  </>
                }
              >
                <FilePicker
                  ref={childCertRef}
                  name="child_cert"
                  id="child_cert"
                  accept="image/*"
                />
              </DocRow>
              <DocRow
                letter="c)"
                title={
                  <>
                    Residence Proof (Aadhar Card / Voter ID / Polling Card
                    of either parent) <span className={s.req}>*</span>
                  </>
                }
              >
                <FilePicker
                  ref={residenceProofRef}
                  name="residence_proof"
                  id="residence_proof"
                  accept="image/*"
                />
              </DocRow>
              <DocRow
                letter="d)"
                title={
                  <>
                    Aadhar Card of the Child <em>(Not Mandatory)</em>
                  </>
                }
              >
                <FilePicker
                  name="adhar_card"
                  id="adhar_card"
                  accept="image/*"
                />
              </DocRow>
              <DocRow
                letter="e)"
                title={
                  <>
                    Certified copy of school report card of the last
                    academic year (if applicable){" "}
                    <em>(Not Mandatory)</em>
                  </>
                }
              >
                <FilePicker
                  name="cert_copy"
                  id="cert_copy"
                  accept="image/*"
                />
              </DocRow>
            </div>
          </SectionBox>

          {/* ── Undertaking ── */}
          <SectionBox title="Undertaking">
            <div className={s.body}>
              <p className={s.statement}>
                <span className={s.word}>I</span>{" "}
                <input
                  ref={guardianNameRef}
                  name="guardian_name"
                  id="guardian_name"
                  type="text"
                  placeholder="Parent Name"
                  className={`${s.control} ${s.inlineInput}`}
                />
                <span className={s.choices}>
                  <Choice
                    name="guardian_type"
                    value="Father"
                    onChange={() => guardianAutoFill("Father")}
                  />
                  <Choice
                    name="guardian_type"
                    value="Mother"
                    onChange={() => guardianAutoFill("Mother")}
                  />
                </span>{" "}
                <span className={s.word}>of</span>{" "}
                <input
                  ref={studentNameUnderRef}
                  name="student_name_under"
                  id="student_name_under"
                  type="text"
                  placeholder="Student Name"
                  className={`${s.control} ${s.inlineInput}`}
                />{" "}
                <span className={`${s.word} ${s.wordText}`}>
                  hereby declare that the information given by me is
                  correct. Admission of child may be cancelled if any
                  information is found to be false.
                </span>
              </p>
              <div className={s.signoff}>
                <p>
                  <span className={s.signLabel}>Signature Of Parent</span>
                  <span className={s.signLine} aria-hidden="true">
                    ..............................
                  </span>
                </p>
                <p>
                  <span className={s.signLabel}>Date</span>
                  <span className={s.signLine} aria-hidden="true">
                    ..............................
                  </span>
                </p>
              </div>

              <p className={s.fee}>
                Registration form fee <strong>₹25</strong>
              </p>

              <div className={s.actions}>
                <button
                  type="button"
                  className={s.btn}
                  onClick={() => {
                    if (!validateForm()) return;
                    // The browser also checks every required/typed field when the form is
                    // submitted, but by then page 1 is hidden: it can't show its message and
                    // Submit silently does nothing. Catch those fields while they're visible.
                    const invalid = formRef.current?.querySelector<HTMLInputElement>(
                      "#reg-block1 input:invalid, #reg-block1 select:invalid, #reg-block1 textarea:invalid",
                    );
                    if (invalid) {
                      invalid.reportValidity();
                      return;
                    }
                    trackPaymentStep();
                    setPage("payment");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  Continue For Payment
                </button>
              </div>
            </div>
          </SectionBox>
        </div>

        {/* ══════════════════════════ BLOCK 2 – Payment ══════════════════════════ */}
        <div id="reg-block2" style={{ display: page === "payment" ? "block" : "none" }}>
          <SectionBox title="QR Code Payment Section:">
            <div className={s.body}>
              <p className={`${s.fee} ${s.feePay}`}>
                Amount to pay <strong>₹25</strong>
              </p>

              <p className={s.payLead}>
                Scan the QR code below and fill in all the payment details:
              </p>

              <div className={s.pay}>
                <div className={s.qrFrame}>
                  <Image
                    src="/images/qr_code.jpeg"
                    alt="Payment QR Code"
                    width={220}
                    height={220}
                    className={s.qr}
                  />
                </div>

                <FieldRow>
                  <Col size={6} label="Name" required>
                    <input
                      name="per_name"
                      type="text"
                      className={s.control}
                      placeholder="Name"
                      required
                    />
                  </Col>
                  <Col size={6} label="Email" required>
                    <input
                      name="per_email"
                      type="email"
                      className={s.control}
                      placeholder="Email ID"
                      required
                    />
                  </Col>
                  <Col size={6} label="Mobile Number" required>
                    <input
                      name="per_mobile"
                      type="tel"
                      className={s.control}
                      placeholder="Mobile Number"
                      required
                    />
                  </Col>
                  <Col size={6} label="Payment Screenshot (jpg/png image)" required>
                    <FilePicker
                      name="payement_image"
                      accept="image/*"
                      required
                    />
                  </Col>
                  <Col size={6} label="Transaction Number" required>
                    <input
                      name="trans_id"
                      type="text"
                      className={s.control}
                      placeholder="Transaction Number"
                      required
                    />
                  </Col>
                  <Col size={6} label="Payment Date &amp; Time" required>
                    <input
                      name="per_date_time"
                      type="text"
                      maxLength={20}
                      className={s.control}
                      placeholder="e.g. 23-07-2026 10:30 AM"
                      required
                    />
                  </Col>
                </FieldRow>
              </div>

              {/* Back & Submit buttons */}
              <div className={s.actions}>
                <button
                  type="button"
                  className={`${s.btn} ${s.btnGhost}`}
                  onClick={() => {
                    setPage("form");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  ← Back
                </button>
                <button
                  type="submit"
                  className={s.btn}
                  disabled={status === "sending"}
                >
                  {status === "sending" ? "Submitting…" : "Submit Registration"}
                </button>
              </div>

              {status === "error" && (
                <p role="alert" className={s.error}>
                  Submission failed. Please check your details and try again.
                </p>
              )}
            </div>
          </SectionBox>
        </div>
      </form>
      </div>
    </div>
  );
}
