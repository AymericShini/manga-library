# How to write a feature request

A feature request is the input the agent, the tests and the reviewer all work from. Where it is vague, the agent guesses. The fields live in [github/ISSUE_TEMPLATE/feature.yml](github/ISSUE_TEMPLATE/feature.yml); this page says how to fill them well.

## The test of a good request

A stranger, human or agent, could write the failing tests from it alone, without asking you anything. If not, it is not ready.

## Rules

1. **One slice.** One request fits one pull request. If it needs more, split it into slices that each work on their own.
2. **Title:** the outcome in domain language, as a sentence about the actor. "Receptionist can move a stay to another room", not "Room change feature".
3. **Problem before solution.** Say who is slowed or blocked, what happens today, and what it costs. Do not describe the implementation.
4. **Actor and context.** Use the role and the bounded context from the glossary. Unknown term: add it to the glossary first.
5. **Acceptance criteria** in Given/When/Then, one per line. Each is testable and has an observable result. At least one is a failure path (invalid input, forbidden action, conflict).
6. **Rules touched.** List existing rule ids (`R-RES-001`). Propose new rules with new ids and one testable sentence each. See [ddd.md](ddd.md).
7. **Out of scope.** Name what you are not asking for. This is the strongest control against the agent adding unrequested work.
8. **Data and permissions.** What is read and written, whether it is personal data, and who may do it.
9. **Test plan.** Which behavior is covered at which level ([testing.md](testing.md)), and what you will check by hand.
10. **Stakes tier and AI.** The tier from `docs/00-brief.md`. If the feature calls a model at runtime, state the cost budget per call and how it will be evaluated.

## Good and bad

Bad:

> Add room change. Should be easy to use and fast.

Good:

> **Receptionist can move a stay to another room**
> Problem: Moving a guest today means cancelling and rebooking, which loses the booking history and takes about 4 minutes.
> Actor: Receptionist (Reservations).
> Criteria:
>
> - Given a stay in room 12 and room 14 free for the same dates, when the receptionist moves it to 14, then the stay shows room 14 and room 12 is free.
> - Given room 14 is occupied on one of those nights, when the receptionist moves it, then the move is refused with the conflicting dates.
> - Given a checked-out stay, when a move is attempted, then it is refused.
>   Rules: R-RES-001 (no overlapping stays). New: R-RES-007, a checked-out stay cannot change room.
>   Out of scope: price changes, moving a group, notifying the guest.

## Checklist before opening

- [ ] Fits one pull request
- [ ] Every criterion is testable and one is a failure path
- [ ] Rule ids listed, new ones proposed
- [ ] Out of scope written
- [ ] Glossary terms used, none invented
