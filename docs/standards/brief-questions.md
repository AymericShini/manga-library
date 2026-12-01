# Brief questions

The questions to answer before writing `docs/00-brief.md`, for any kind of project: an app, a library, a tool, a data pipeline. Each answer is one or two sentences. Each group says which part of the brief it fills.

How to answer:

- An agent asks them one at a time, as an interview, and never invents an answer. Anything it suggests is written as a proposal until you confirm it.
- "Unknown" is a valid answer. It goes to **Open questions** in the brief, with who decides and by when.
- Skip a question only when it clearly does not apply, and say so in one word ("n/a").

## 1. Purpose and users → Purpose and users

1. Who uses it? Name the roles, roughly how many, and how familiar they are with this kind of tool.
2. What do they do today without it, and what does that cost them?
3. What problem goes away once it exists?
4. Is it for real users, or a demonstration (portfolio, learning, prototype)?
5. Who decides whether it is good enough?
6. Why now?

## 2. What matters most → The one thing it must get right

1. If it got only one thing right, what would it be?
2. Which failure is unacceptable even if everything else works?
3. How would someone notice that failure?

## 3. Success → Success

1. How will you know it worked, three months after it is in use? Give one signal you could measure or observe.
2. What is the smallest version that would already be useful?

## 4. Limits → Non-goals

1. What will people expect it to do that it will not do?
2. What is left for later, and what is never in scope?
3. Which neighbouring systems or features does it deliberately not replace or connect to?

## 5. Constraints → Constraints

1. Deadline, and what happens if it slips.
2. Budget: money, hosting, model tokens, your own hours per week.
3. Who maintains it after the first version?
4. Where it must run: web, desktop, mobile, server, offline, a given cloud.
5. Systems, formats or standards it must fit.
6. Languages, accessibility and legal requirements.

## 6. Stakes → Stakes tier

1. Does it touch production systems or real customer data?
2. If it is wrong for a day, who is hurt, and how badly?
3. Can bad data or a bad action be repaired, and by whom?

The answers pick the tier from `docs/standards/ai-usage.md`.

## 7. Data → Data and privacy

1. Which personal or sensitive data does it hold?
2. Where is it stored, for how long, and how is it deleted?
3. What may never be sent to a model or a third-party service?
4. Is development done with real data or made-up data?

## 8. Shape → inputs to the domain and stack steps

Not decisions yet: notes the next steps start from.

1. Which things do users create, change or look at? These nouns seed the glossary.
2. Which rules must always hold, whatever happens? These seed the domain rules.
3. Rough volume: users, records, requests, at the start and in a year.
4. How available must it be, and what happens when it is down?

## Check

Someone who has never heard of the project reads the brief and can say what it is for and what it will not do.
