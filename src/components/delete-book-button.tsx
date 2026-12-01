"use client";

import { useEffect, useRef, useState } from "react";
import { buttonStyles } from "./button-styles";

type Props = { bookTitle: string; onConfirm: () => void; disabled?: boolean };

/** Two-step delete: "Eliminar" asks "¿Seguro?" inline instead of using window.confirm. */
export function DeleteBookButton({ bookTitle, onConfirm, disabled }: Props) {
  const [confirming, setConfirming] = useState(false);
  const deleteRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);

  // Keyboard users keep their place: the safe option gets focus when asking, "Eliminar" when leaving.
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (confirming ? cancelRef : deleteRef).current?.focus();
  }, [confirming]);

  const toggle = (next: boolean) => {
    moveFocus.current = true;
    setConfirming(next);
  };

  if (!confirming) {
    return (
      <button
        ref={deleteRef}
        type="button"
        disabled={disabled}
        aria-label={`Eliminar ${bookTitle}`}
        onClick={() => toggle(true)}
        className={buttonStyles({ variant: "ghost", size: "sm", className: "hover:text-danger" })}
      >
        Eliminar
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label={`Confirmar eliminación de ${bookTitle}`}
      className="flex flex-wrap items-center gap-1.5"
    >
      <span className="text-sm font-medium text-danger">¿Seguro?</span>
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          toggle(false);
          onConfirm();
        }}
        className={buttonStyles({ variant: "danger", size: "sm" })}
      >
        Sí, eliminar
      </button>
      <button
        ref={cancelRef}
        type="button"
        disabled={disabled}
        onClick={() => toggle(false)}
        className={buttonStyles({ variant: "ghost", size: "sm" })}
      >
        Cancelar
      </button>
    </div>
  );
}
