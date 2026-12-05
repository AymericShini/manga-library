import { SignUpRequest, type SignUpField, type SignUpInput, type SignUpRequests } from "../domain/sign-up-request.ts";

export type AskToJoinResult =
  { readonly kind: "received" } | { readonly kind: "invalid"; readonly fields: readonly SignUpField[] };

export function askToJoin(requests: SignUpRequests, input: SignUpInput, now: () => Date): AskToJoinResult {
  const result = SignUpRequest.create(input, now());
  if (!result.ok) return { kind: "invalid", fields: result.errors };
  requests.add(result.request);
  return { kind: "received" };
}
