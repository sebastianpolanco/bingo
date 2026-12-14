import { useEffect } from "react";
import { createPortal } from "react-dom";

/**
 * Ventana emergente sobre toda la página.
 * Se monta en <body> (portal): si quedara dentro de un panel con efectos como
 * backdrop-filter, la ventana quedaría encerrada en ese panel en vez de cubrir la pantalla.
 */
export default function Modal({ onClose, labelledBy, className = "", children }) {
  useEffect(() => {
    const onKey = e => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby={labelledBy} onClick={onClose}>
      <div className={`modal-box ${className}`} onClick={e => e.stopPropagation()}>
        {children}
      </div>
    </div>,
    document.body
  );
}
