"use client";
import { useEffect, useRef } from "react";
import type { UiStrings } from "../../lib/ui-strings";

// The local-privacy gate the owner requires before this tool writes to
// localStorage or before it exports/prints: a modal that names exactly what
// stays on the device and what an exported file carries. Continue runs the
// action the visitor asked for; cancel returns to the tool unchanged.
export default function LocalPrivacyModal({
  t,
  kind,
  onContinue,
  onCancel,
}: {
  t: UiStrings;
  kind: "local" | "export";
  onContinue: () => void;
  onCancel: () => void;
}) {
  const continueRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    continueRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);
  const isExport = kind === "export";
  return (
    <div className="modal-mask" role="presentation">
      <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="privacy-modal-title">
        <h3 id="privacy-modal-title">{isExport ? t.modalExportTitle : t.modalLocalTitle}</h3>
        <p>{isExport ? t.modalExportBody : t.modalLocalBody}</p>
        <div className="modal-actions">
          <button ref={continueRef} type="button" className="btn-secondary" onClick={onContinue}>
            {t.modalContinue}
          </button>
          <button type="button" className="link-quiet" onClick={onCancel}>
            {t.modalCancel}
          </button>
        </div>
      </div>
    </div>
  );
}
