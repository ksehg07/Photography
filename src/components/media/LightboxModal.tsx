"use client";

import { useEffect, useId, useRef } from "react";
import type { CloudinaryAsset } from "@/types/media";
import { CloudinaryImage } from "./CloudinaryImage";

interface LightboxModalProps {
  assets: CloudinaryAsset[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

export function LightboxModal({
  assets,
  activeIndex,
  onClose,
  onNavigate,
}: LightboxModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const isOpen =
    activeIndex !== null && activeIndex >= 0 && activeIndex < assets.length;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Sync React state when browser closes native <dialog> via Esc or light-dismiss
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      onClose();
    };

    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [onClose]);

  // Fallback for browsers without <dialog closedby="any"> (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  // Arrow key navigation while open
  useEffect(() => {
    if (!isOpen || activeIndex === null) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft" && activeIndex > 0) {
        onNavigate(activeIndex - 1);
      } else if (event.key === "ArrowRight" && activeIndex < assets.length - 1) {
        onNavigate(activeIndex + 1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, activeIndex, assets.length, onNavigate]);

  const current = isOpen && activeIndex !== null ? assets[activeIndex] : null;

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby={titleId}
      className="m-auto max-h-[92vh] w-full max-w-5xl rounded-xl bg-background p-4 text-foreground shadow-none outline-none sm:p-6"
    >
      {current && activeIndex !== null && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-ink-muted">
            <h1 id={titleId} className="sr-only">
              {current.alt}
            </h1>
            <span>
              {activeIndex + 1} / {assets.length}
            </span>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="px-2 py-1 text-foreground transition-colors hover:text-primary"
            >
              Close
            </button>
          </div>

          <div className="flex max-h-[72vh] items-center justify-center overflow-hidden rounded-lg bg-surface-subtle">
            <CloudinaryImage
              asset={current}
              sizes="95vw"
              priority
              className="max-h-[70vh] w-auto object-contain"
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => onNavigate(activeIndex - 1)}
              className="text-[11px] uppercase tracking-[0.16em] text-ink-muted transition-colors hover:text-primary disabled:opacity-30"
            >
              &larr; Prev
            </button>

            {current.caption && (
              <p className="text-center text-xs text-ink-muted">
                {current.caption}
              </p>
            )}

            <button
              type="button"
              disabled={activeIndex === assets.length - 1}
              onClick={() => onNavigate(activeIndex + 1)}
              className="text-[11px] uppercase tracking-[0.16em] text-ink-muted transition-colors hover:text-primary disabled:opacity-30"
            >
              Next &rarr;
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
