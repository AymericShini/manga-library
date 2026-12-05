import type { DatabaseSync } from "node:sqlite";
import type { SignUpRequest, SignUpRequests } from "../domain/sign-up-request.ts";

export class SqliteSignUpRequests implements SignUpRequests {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  add(request: SignUpRequest): "added" | "already-asked" {
    const result = this.db
      .prepare(
        `INSERT INTO sign_up_request (email, email_key, display_name, note, sent_at, status)
         VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (email_key) DO NOTHING`,
      )
      .run(
        request.email.value,
        request.email.key,
        request.displayName.value,
        request.note,
        request.sentAt.toISOString(),
        request.status,
      );
    return Number(result.changes) === 1 ? "added" : "already-asked";
  }
}
