import { useEffect, useRef, useState, type FormEvent } from "react";
import { AlertIcon, ArrowLeftIcon, ArrowRightIcon, CheckIcon, LogoMark } from "./icons.tsx";

type Field = "email" | "displayName" | "note";
type State =
  | { readonly kind: "editing"; readonly errors: readonly Field[] }
  | { readonly kind: "sending" }
  | { readonly kind: "sent" }
  | { readonly kind: "failed" };

const fields: readonly Field[] = ["email", "displayName", "note"];
const errorText: Record<Field, string> = {
  email: "Error: Enter a valid email, such as name@example.com.",
  displayName: "Error: Enter a display name of up to 40 characters.",
  note: "Error: Use 280 characters or fewer in the note.",
};

function isField(value: unknown): value is Field {
  return typeof value === "string" && (fields as readonly string[]).includes(value);
}

export function SignUpPage() {
  const [state, setState] = useState<State>({ kind: "editing", errors: [] });
  const [note, setNote] = useState("");
  const inputs = useRef<Partial<Record<Field, HTMLInputElement | HTMLTextAreaElement | null>>>({});
  const sentHeading = useRef<HTMLHeadingElement>(null);
  const errors = state.kind === "editing" ? state.errors : [];

  useEffect(() => {
    const first = fields.find((field) => errors.includes(field));
    if (first) inputs.current[first]?.focus();
  }, [errors]);

  useEffect(() => {
    if (state.kind === "sent") sentHeading.current?.focus();
  }, [state.kind]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setState({ kind: "sending" });
    try {
      const response = await fetch("/api/sign-up", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          displayName: form.get("displayName"),
          note: form.get("note"),
        }),
      });
      if (response.status === 202) return setState({ kind: "sent" });
      if (response.status === 400) {
        const body = (await response.json()) as { errors?: unknown };
        const invalid = Array.isArray(body.errors) ? body.errors.filter(isField) : [];
        if (invalid.length > 0) return setState({ kind: "editing", errors: invalid });
      }
      setState({ kind: "failed" });
    } catch {
      setState({ kind: "failed" });
    }
  }

  if (state.kind === "sent") {
    return (
      <main className="login">
        <div className="login-card" role="status">
          <div className="login-brand">
            <span className="state-icon state-icon-done">
              <CheckIcon />
            </span>
            <h1 ref={sentHeading} tabIndex={-1}>
              Request sent
            </h1>
            <p className="login-lead">
              Thank you. An admin will review your request. You do not need to send it again.
            </p>
          </div>
          <a className="button button-block" href="/login">
            Back to the login page
          </a>
        </div>
      </main>
    );
  }

  const describedBy = (field: Field, help?: string) =>
    [help, errors.includes(field) ? `${field}-error` : undefined].filter(Boolean).join(" ") || undefined;
  const fieldError = (field: Field) =>
    errors.includes(field) ? (
      <p className="field-error" id={`${field}-error`}>
        {errorText[field]}
      </p>
    ) : null;

  return (
    <main className="login">
      <div className="login-card">
        <div className="login-brand">
          <LogoMark />
          <h1>Ask to join</h1>
          <p className="login-lead">
            Members keep their own manga list and share readings with each other. An admin reviews every request.
          </p>
        </div>
        {state.kind === "failed" && (
          <div className="notice" role="alert">
            <AlertIcon />
            <p>Error: Your request could not be sent. Check your connection, then try again.</p>
          </div>
        )}
        <form className="form" method="post" action="/api/sign-up" noValidate onSubmit={(event) => void send(event)}>
          <div className="field">
            <label htmlFor="email">
              Email <span className="required">(required)</span>
            </label>
            <input
              ref={(element) => {
                inputs.current.email = element;
              }}
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              required
              aria-invalid={errors.includes("email") || undefined}
              aria-describedby={describedBy("email")}
            />
            {fieldError("email")}
          </div>
          <div className="field">
            <label htmlFor="displayName">
              Display name <span className="required">(required)</span>
            </label>
            <input
              ref={(element) => {
                inputs.current.displayName = element;
              }}
              id="displayName"
              name="displayName"
              type="text"
              autoComplete="nickname"
              required
              aria-invalid={errors.includes("displayName") || undefined}
              aria-describedby={describedBy("displayName", "displayName-help")}
            />
            <p className="field-help" id="displayName-help">
              Other members see this name, not your email. Up to 40 characters.
            </p>
            {fieldError("displayName")}
          </div>
          <div className="field">
            <label htmlFor="note">Note for the admin (optional)</label>
            <textarea
              ref={(element) => {
                inputs.current.note = element;
              }}
              id="note"
              name="note"
              rows={3}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              aria-invalid={errors.includes("note") || undefined}
              aria-describedby={describedBy("note", "note-count")}
            />
            <p className="field-help" id="note-count">
              {[...note].length} of 280 characters
            </p>
            {fieldError("note")}
          </div>
          <p className="field-help">We keep your email, display name and note only to review your request.</p>
          <button type="submit" className="button-action button-block" disabled={state.kind === "sending"}>
            {state.kind === "sending" ? "Sending…" : "Send request"}
            {state.kind !== "sending" && <ArrowRightIcon />}
          </button>
        </form>
      </div>
      <a className="quiet-link" href="/login">
        <ArrowLeftIcon />
        Back to the login page
      </a>
    </main>
  );
}
