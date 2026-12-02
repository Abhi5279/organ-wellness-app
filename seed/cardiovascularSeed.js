// Sample seed data — cardiovascular system only, enough to test the engine.
// Extend this same shape for respiratory/brain/liver/kidney/musculoskeletal.

const exercises = [
  {
    name: 'Brisk Walking',
    category: 'Aerobic',
    targetSystems: ['cardiovascular'],
    goals: ['general-wellness', 'improve-fitness'],
    intensity: 'Moderate',
    duration: 30,
    frequency: '5x/week',
    fitnessLevel: 'Beginner',
    preferenceTags: ['walking', 'outdoor'],
    benefits: 'Moderate-intensity aerobic activity contributing to weekly physical activity targets.',
    contraindications: [],
    evidenceSource: 'WHO Physical Activity Guidelines',
    evidenceLevel: 'High'
  },
  {
    name: 'Cycling (Stationary)',
    category: 'Aerobic',
    targetSystems: ['cardiovascular'],
    goals: ['improve-fitness', 'increase-activity'],
    intensity: 'Moderate',
    duration: 30,
    frequency: '3-4x/week',
    fitnessLevel: 'Beginner',
    preferenceTags: ['cycling', 'indoor'],
    benefits: 'Low-impact cardiovascular conditioning suitable for most fitness levels.',
    contraindications: [],
    evidenceSource: 'WHO Physical Activity Guidelines',
    evidenceLevel: 'High'
  },
  {
    name: 'HIIT Sprint Intervals',
    category: 'High-Intensity Interval Training',
    targetSystems: ['cardiovascular'],
    goals: ['improve-fitness'],
    intensity: 'High',
    duration: 20,
    frequency: '2x/week',
    fitnessLevel: 'Advanced',
    preferenceTags: ['running'],
    benefits: 'Vigorous-intensity activity for advanced users seeking faster fitness gains.',
    contraindications: ['pregnancy', 'heart condition', 'hypertension (uncontrolled)'],
    evidenceSource: 'ACSM Guidelines for Exercise Testing and Prescription',
    evidenceLevel: 'Moderate'
  }
];

const foods = [
  {
    name: 'Oats',
    category: 'Whole Grain',
    nutrients: ['fiber', 'beta-glucan'],
    dietaryType: ['Any'],
    targetSystems: ['cardiovascular'],
    goals: ['general-wellness'],
    restrictions: [],
    contraindications: [],
    evidenceSource: 'Dietary Guidelines for Americans / WHO nutrition guidance',
    evidenceLevel: 'High'
  },
  {
    name: 'Leafy Greens (Spinach)',
    category: 'Vegetable',
    nutrients: ['potassium', 'nitrates', 'fiber'],
    dietaryType: ['Any'],
    targetSystems: ['cardiovascular'],
    goals: ['general-wellness'],
    restrictions: ['high-potassium'],
    contraindications: ['kidney condition'],
    evidenceSource: 'AHA Dietary Recommendations',
    evidenceLevel: 'Moderate'
  }
];

module.exports = { exercises, foods };
