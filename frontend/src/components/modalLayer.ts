import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";

/** What Tab moves between inside a dialog. */
export const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** The modal layers open (dialogs, the summary pane), oldest first: only the one on top answers
 * Escape and Tab. */
const openDialogs: symbol[] = [];

/**
 * What makes a layer modal, for Modal and the assessment summary pane alike. While it is open, Tab
 * stays inside it, Escape closes it (unless `dismissible` is false) and the page behind does not
 * scroll; a layer opened over it takes those keys until it closes. Focus goes into it on opening (a
 * control in it that took focus itself; otherwise its first control, or the layer itself with
 * `focus: "layer"`) and back to what had it on closing.
 */
export function useModalLayer(
  box: RefObject<HTMLElement | null>,
  { onClose, dismissible = true, focus = "first" }: { onClose: () => void; dismissible?: boolean; focus?: "first" | "layer" }
) {
  // What had focus when the layer opened, read before a field in it can take focus itself.
  const [opener] = useState(() => (document.activeElement instanceof HTMLElement ? document.activeElement : null));
  // The latest of these, for the key listener added once on opening.
  const latest = useRef({ dismissible, onClose });
  useEffect(() => {
    latest.current = { dismissible, onClose };
  });
  const focusFirst = focus === "first";

  useEffect(() => {
    const layer = box.current;
    if (layer && !layer.contains(document.activeElement)) {
      if (focusFirst) (layer.querySelector<HTMLElement>(FOCUSABLE) ?? layer).focus();
      else layer.focus({ preventScroll: true });
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const me = Symbol("layer");
    openDialogs.push(me);
    const onKey = (e: KeyboardEvent) => {
      // A layer opened over this one handles the key; this one waits until it is on top again.
      if (openDialogs[openDialogs.length - 1] !== me) return;
      if (e.key === "Escape") {
        // Handled here only, so neither a dialog nor a slide-over behind it closes as well.
        e.stopImmediatePropagation();
        if (latest.current.dismissible) latest.current.onClose();
        return;
      }
      if (e.key !== "Tab" || !layer) return;
      const items = [...layer.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (items.length === 0) {
        e.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const outside = !layer.contains(active);
      if (e.shiftKey && (outside || active === first || active === layer)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (outside || active === last)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => {
      openDialogs.splice(openDialogs.indexOf(me), 1);
      document.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = previousOverflow;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [box, focusFirst, opener]);
}
