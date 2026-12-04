import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { motionEnabled } from "../lib/scene";
import { stopVoice } from "../lib/speech";

interface GameDialogProps {
  open: boolean;
  onClose: () => void;
  className?: string;
  labelledBy: string;
  describedBy?: string;
  id?: string;
  children: ReactNode;
}

/** Dialog modal bawaan browser (<dialog>), sama seperti versi lama, tetapi dikendalikan oleh state React. */
export function GameDialog({ open, onClose, className = "game-dialog", labelledBy, describedBy, id, children }: GameDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      stopVoice();
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
      if (motionEnabled()) {
        gsap.fromTo(dialog, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.2, clearProps: "opacity,transform" });
      }
    } else if (!open && dialog.open) {
      if (typeof dialog.close === "function") dialog.close();
      else dialog.removeAttribute("open");
    }
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const handleClose = () => onCloseRef.current();
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, []);

  return (
    <dialog ref={ref} id={id} className={className} aria-labelledby={labelledBy} aria-describedby={describedBy}>
      {open ? children : null}
    </dialog>
  );
}
