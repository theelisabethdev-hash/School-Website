"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import CloseButton from "./CloseButton";

export default function AdmissionPopup() {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label="Admission Notice"
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      className="m-auto max-h-none max-w-none overflow-visible bg-transparent p-0 backdrop:bg-ink/75"
    >
      <div className="relative">
        <Image
          src="/images/admission-2027-28.jpg"
          width={950}
          height={1187}
          loading="eager"
          alt="Admissions open for 2027-28: Nursery, LKG, UKG and Class I. Forms available offline and online from 1 December 2026."
          className="h-auto max-h-[calc(100dvh-2rem)] w-auto max-w-[calc(100vw-2rem)] rounded-photo shadow-raised"
        />
        <CloseButton
          autoFocus
          onClick={() => dialog.current?.close()}
          className="absolute top-1.5 right-1.5 rounded-full sm:top-3 sm:right-3 bg-ink text-white ring-2 ring-white hover:bg-royal"
        />
      </div>
    </dialog>
  );
}
