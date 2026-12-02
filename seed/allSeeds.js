// Consolidated 6-Organ System Seed Data & System Definitions

const cardiovascular = require('./cardiovascularSeed');
const respiratory = require('./respiratorySeed');
const brainCognitive = require('./brainCognitiveSeed');
const liverMetabolic = require('./liverMetabolicSeed');
const kidney = require('./kidneySeed');
const boneMusculoskeletal = require('./boneMusculoskeletalSeed');

const healthSystems = [
  {
    key: 'cardiovascular',
    name: 'Cardiovascular System',
    description: 'Circulatory network including the heart, arteries, and blood vessels.',
    availableGoals: ['general-wellness', 'improve-fitness', 'increase-activity']
  },
  {
    key: 'respiratory',
    name: 'Respiratory System',
    description: 'Lungs, bronchial pathways, and breathing mechanics facilitating vital gas exchange.',
    availableGoals: ['general-wellness', 'improve-lung-capacity', 'stress-relief', 'improve-fitness']
  },
  {
    key: 'brain/cognitive',
    name: 'Brain & Cognitive System',
    description: 'Central nervous system supporting memory, executive function, neuroplasticity, and focus.',
    availableGoals: ['general-wellness', 'cognitive-vitality', 'stress-relief', 'improve-fitness']
  },
  {
    key: 'liver/metabolic',
    name: 'Liver & Metabolic System',
    description: 'Hepatic metabolism, glucose homeostasis, lipid clearance, and physiological detox support.',
    availableGoals: ['general-wellness', 'metabolic-health', 'improve-fitness']
  },
  {
    key: 'kidney',
    name: 'Kidney & Renal System',
    description: 'Renal filtration, fluid-electrolyte equilibrium, and systemic blood pressure regulation.',
    availableGoals: ['general-wellness', 'renal-support', 'improve-fitness']
  },
  {
    key: 'bone/musculoskeletal',
    name: 'Bone & Musculoskeletal System',
    description: 'Skeletal architecture, joint stability, and muscular framework promoting bone density.',
    availableGoals: ['general-wellness', 'bone-density', 'improve-fitness']
  }
];

const allExercises = [
  ...cardiovascular.exercises,
  ...respiratory.exercises,
  ...brainCognitive.exercises,
  ...liverMetabolic.exercises,
  ...kidney.exercises,
  ...boneMusculoskeletal.exercises
];

const allFoods = [
  ...cardiovascular.foods,
  ...respiratory.foods,
  ...brainCognitive.foods,
  ...liverMetabolic.foods,
  ...kidney.foods,
  ...boneMusculoskeletal.foods
];

module.exports = {
  healthSystems,
  allExercises,
  allFoods,
  systems: {
    cardiovascular,
    respiratory,
    brainCognitive,
    liverMetabolic,
    kidney,
    boneMusculoskeletal
  }
};
