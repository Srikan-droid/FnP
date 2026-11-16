import { useRef } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { useModalLayer } from "./modalLayer";

/**
 * Overlay plus dialog box. Clicking the overlay or pressing Escape cancels, unless the dialog holds
 * something typed that would be lost (dismissible=false): then only its own Cancel does. Clicks
 * inside the box do not. While it is open, Tab stays inside it and the page behind does not
 * scroll; focus goes into it on opening (to a field that asks for it, or its first control) and
 * back to what had it on closing. Portalled by default so a dialog opened from deep in a page still
 * covers the whole viewport.
 */
export default function Modal({
  labelledBy,
  wide = false,
  panel = false,
  portal = true,
  dismissible = true,
  onClose,
  children,
}: {
  labelledBy: string;
  wide?: boolean;
  /** A side panel along the right edge (full screen on a phone) rather than a box in the middle. */
  panel?: boolean;
  portal?: boolean;
  dismissible?: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  useModalLayer(box, { onClose, dismissible });

  const dialog = (
    <div
      className={`modal-overlay${panel ? " is-panel" : ""}`}
      role="presentation"
      onClick={() => dismissible && onClose()}
    >
      <div
        ref={box}
        tabIndex={-1}
        className={`modal${wide ? " modal-wide" : ""}${panel ? " modal-panel" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
  return portal ? createPortal(dialog, document.body) : dialog;
}

/** The coloured strip at the top of a dialog stating what the action does. */
export function ModalBanner({
  tone,
  icon,
  titleId,
  title,
  children,
}: {
  tone: "good" | "critical" | "info";
  icon: ReactNode;
  titleId: string;
  title: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={`modal-banner is-${tone}`}>
      {icon}
      <div>
        <h2 id={titleId}>{title}</h2>
        <p>{children}</p>
      </div>
    </div>
  );
}

/** A required free-text field: a dialog cannot be confirmed until it has something in it. */
export function RequiredTextArea({
  id,
  label,
  value,
  onChange,
  placeholder,
  hint,
  maxLength,
}: {
  id: string;
  label: ReactNode;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  hint: string;
  /** The longest text the server accepts. */
  maxLength: number;
}) {
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {label}
        <span className="required-mark" aria-hidden="true">
          *
        </span>
      </label>
      <textarea
        id={id}
        className="input textarea"
        rows={4}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        autoFocus
      />
      {value.trim().length === 0 && <p className="field-hint">{hint}</p>}
    </div>
  );
}
