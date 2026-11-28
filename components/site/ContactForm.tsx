"use client";
import { useState, type FormEvent } from "react";
import type { UiStrings } from "../../lib/ui-strings";

// The site's own contact form (chrome contract: <form data-shipsite-contact>).
// Posts JSON to /api/_site/contact on the site's Worker, which stores the
// message in D1. Nothing here touches the URL, the hash or document.title.
type SendState = "idle" | "sending" | "ok" | "invalid" | "rate" | "network" | "server";

export default function ContactForm({ t, defaultPage }: { t: UiStrings; defaultPage?: string }) {
  const [state, setState] = useState<SendState>("idle");
  const [subject, setSubject] = useState("");
  const [page, setPage] = useState(defaultPage ?? "");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    setState("sending");
    try {
      const res = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: subject.trim() || "站务留言",
          page: page.trim(),
          message: message.trim(),
          reply_email: email.trim(),
        }),
      });
      if (res.ok) {
        setState("ok");
        setSubject("");
        setPage(defaultPage ?? "");
        setMessage("");
        setEmail("");
        return;
      }
      setState(res.status === 429 ? "rate" : res.status === 400 ? "invalid" : res.status >= 500 ? "server" : "invalid");
    } catch {
      setState("network");
    }
  }

  const statusText =
    state === "ok"
      ? t.statusOk
      : state === "sending"
        ? t.formSending
        : state === "rate"
          ? t.statusRate
          : state === "invalid"
            ? t.statusInvalid
            : state === "network"
              ? t.statusNetwork
              : state === "server"
                ? t.statusServerError
                : "";

  return (
    <form className="form-card" data-shipsite-contact onSubmit={onSubmit}>
      <div className="field">
        <label htmlFor="contact-subject">{t.formSubjectLabel}</label>
        <input
          id="contact-subject"
          name="subject"
          type="text"
          maxLength={80}
          placeholder={t.formSubjectPh}
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="contact-page">{t.formPageLabel}</label>
        <input
          id="contact-page"
          name="page"
          type="text"
          maxLength={200}
          placeholder={t.formPagePh}
          value={page}
          onChange={(event) => setPage(event.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="contact-message">{t.formMessageLabel}</label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={6}
          maxLength={2000}
          placeholder={t.formMessagePh}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="contact-email">{t.formEmailLabel}</label>
        <input
          id="contact-email"
          name="email"
          type="email"
          maxLength={254}
          placeholder={t.formEmailPh}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>
      <button type="submit" className="btn btn-primary" disabled={state === "sending"}>
        {state === "sending" ? t.formSending : t.formSubmit}
      </button>
      <p className="form-note">{t.contactNoMedical}</p>
      <p className="form-status" data-shipsite-status role="status" aria-live="polite" data-state={state}>
        {statusText}
      </p>
    </form>
  );
}
