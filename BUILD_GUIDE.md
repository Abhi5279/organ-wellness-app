# Building This Project Correctly, End to End

This is the process to follow so the finished project holds up under
evaluation, not just "runs without errors."

## 1. Build order (don't let the agent skip ahead)

| Phase | What | You personally verify |
|---|---|---|
| 1 | Mongoose schemas + seed data (1 organ system first, e.g. cardiovascular) | Field names match across all 6 files; seed items are genuinely differentiated, not copy-pasted |
| 2 | Recommendation engine (scoring) + safety filter — **no AI yet** | Run known-input tests (see `test/scoring.test.js`) and confirm the *order* of results makes sense |
| 3 | REST API endpoints wrapping the engine | Hit each endpoint with Postman/Thunder Client using 3+ different user profiles |
| 4 | Gemini explanation layer | Generate 10+ explanations, check none say "cure/treat/diagnose/repair" |
| 5 | Frontend (profile → organ select → goal select → dashboard) | Full manual walkthrough as a user, not just component-by-component |
| 6 | Remaining 5 organ systems, replicate Phase 1-2 pattern | Same test approach per system |
| 7 (optional) | Auth, interaction tracking, Python ML service | Only if time allows — don't let this delay Phase 8 |
| 8 | Evaluation — actually test it, don't invent numbers | See Section 4 below |

Do these in **separate Antigravity tasks/sessions per phase**, reviewing
the Artifact before saying "continue." A single giant prompt asking for
everything at once is the most common way agent-built capstones end up
inconsistent.

## 2. What you must be able to explain in your viva

For each of these, you should be able to answer "why" without looking at code:
- Why these 5 sub-scores and these specific weights (0.40/0.25/0.15/0.10/0.10)?
  Your honest answer: they're design parameters you chose, not scientifically
  proven constants — say that plainly, it's actually the correct academic
  framing per your own spec (Section 10).
- Why does the safety filter exclude what it excludes? Walk through one
  concrete example (e.g. HIIT + pregnancy) end to end.
- Why MongoDB over a relational DB? (Flexible schema for evidence-tagged
  content — Section 14 of your spec already gives you this answer.)
- What does the LLM actually see, and what can't it do? (It only rephrases
  structured data — it never picks *which* item to recommend or invents
  medical facts. This is your main research contribution, so know it cold.)

## 3. Testing checklist before you consider it "done"

- [ ] Scoring engine: known-input tests pass (extend `scoring.test.js` per organ system)
- [ ] Safety filter: test at least pregnancy, one cardiac constraint, one kidney constraint, and age 65+
- [ ] Gemini explanations: manually review 15-20 outputs across different organ systems for hallucinated claims
- [ ] Each API endpoint tested with valid AND invalid input (missing fields, bad organ-system name)
- [ ] Full user flow tested end-to-end in the browser, not just via API calls
- [ ] `.env.example` committed, real `.env` git-ignored

## 4. Evaluation section — do this last, and do it for real

Your spec (Section 21.10) is explicit: don't invent results. Concretely,
before writing that section, actually:
- Time 10-20 API calls to measure real response latency
- Get 5-10 people (classmates work) to try it and rate recommendation
  relevance and explanation usefulness on a simple 1-5 scale
- Compare 2-3 outputs against what a generic app would recommend, to
  demonstrate the "targeted vs generic" claim from your Problem Statement

This is usually the single most common weak point in capstone papers —
sections that read as templated because the numbers were never actually
measured. A few dozen real data points beats a polished-sounding paragraph
with invented statistics, and it protects you if an evaluator asks how a
number was obtained.

## 5. Common failure points specific to this project

- **Scoring engine returns plausible-looking but untested numbers.** Always
  run a known-input test before trusting a ranking, same as `test/scoring.test.js` here.
- **Safety filter looks complete but has silent gaps.** Test the exact
  constraints you listed in Section 11 of your spec (medical condition,
  injury, pregnancy, medication) — don't assume coverage from a few examples.
- **LLM explanation layer drifts toward stronger claims over a longer
  conversation** (e.g. starts saying "this will improve your heart health"
  instead of "supports cardiovascular wellness"). Re-test the system
  instruction after any prompt changes, not just once at the start.
- **Schema inconsistency across the 6 organ systems** if built in separate
  sessions — diff the schemas before merging seed data for all six.

## 6. Reference files in this folder

- `models/` — Mongoose schemas (User, Exercise, Food, HealthSystem, Recommendation, Interaction)
- `engine/recommendationEngine.js` — scoring logic with all 5 sub-scores defined concretely
- `engine/safetyFilter.js` — contraindication filter + explicit hard-coded high-risk rules
- `seed/cardiovascularSeed.js` — sample data to test against
- `test/scoring.test.js` — passing tests proving the engine behaves correctly (`node test/scoring.test.js`)

Use these as your **known-correct baseline**: whatever Antigravity generates,
run the same test inputs against it and check you get sensible, safe,
explainable output — not necessarily identical numbers, but the same
correct behavior.
