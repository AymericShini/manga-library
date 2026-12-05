import { expect, test } from "vitest";
import type { SignUpRequest, SignUpRequests } from "../domain/sign-up-request.ts";
import { askToJoin } from "./ask-to-join.ts";

function memoryRequests() {
  const saved: SignUpRequest[] = [];
  const requests: SignUpRequests = {
    add: (request) => {
      if (saved.some((s) => s.email.key === request.email.key)) return "already-asked";
      saved.push(request);
      return "added";
    },
  };
  return { saved, requests };
}

const now = () => new Date("2026-12-05T10:00:00Z");

test("a valid request is saved and received", () => {
  const { saved, requests } = memoryRequests();
  expect(askToJoin(requests, { email: "ana@example.com", displayName: "Ana", note: null }, now)).toEqual({
    kind: "received",
  });
  expect(saved).toHaveLength(1);
});

test("R-MEM-004: a repeated request gets the same answer as a new one", () => {
  const { saved, requests } = memoryRequests();
  const input = { email: "ana@example.com", displayName: "Ana", note: null };
  const first = askToJoin(requests, input, now);
  const second = askToJoin(requests, { ...input, email: "ANA@example.com" }, now);
  expect(second).toEqual(first);
  expect(saved).toHaveLength(1);
});

test("an invalid request saves nothing and names the fields", () => {
  const { saved, requests } = memoryRequests();
  expect(askToJoin(requests, { email: "x", displayName: "Ana", note: null }, now)).toEqual({
    kind: "invalid",
    fields: ["email"],
  });
  expect(saved).toHaveLength(0);
});
