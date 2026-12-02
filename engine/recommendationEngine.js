/**
 * RECOMMENDATION ENGINE
 * ---------------------
 * Your spec (Section 10) gives the weighted formula but not how each
 * sub-score is actually computed. That's the part an agent will invent
 * silently — so it's spelled out here as a known-correct reference.
 *
 * Score = 0.40*OrganRelevance + 0.25*GoalMatch + 0.15*UserCompatibility
 *       + 0.10*PreferenceMatch + 0.10*EvidenceStrength
 *
 * Every sub-score is normalized to [0, 1] so the weights are meaningful.
 */

const WEIGHTS = {
  organRelevance: 0.40,
  goalMatch: 0.25,
  userCompatibility: 0.15,
  preferenceMatch: 0.10,
  evidenceStrength: 0.10
};

const FITNESS_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
const EVIDENCE_MAP = { High: 1.0, Moderate: 0.6, Low: 0.3 };

/** 1. How relevant is this item to the organ/system the user selected? */
function computeOrganRelevance(item, targetSystem) {
  if (!item.targetSystems || !item.targetSystems.includes(targetSystem)) return 0;
  // Primary system (first tagged) scores full relevance; a system the item
  // also benefits but isn't primarily targeting scores partial relevance.
  return item.targetSystems[0] === targetSystem ? 1.0 : 0.7;
}

/** 2. Does this item match the specific wellness goal the user chose? */
function computeGoalMatch(item, goal) {
  if (!item.goals || item.goals.length === 0) return 0.5; // untagged items get a neutral score, not 0
  if (item.goals.includes(goal)) return 1.0;
  return 0.3; // relevant to the system, but tagged for a different goal
}

/** 3. Is this item appropriate for THIS user's level/time/diet? */
function computeUserCompatibility(item, user, itemKind) {
  const scores = [];

  if (itemKind === 'exercise') {
    const userIdx = FITNESS_LEVELS.indexOf(user.fitnessLevel || user.activityLevel);
    const itemIdx = FITNESS_LEVELS.indexOf(item.fitnessLevel);
    if (userIdx !== -1 && itemIdx !== -1) {
      const diff = Math.abs(userIdx - itemIdx);
      scores.push(diff === 0 ? 1 : diff === 1 ? 0.5 : 0);
    }
    if (user.availableTime && item.duration) {
      scores.push(item.duration <= user.availableTime ? 1 : 0.3);
    }
  }

  if (itemKind === 'food') {
    if (user.dietaryPreference && item.dietaryType) {
      const compatible = item.dietaryType.includes('Any') || item.dietaryType.includes(user.dietaryPreference);
      scores.push(compatible ? 1 : 0);
    }
  }

  if (scores.length === 0) return 0.5; // no comparable data -> neutral, not penalized
  return scores.reduce((a, b) => a + b, 0) / scores.length;
}

/** 4. Does this item match the user's stated preferences? */
function computePreferenceMatch(item, user, itemKind) {
  if (itemKind === 'exercise' && user.exercisePreferences && user.exercisePreferences.length > 0) {
    const tags = item.preferenceTags || [];
    return tags.some(t => user.exercisePreferences.includes(t)) ? 1 : 0.2;
  }
  return 0.5; // no explicit preference data to compare against
}

/** 5. How strong is the evidence behind this item? */
function computeEvidenceStrength(item) {
  return EVIDENCE_MAP[item.evidenceLevel] ?? 0.5;
}

/**
 * Score a single item. Returns null if the item isn't relevant to the
 * target system at all (organRelevance === 0) so it gets excluded upstream
 * rather than ranked with a misleadingly low-but-present score.
 */
function scoreItem(item, user, targetSystem, goal, itemKind) {
  const organRelevance = computeOrganRelevance(item, targetSystem);
  if (organRelevance === 0) return null;

  const goalMatch = computeGoalMatch(item, goal);
  const userCompatibility = computeUserCompatibility(item, user, itemKind);
  const preferenceMatch = computePreferenceMatch(item, user, itemKind);
  const evidenceStrength = computeEvidenceStrength(item);

  const score =
    WEIGHTS.organRelevance * organRelevance +
    WEIGHTS.goalMatch * goalMatch +
    WEIGHTS.userCompatibility * userCompatibility +
    WEIGHTS.preferenceMatch * preferenceMatch +
    WEIGHTS.evidenceStrength * evidenceStrength;

  return {
    item,
    score: Number(score.toFixed(4)),
    breakdown: { organRelevance, goalMatch, userCompatibility, preferenceMatch, evidenceStrength }
  };
}

/** Score and rank a whole list of items (already safety-filtered). */
function rankItems(items, user, targetSystem, goal, itemKind) {
  return items
    .map(item => scoreItem(item, user, targetSystem, goal, itemKind))
    .filter(Boolean)
    .sort((a, b) => b.score - a.score);
}

module.exports = {
  WEIGHTS,
  scoreItem,
  rankItems,
  computeOrganRelevance,
  computeGoalMatch,
  computeUserCompatibility,
  computePreferenceMatch,
  computeEvidenceStrength
};
