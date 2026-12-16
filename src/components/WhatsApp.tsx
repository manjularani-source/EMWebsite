"use client";

import type { ReactNode } from "react";

/** Generic text only: never put anything typed into the form in these links. */
const CHOICES = [
  { label: "General enquiry", text: "Hello ExtraMile Preschool, I'd like to know more about the school." },
  { label: "Book a school visit", text: "Hello ExtraMile Preschool, I'd like to book a school visit." },
  { label: "Daycare", text: "Hello ExtraMile Preschool, I'd like to know more about daycare." },
];

const open = () => (document.getElementById("chat") as HTMLDialogElement | null)?.showModal();

/** Any button that opens the WhatsApp chooser. */
export function WhatsAppButton({ className, children }: { className: string; children: ReactNode }) {
  return <button type="button" className={className} onClick={open}>{children}</button>;
}

/** The floating button and its chooser. Rendered once, in the layout. */
export function WhatsApp({ number }: { number: string }) {
  return (
    <>
      <button type="button" className="btn wa" aria-label="WhatsApp us" onClick={open}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2zm0 18.200a8.200 8.200 0 0 1-4.200-1.150l-.3-.18-2.950.77.79-2.870-.2-.3A8.200 8.200 0 1 1 12 20.200zm4.500-6.130c-.25-.12-1.460-.72-1.690-.8-.22-.08-.39-.12-.55.12-.16.25-.63.8-.78.97-.14.16-.29.18-.53.06a6.700 6.700 0 0 1-3.350-2.930c-.25-.43.25-.4.72-1.340.08-.16.04-.3-.02-.42-.06-.12-.55-1.330-.76-1.820-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.65.3-.22.25-.85.84-.85 2.040s.87 2.360 1 2.530c.12.16 1.720 2.620 4.160 3.680 1.540.67 2.150.72 2.920.61.47-.07 1.460-.6 1.660-1.170.2-.58.2-1.070.14-1.170-.06-.1-.22-.16-.47-.28z" /></svg>
        <span>WhatsApp us</span>
      </button>
      <dialog id="chat" aria-labelledby="chat-h">
        <h2 id="chat-h">What would you like to ask about?</h2>
        {CHOICES.map((c) => <a key={c.label} className="btn ghost" target="_blank" rel="noopener" href={`https://wa.me/91${number}?text=${encodeURIComponent(c.text)}`}>{c.label}</a>)}
        <form method="dialog"><button className="btn fill">Close</button></form>
      </dialog>
    </>
  );
}
