"use client";

import { useEffect, useId, useRef } from "react";

interface DeleteConfirmDialogProps {
  open: boolean;
  itemTitle: string;
  itemType: string;
  pending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteConfirmDialog({
  open,
  itemTitle,
  itemType,
  pending,
  onCancel,
  onConfirm,
}: DeleteConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => onCancel();
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [onCancel]);

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby={titleId}
      className="m-auto w-full max-w-md rounded-xl border border-border bg-background p-6 text-foreground outline-none"
    >
      <h2 id={titleId} className="font-serif text-xl text-foreground">
        Delete {itemType}?
      </h2>
      <p className="mt-2 text-xs leading-relaxed text-ink-muted">
        You are about to permanently delete{" "}
        <strong className="font-medium text-foreground">{itemTitle}</strong>.
        This action cannot be undone.
      </p>

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={pending}
          className="rounded-full border border-border px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-ink-muted hover:border-foreground hover:text-foreground disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={pending}
          className="rounded-full bg-primary px-5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-background hover:opacity-90 disabled:opacity-50"
        >
          {pending ? "Deleting..." : "Delete"}
        </button>
      </div>
    </dialog>
  );
}
