"use client";

import { useRef } from "react";

/** The certificate picture; a click opens it large in a window (Escape, the button or a click outside close it). */
export function CertViewer({ src, alt }: { src: string; alt: string }) {
  const dlg = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="sv-tccert" aria-haspopup="dialog" aria-label="View the TAYLLORCOX certificate" onClick={() => dlg.current?.showModal()}>
        <img src={src} alt={alt} loading="lazy" />
        <span>View certificate</span>
      </button>
      <dialog ref={dlg} className="sv-vdlg sv-tccert__dlg" aria-label="Certificate" onClick={(e) => { if (e.target === e.currentTarget) dlg.current?.close(); }}>
        <div className="sv-vdlg__in">
          <button type="button" className="sv-vdlg__x" aria-label="Close" onClick={() => dlg.current?.close()}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
          <img src={src} alt={alt} />
        </div>
      </dialog>
    </>
  );
}
