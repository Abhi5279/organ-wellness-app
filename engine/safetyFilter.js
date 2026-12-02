/**
 * SAFETY FILTER
 * -------------
 * This is the highest-stakes piece of the whole system and the one you
 * should personally review most carefully — a silently wrong filter here
 * is an ethics/liability issue, not just a bug.
 *
 * Two layers:
 *  1. Generic contraindication matching (data-driven, works for any item
 *     as long as its `contraindications` array is populated correctly).
 *  2. A small set of explicit hard-coded rules for well-known high-risk
 *     combinations, so you're not solely relying on string matching.
 *
 * Returns both the safe list AND the excluded list with reasons, so you
 * can show "why was this excluded" during your demo/viva if asked.
 */

function normalize(str) {
  return str.toLowerCase().trim();
}

/** Layer 1: does any user constraint match an item's declared contraindications? */
function hasContraindicationConflict(item, userConstraints) {
  const contra = (item.contraindications || []).map(normalize);
  return userConstraints.some(c => contra.some(x => x.includes(c) || c.includes(x)));
}

/** Layer 2: explicit high-risk rules, independent of how contraindications were tagged. */
const HARD_RULES = [
  {
    condition: (user) => (user.healthConstraints || []).map(normalize).includes('pregnancy'),
    exclude: (item, kind) => kind === 'exercise' && item.intensity === 'High',
    reason: 'High-intensity exercise excluded due to declared pregnancy'
  },
  {
    condition: (user) => (user.healthConstraints || []).map(normalize).some(c => c.includes('heart')),
    exclude: (item, kind) => kind === 'exercise' && item.category === 'High-Intensity Interval Training',
    reason: 'HIIT excluded due to declared heart condition — recommend consulting a physician first'
  },
  {
    condition: (user) => (user.healthConstraints || []).map(normalize).some(c => c.includes('kidney')),
    exclude: (item, kind) => kind === 'food' && (item.nutrients || []).includes('high-potassium'),
    reason: 'High-potassium food excluded due to declared kidney condition'
  },
  {
    condition: (user) => user.age && user.age >= 65,
    exclude: (item, kind) => kind === 'exercise' && item.intensity === 'High' && item.fitnessLevel === 'Advanced',
    reason: 'High-intensity/advanced exercise excluded for age 65+ without a fitness-level override'
  }
];

/**
 * Filters a list of items (exercises or foods) against a user's profile.
 * itemKind: 'exercise' | 'food'
 * Returns { safe: [...], excluded: [{ item, reason }] }
 */
function applySafetyFilter(items, user, itemKind) {
  const userConstraints = (user.healthConstraints || []).map(normalize);
  const safe = [];
  const excluded = [];

  for (const item of items) {
    if (hasContraindicationConflict(item, userConstraints)) {
      excluded.push({ item, reason: 'Matches a declared health constraint in item.contraindications' });
      continue;
    }

    const triggeredRule = HARD_RULES.find(rule => rule.condition(user) && rule.exclude(item, itemKind));
    if (triggeredRule) {
      excluded.push({ item, reason: triggeredRule.reason });
      continue;
    }

    safe.push(item);
  }

  return { safe, excluded };
}

module.exports = { applySafetyFilter, hasContraindicationConflict, HARD_RULES };
