"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import Lightbox from "@/components/Lightbox";

const FEATURE_TILE_INDEX = 0;
const WIDE_TILE_INDEX = 5;

function tileSpan(i: number) {
  if (i === FEATURE_TILE_INDEX) return "col-span-2 row-span-2";
  if (i === WIDE_TILE_INDEX) return "col-span-2";
  return "";
}

export default function GalleryGrid({ images }: { images: string[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  function openPhoto(i: number) {
    setOpen(i);
    dialogRef.current?.showModal();
  }

  return (
    <>
      <ul className="grid auto-rows-[9rem] grid-flow-dense grid-cols-2 gap-2 sm:auto-rows-[12rem] sm:gap-3 lg:auto-rows-[14rem] lg:grid-cols-4">
        {images.map((src, i) => (
          <li key={`${src}-${i}`} className={tileSpan(i)}>
            <button
              type="button"
              aria-label={`Open photo ${i + 1}`}
              onClick={() => openPhoto(i)}
              className="group relative block size-full overflow-hidden rounded-photo bg-mist"
            >
              <Image
                src={src}
                alt="School gallery"
                fill
                sizes={i === FEATURE_TILE_INDEX ? "(min-width: 1280px) 608px, 100vw" : "(min-width: 1280px) 296px, 50vw"}
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </button>
          </li>
        ))}
      </ul>
      <dialog ref={dialogRef} aria-label="Our Gallery" onClose={() => setOpen(null)} className="bg-transparent">
        {open !== null && (
          <Lightbox
            images={images}
            title="Our Gallery"
            index={open}
            onIndex={setOpen}
            onClose={() => dialogRef.current?.close()}
          />
        )}
      </dialog>
    </>
  );
}
