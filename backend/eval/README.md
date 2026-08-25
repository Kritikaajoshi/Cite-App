# Evaluation

This is the part most RAG tutorials skip, and the part that actually matters
in a real job. Since the model's answers aren't deterministic, you need a
repeatable way to know whether a change made your system better or worse.

## How to build a real eval set

1. Upload a real document through the app.
2. Write 5 to 10 questions you already know the answer to from that
   document, along with a few keywords or facts that MUST appear in a
   correct answer.
3. Put them in eval-set.json in this format:

```json
{
  "id": "eval-1",
  "question": "What was the company's revenue in Q3?",
  "expectedKeywords": ["revenue", "Q3", "$4.2 million"]
}
```

4. Run `npm run eval` from the backend directory. It calls your running
   API (must be started separately) for each question, checks whether the
   expected keywords appear in the answer, and prints a pass/fail summary.

## Why keyword matching, and not something fancier

This is intentionally the simplest possible eval, checking whether specific
facts appear in the output. It won't catch every kind of failure (a wrong
tone, an overly verbose answer), but it WILL catch the failure that matters
most for a RAG system: did it actually retrieve and use the right
information. That's worth having even in its simplest form.

A more advanced version would use another LLM call to grade each answer
against a rubric ("LLM-as-judge"), which catches more nuance but costs more
and is less deterministic itself. Worth trying once the basic version works.
