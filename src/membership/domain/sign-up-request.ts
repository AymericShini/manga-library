const outerWhitespace = /^\p{White_Space}+|\p{White_Space}+$/gu;
const characters = (text: string) => [...text].length;

function trimmed(text: unknown): string | null {
  return typeof text === "string" ? text.replace(outerWhitespace, "") : null;
}

export class Email {
  readonly value: string;
  readonly key: string;

  private constructor(value: string) {
    this.value = value;
    this.key = value.replace(/[A-Z]/g, (letter) => letter.toLowerCase());
  }

  static parse(text: unknown): Email | null {
    const value = trimmed(text);
    if (value === null || characters(value) > 254 || /[\p{White_Space}\p{Cc}]/u.test(value)) return null;
    const parts = value.split("@");
    if (parts.length !== 2) return null;
    const [local = "", domain = ""] = parts;
    if (local === "" || !domain.includes(".") || domain.startsWith(".") || domain.endsWith(".")) return null;
    return new Email(value);
  }
}

export class DisplayName {
  readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static parse(text: unknown): DisplayName | null {
    const value = trimmed(text)?.normalize("NFC") ?? null;
    if (value === null || characters(value) < 1 || characters(value) > 40 || /\p{Cc}/u.test(value)) return null;
    return new DisplayName(value);
  }
}

export const RequestNote = {
  parse(text: unknown): { readonly value: string | null } | null {
    if (text === undefined || text === null) return { value: null };
    const value = trimmed(typeof text === "string" ? text.replace(/\r\n/g, "\n") : text);
    if (value === null) return null;
    if (value === "") return { value: null };
    if (characters(value) > 280 || /[^\P{Cc}\n]/u.test(value)) return null;
    return { value };
  },
};

export type SignUpField = "email" | "displayName" | "note";
export type SignUpInput = { readonly email: unknown; readonly displayName: unknown; readonly note: unknown };
export type SignUpResult =
  | { readonly ok: true; readonly request: SignUpRequest }
  | { readonly ok: false; readonly errors: readonly SignUpField[] };

export class SignUpRequest {
  readonly status = "Pending";
  readonly email: Email;
  readonly displayName: DisplayName;
  readonly note: string | null;
  readonly sentAt: Date;

  private constructor(email: Email, displayName: DisplayName, note: string | null, sentAt: Date) {
    this.email = email;
    this.displayName = displayName;
    this.note = note;
    this.sentAt = sentAt;
  }

  static create(input: SignUpInput, sentAt: Date): SignUpResult {
    const email = Email.parse(input.email);
    const displayName = DisplayName.parse(input.displayName);
    const note = RequestNote.parse(input.note);
    if (email === null || displayName === null || note === null) {
      const errors: SignUpField[] = [];
      if (email === null) errors.push("email");
      if (displayName === null) errors.push("displayName");
      if (note === null) errors.push("note");
      return { ok: false, errors };
    }
    return { ok: true, request: new SignUpRequest(email, displayName, note.value, sentAt) };
  }
}

export interface SignUpRequests {
  /** Saves the request unless one with the same email key exists (R-MEM-004). */
  add(request: SignUpRequest): "added" | "already-asked";
}
