"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { getAuth } from "firebase/auth";
import { app } from "@/lib/firebase";
import { exportToCSV } from "@/lib/export";
import {
  type FormUpload,
  type LoadState,
  type Registration,
  type SortKey,
  type Tab,
  DEFAULT_SORT,
  SORTS,
  classLabel,
  compareClassKeys,
  currentSession,
  isSortKey,
  matchesRegistration,
  matchesUpload,
  sessionsOf,
} from "./model";
import { registrationRows, uploadRows } from "./exportRows";
import { Drawer } from "./Drawer";
import { buildApplicationPdf } from "./applicationPdf";
import { PrintStyles, printScope } from "./PrintStyles";
import { RegistrationDetails } from "./RegistrationDetails";
import { RegistrationsTable } from "./RegistrationsTable";
import { UploadDetails } from "./UploadDetails";
import { UploadsTable } from "./UploadsTable";
import { Notice, Skeleton } from "./TableState";
import s from "./admissions.module.css";

const auth = getAuth(app);
const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "/api";

async function fetchAll(): Promise<LoadState> {
  const token = await auth.currentUser?.getIdToken();
  const headers = { Authorization: `Bearer ${token}` };
  const [reg, sub] = await Promise.all([
    fetch(`${API_BASE}/admin/registrations`, { headers }),
    fetch(`${API_BASE}/admin/submissions`, { headers }),
  ]);
  if (!reg.ok || !sub.ok) throw new Error(`Admissions API returned ${reg.status} and ${sub.status}`);
  const [registrations, uploads] = await Promise.all([reg.json(), sub.json()]);
  return {
    status: "ready",
    registrations: Array.isArray(registrations) ? registrations : [],
    uploads: Array.isArray(uploads) ? uploads : [],
  };
}

function useAdmissions() {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const run = useRef(0);
  const fetchInto = useCallback(() => {
    const id = ++run.current;
    fetchAll().then(
      (next) => id === run.current && setState(next),
      (err) => {
        console.error("Failed to load admissions data", err);
        if (id === run.current) setState({ status: "error" });
      },
    );
  }, []);
  useEffect(fetchInto, [fetchInto]);
  const reload = useCallback(() => {
    setState({ status: "loading" });
    fetchInto();
  }, [fetchInto]);
  const removeRegistration = useCallback((id: string) => {
    setState((prev) => (prev.status === "ready" ? { ...prev, registrations: prev.registrations.filter((r) => r.id !== id) } : prev));
  }, []);
  return [state, reload, removeRegistration] as const;
}

function AdmissionsPage() {
  const pathname = usePathname();
  const params = useSearchParams();
  const [state, reload, removeRegistration] = useAdmissions();

  const tab: Tab = params.get("tab") === "uploads" ? "uploads" : "online";
  const urlQuery = params.get("q") ?? "";
  const cls = params.get("class") ?? "";
  const yearParam = params.get("year") ?? "";
  const openId = params.get("open");
  const sortParam = params.get("sort");
  const sortKey: SortKey = isSortKey(sortParam) && (tab === "online" || SORTS.find((x) => x.key === sortParam)?.compareUpload) ? sortParam : DEFAULT_SORT;

  // The input keeps its own copy so typing never waits on the router.
  const [query, setQuery] = useState(urlQuery);

  // The URL changed without us typing (back/forward): show its search.
  const [seenUrlQuery, setSeenUrlQuery] = useState(urlQuery);
  if (urlQuery !== seenUrlQuery) {
    setSeenUrlQuery(urlQuery);
    if (urlQuery.trim() !== query.trim()) setQuery(urlQuery);
  }

  // history.replaceState, not router.replace: on the production build the
  // router ignored search-only changes to this static page when it was opened
  // with ?open=, so the drawer could not be closed. Next.js syncs
  // useSearchParams with replaceState, and window.location updates at once,
  // so back-to-back updates never drop a param.
  const update = useCallback(
    (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(window.location.search);
      for (const [k, v] of Object.entries(patch)) {
        if (v) next.set(k, v);
        else next.delete(k);
      }
      const qs = next.toString();
      window.history.replaceState(null, "", qs ? `${pathname}?${qs}` : pathname);
    },
    [pathname],
  );

  const ready = state.status === "ready";
  const registrations = useMemo<Registration[]>(() => (state.status === "ready" ? state.registrations : []), [state]);
  const uploads = useMemo<FormUpload[]>(() => (state.status === "ready" ? state.uploads : []), [state]);

  const sessions = useMemo(() => sessionsOf(registrations), [registrations]);
  // A year that is not in the data (a stale link) counts as all years.
  const year = tab === "online" && sessions.includes(yearParam) ? yearParam : "";
  const searched = useMemo(
    () => registrations.filter((r) => (!year || r.academic === year) && matchesRegistration(r, query)),
    [registrations, year, query],
  );
  const classCounts = useMemo(() => {
    const keys = [...new Set(registrations.map((r) => r.reg_class))].sort(compareClassKeys);
    return keys.map((key) => ({ key, count: searched.filter((r) => r.reg_class === key).length }));
  }, [registrations, searched]);

  const visibleRegs = useMemo(() => {
    const compare = SORTS.find((x) => x.key === sortKey)!.compare;
    return searched.filter((r) => !cls || r.reg_class === cls).sort(compare);
  }, [searched, cls, sortKey]);
  const visibleUploads = useMemo(() => {
    const compare = SORTS.find((x) => x.key === sortKey)!.compareUpload ?? SORTS[0].compareUpload!;
    return uploads.filter((u) => matchesUpload(u, query)).sort(compare);
  }, [uploads, query, sortKey]);

  const online = tab === "online";
  const visible = online ? visibleRegs : visibleUploads;
  const total = online ? registrations.length : uploads.length;
  const session = currentSession(registrations);

  const ids = visible.map((x) => x.id);
  const openIndex = openId ? ids.indexOf(openId) : -1;
  const openReg = online && openId ? registrations.find((x) => x.id === openId) : undefined;
  const openUpload = !online && openId ? uploads.find((x) => x.id === openId) : undefined;

  const openRow = (id: string) => update({ open: id });
  const closeDrawer = () => {
    update({ open: null });
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-row-id="${CSS.escape(openId ?? "")}"]`)?.focus());
  };
  const step = (delta: number) => {
    if (openIndex < 0) return;
    const id = ids[openIndex + delta];
    if (id) update({ open: id });
  };

  const setTab = (next: Tab) => update({ tab: next === "uploads" ? "uploads" : null, class: null, year: null, open: null });
  const onQuery = (value: string) => {
    setQuery(value);
    update({ q: value.trim() ? value : null });
  };
  const clearAll = () => {
    setQuery("");
    update({ q: null, class: null, year: null });
  };

  const [printingId, setPrintingId] = useState<string | null>(null);
  const printApplication = async (r: Registration) => {
    setPrintingId(r.id);
    try {
      const bytes = await buildApplicationPdf(r);
      const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }));
      const tab = window.open(url);
      if (tab) tab.onload = () => tab.print();
      else {
        // Popup blocked: download the file instead.
        const a = document.createElement("a");
        a.href = url;
        a.download = `${(r.stud_id || r.student_name || "application").replace(/[\\/\s]+/g, "-")}.pdf`;
        a.click();
      }
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err) {
      console.error("Print generation error:", err);
      alert("Couldn't prepare the form. Please try again.");
    } finally {
      setPrintingId(null);
    }
  };

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const deleteRegistration = async (r: Registration) => {
    const label = [r.stud_id, r.student_name && `(${r.student_name})`].filter(Boolean).join(" ") || "this registration";
    if (!confirm(`Delete registration ${label}? This cannot be undone.`)) return;
    setDeletingId(r.id);
    try {
      const token = await auth.currentUser?.getIdToken();
      const res = await fetch(`${API_BASE}/admin/registrations/${r.id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error(`Delete returned ${res.status}`);
      removeRegistration(r.id);
      if (new URLSearchParams(window.location.search).get("open") === r.id) update({ open: null });
    } catch (err) {
      console.error("Delete registration error:", err);
      alert("Couldn't delete the registration. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  const exportCsv = () =>
    online ? exportToCSV(registrationRows(visibleRegs), "online_registrations") : exportToCSV(uploadRows(visibleUploads), "uploaded_registration_forms");

  const noun = online ? "registrations" : "uploaded forms";
  const sorts = SORTS.filter((x) => online || x.compareUpload);

  let content;
  if (state.status === "loading") content = <Skeleton />;
  else if (state.status === "error")
    content = <Notice text="Couldn't load registrations. Check your connection and try again." action="Try again" onAction={reload} />;
  else if (total === 0)
    content = (
      <Notice
        text={online ? "No online registrations yet. New registrations appear here as parents submit the form." : "No uploaded forms yet. Forms that parents upload appear here."}
      />
    );
  else if (visible.length === 0)
    content = (
      <Notice
        title={query.trim() ? `No ${noun} match "${query.trim()}".` : `No ${noun} in ${[year, cls && classLabel(cls)].filter(Boolean).join(", ")}.`}
        text={online ? "Try a different spelling, a phone number, another class, or another year." : "Try a different spelling or a phone number."}
        action="Clear search and filters"
        onAction={clearAll}
      />
    );
  else
    content = online ? (
      <RegistrationsTable rows={visibleRegs} currentSession={session} openId={openId} onOpen={openRow} />
    ) : (
      <UploadsTable rows={visibleUploads} openId={openId} onOpen={openRow} />
    );

  const position = openIndex >= 0 ? { index: openIndex + 1, total: visible.length } : null;
  const drawerCommon = { position, onPrev: () => step(-1), onNext: () => step(1), onClose: closeDrawer };

  return (
    <div className={s.page}>
      <PrintStyles />

      <div className={`${s.header} ${s.noPrint}`}>
        <div>
          <h2 className="Main_header">Admissions</h2>
          <p className={s.lead}>{session ? `Registrations for ${session} and uploaded forms.` : "Online registrations and uploaded forms."}</p>
        </div>
        <div className={s.actions}>
          <button type="button" className={s.btn} onClick={exportCsv} disabled={!ready || visible.length === 0}>
            <i className="fa fa-download" aria-hidden="true" /> Export {visible.length} {visible.length === 1 ? "row" : "rows"}
          </button>
          <button type="button" className={s.btn} onClick={() => printScope("list")} disabled={!ready || visible.length === 0}>
            <i className="fa fa-print" aria-hidden="true" /> Print list
          </button>
        </div>
      </div>

      <div className={`${s.tabs} ${s.noPrint}`} role="group" aria-label="Admission records">
        {(["online", "uploads"] as const).map((t) => (
          <button key={t} type="button" className={`${s.tab} ${tab === t ? s.tabActive : ""}`} aria-pressed={tab === t} onClick={() => setTab(t)}>
            {t === "online" ? "Online registrations" : "Form uploads"}
            {ready && <span className={s.tabCount}>{t === "online" ? registrations.length : uploads.length}</span>}
          </button>
        ))}
      </div>

      <div className={`${s.toolbar} ${s.noPrint}`}>
        <div className={s.toolbarRow}>
          <div className={s.search}>
            <i className={`fa fa-search ${s.searchIcon}`} aria-hidden="true" />
            <input
              className={s.input}
              type="text"
              value={query}
              placeholder={online ? "Search form no., name, phone or email" : "Search parent, phone or transaction ID"}
              aria-label="Search"
              onChange={(e) => onQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && query && onQuery("")}
            />
            {query && (
              <button type="button" className={s.clear} aria-label="Clear search" onClick={() => onQuery("")}>
                <i className="fa fa-times" aria-hidden="true" />
              </button>
            )}
          </div>
          <div className={s.filters}>
            {online && ready && sessions.length > 0 && (
              <label className={s.sort}>
                Year
                <select className={s.select} value={year} onChange={(e) => update({ year: e.target.value || null })}>
                  <option value="">All years</option>
                  {sessions.map((x) => (
                    <option key={x} value={x}>
                      {x}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className={s.sort}>
              Sort
              <select className={s.select} value={sortKey} onChange={(e) => update({ sort: e.target.value === DEFAULT_SORT ? null : e.target.value })}>
                {sorts.map((x) => (
                  <option key={x.key} value={x.key}>
                    {x.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <div className={s.toolbarRow}>
          {online && ready ? (
            <div className={s.chips} role="group" aria-label="Filter by class">
              <Chip label="All" count={searched.length} active={!cls} onClick={() => update({ class: null })} />
              {classCounts.map(({ key, count }) => (
                <Chip key={key} label={classLabel(key)} count={count} active={cls === key} onClick={() => update({ class: key })} />
              ))}
            </div>
          ) : (
            <span />
          )}
          {ready && (
            <span className={s.showing} aria-live="polite">
              Showing {visible.length} of {total}
            </span>
          )}
        </div>
      </div>

      <div className={s.shell} data-print-region="list">
        <h3 className={s.printTitle}>
          {online ? "Online registrations" : "Form uploads"}, {visible.length} of {total}
          {year ? `, ${year}` : ""}
          {cls ? `, ${classLabel(cls)}` : ""}
          {query.trim() ? `, matching "${query.trim()}"` : ""}
        </h3>
        {content}
      </div>

      {openReg && (
        <Drawer
          {...drawerCommon}
          onPrint={() => printApplication(openReg)}
          printing={printingId === openReg.id}
          onDelete={() => deleteRegistration(openReg)}
          deleting={deletingId === openReg.id}
          heading={openReg.stud_id || "No form number"} name={openReg.student_name} meta={`${classLabel(openReg.reg_class)}, ${openReg.academic}`}>
          <RegistrationDetails r={openReg} />
        </Drawer>
      )}
      {openUpload && (
        <Drawer {...drawerCommon} heading={openUpload.per_name} meta="Uploaded registration form">
          <UploadDetails u={openUpload} />
        </Drawer>
      )}
    </div>
  );
}

function Chip({ label, count, active, onClick }: { label: string; count: number; active: boolean; onClick: () => void }) {
  return (
    <button type="button" className={`${s.chip} ${active ? s.chipActive : ""}`} aria-pressed={active} onClick={onClick}>
      {label}
      <span className={s.chipCount}>{count}</span>
    </button>
  );
}

export default function AdmissionsManagerPage() {
  return (
    <Suspense fallback={null}>
      <AdmissionsPage />
    </Suspense>
  );
}
