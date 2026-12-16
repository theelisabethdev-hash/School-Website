"use client";

import { useContactForm } from "@/lib/useContactForm";

type Field = {
  name: string;
  label: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
};

const fields: Field[] = [
  { name: "name", label: "Name", autoComplete: "name", required: true },
  { name: "mobile", label: "Phone No", type: "tel", autoComplete: "tel" },
  { name: "email", label: "Email ID", type: "email", autoComplete: "email", required: true },
  { name: "subject", label: "Subject" },
];

const labelClass = "flex flex-col gap-2 text-small font-medium text-royal";
const controlClass =
  "w-full rounded-field border border-line bg-white px-4 text-body text-ink hover:border-royal focus-visible:outline-royal";

export default function MessageForm() {
  const { status, handleSubmit } = useContactForm();

  return (
    <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
      {fields.map(({ label, ...field }) => (
        <label key={field.name} className={labelClass}>
          {label}
          <input {...field} className={`${controlClass} h-12`} />
        </label>
      ))}
      <label className={`${labelClass} sm:col-span-2`}>
        Message
        <textarea name="message" rows={4} required className={`${controlClass} min-h-36 py-3`} />
      </label>
      <div className="flex flex-col items-start gap-4 sm:col-span-2">
        <button
          type="submit"
          disabled={status === "sending"}
          className="h-12 rounded-field bg-royal px-8 font-bold text-white hover:bg-sun hover:text-ink disabled:opacity-60"
        >
          {status === "sending" ? "Sending…" : "Send Message"}
        </button>
        {status === "sent" && (
          <p role="status" className="font-medium text-royal">
            Thank you! Your message has been sent — we will get back to you soon.
          </p>
        )}
        {status === "error" && (
          <p role="alert" className="font-medium text-ink">
            Sorry, the message could not be sent. Please try again, or email us directly.
          </p>
        )}
      </div>
    </form>
  );
}
