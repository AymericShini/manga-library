import { describe, expect, test } from "vitest";
import { DisplayName, Email, RequestNote, SignUpRequest } from "./sign-up-request.ts";

const sentAt = new Date("2026-12-05T10:00:00Z");

describe("email", () => {
  test.each(["ana@example.com", "a.b+c@mail.example.org", "Ana@Example.COM"])("R-MEM-008: %s is accepted", (text) => {
    expect(Email.parse(text)?.value).toBe(text);
  });

  test("R-MEM-008: outer whitespace is removed, including Unicode spaces", () => {
    expect(Email.parse("  ana@example.com  ")?.value).toBe("ana@example.com");
  });

  test.each([
    "",
    "   ",
    "ana",
    "ana@example",
    "ana@@example.com",
    "ana@b@example.com",
    "@example.com",
    "ana@",
    "ana @example.com",
    "ana@exa mple.com",
    "ana@example.com\u0007",
    "ana@.example",
    "ana@example.",
    42,
    null,
  ])("R-MEM-008: %j is refused", (text) => {
    expect(Email.parse(text)).toBeNull();
  });

  test("R-MEM-008: an email of 254 characters is accepted, and 255 is refused", () => {
    const domain = "@example.com";
    expect(Email.parse("a".repeat(254 - domain.length) + domain)).not.toBeNull();
    expect(Email.parse("a".repeat(255 - domain.length) + domain)).toBeNull();
  });

  test("R-MEM-008: two emails that differ only in ASCII letter case are the same", () => {
    expect(Email.parse("Ana@Example.com")?.key).toBe(Email.parse("ana@example.com")?.key);
    expect(Email.parse("ÄNA@example.com")?.key).not.toBe(Email.parse("äna@example.com")?.key);
  });
});

describe("display name", () => {
  test("R-MEM-002: outer whitespace is removed", () => {
    expect(DisplayName.parse("  Ana  ")?.value).toBe("Ana");
  });

  test("R-MEM-002: the name is normalized to NFC", () => {
    expect(DisplayName.parse("Émile")?.value).toBe("Émile");
  });

  test("R-MEM-002: 40 characters are accepted, counting characters and not code units", () => {
    expect(DisplayName.parse("a".repeat(40))).not.toBeNull();
    expect(DisplayName.parse("\u{1f4da}".repeat(40))).not.toBeNull();
  });

  test.each(["", "   ", "a".repeat(41), "Ana\u0000", "Ana\nBo", 7, undefined])("R-MEM-002: %j is refused", (text) => {
    expect(DisplayName.parse(text)).toBeNull();
  });
});

describe("note for the admin", () => {
  test.each([undefined, null, "", "   \n "])("R-MEM-009: %j means no note", (text) => {
    expect(RequestNote.parse(text)).toEqual({ value: null });
  });

  test("R-MEM-009: outer whitespace is removed and line breaks are kept", () => {
    expect(RequestNote.parse("  Hi,\r\nI read a lot.  ")).toEqual({ value: "Hi,\nI read a lot." });
  });

  test("R-MEM-009: 280 characters are accepted and 281 are refused", () => {
    expect(RequestNote.parse("a".repeat(280))).toEqual({ value: "a".repeat(280) });
    expect(RequestNote.parse("a".repeat(281))).toBeNull();
  });

  test.each(["Hi\u0007", "Hi\ttab", 5])("R-MEM-009: %j is refused", (text) => {
    expect(RequestNote.parse(text)).toBeNull();
  });
});

describe("sign-up request", () => {
  test("R-MEM-003: a new request is pending and keeps its cleaned values", () => {
    const result = SignUpRequest.create({ email: " ana@example.com ", displayName: " Ana ", note: "" }, sentAt);
    expect(result).toEqual({
      ok: true,
      request: expect.objectContaining({ status: "Pending", sentAt, note: null }) as unknown,
    });
    if (!result.ok) return;
    expect(result.request.email.value).toBe("ana@example.com");
    expect(result.request.displayName.value).toBe("Ana");
  });

  test("a request with invalid fields reports every one of them", () => {
    expect(SignUpRequest.create({ email: "nope", displayName: "", note: "a".repeat(281) }, sentAt)).toEqual({
      ok: false,
      errors: ["email", "displayName", "note"],
    });
  });

  test("a request with one invalid field reports only that field", () => {
    expect(SignUpRequest.create({ email: "ana@example.com", displayName: "Ana", note: 3 }, sentAt)).toEqual({
      ok: false,
      errors: ["note"],
    });
  });
});
