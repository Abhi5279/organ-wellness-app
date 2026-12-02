// Respiratory System Seed Data
// Evidence sources: Global Initiative for Chronic Obstructive Lung Disease (GOLD),
// American Thoracic Society (ATS), American Lung Association (ALA), European Respiratory Journal.

const exercises = [
  {
    name: 'Diaphragmatic & Pursed-Lip Breathing',
    category: 'Breathing Exercise',
    targetSystems: ['respiratory'],
    goals: ['general-wellness', 'improve-lung-capacity', 'stress-relief'],
    intensity: 'Low',
    duration: 15,
    frequency: 'Daily',
    fitnessLevel: 'Beginner',
    preferenceTags: ['breathing', 'indoor', 'relaxation'],
    benefits: 'Slow controlled diaphragmatic excursion strengthens the diaphragm, lowers respiratory rate, and improves alveolar ventilation.',
    contraindications: [],
    evidenceSource: 'American Lung Association / GOLD COPD Rehabilitation Guidelines',
    evidenceLevel: 'High'
  },
  {
    name: 'Indoor Stationary Cycling (Controlled Environment)',
    category: 'Aerobic',
    targetSystems: ['respiratory', 'cardiovascular'],
    goals: ['improve-lung-capacity', 'improve-fitness'],
    intensity: 'Moderate',
    duration: 30,
    frequency: '3-4x/week',
    fitnessLevel: 'Beginner',
    preferenceTags: ['cycling', 'indoor'],
    benefits: 'Builds ventilatory threshold and aerobic endurance in a temperature- and humidity-controlled indoor environment without outdoor airborne allergens.',
    contraindications: [],
    evidenceSource: 'European Respiratory Journal / ATS Pulmonary Rehabilitation Guidelines',
    evidenceLevel: 'High'
  },
  {
    name: 'Cold-Air Outdoor Sprint Intervals',
    category: 'High-Intensity Interval Training',
    targetSystems: ['respiratory', 'cardiovascular'],
    goals: ['improve-fitness'],
    intensity: 'High',
    duration: 25,
    frequency: '2x/week',
    fitnessLevel: 'Advanced',
    preferenceTags: ['running', 'outdoor'],
    benefits: 'High-intensity ventilatory challenge for advanced athletes to expand peak oxygen uptake (VO2 max).',
    // Cold, dry air during hyperventilation triggers mucosal drying and airway hyperresponsiveness
    contraindications: ['asthma', 'exercise-induced bronchospasm', 'cold-induced bronchospasm'],
    evidenceSource: 'ATS Clinical Practice Guideline: Exercise-Induced Bronchoconstriction',
    evidenceLevel: 'High'
  }
];

const foods = [
  {
    name: 'Citrus Medley (Oranges & Lemons)',
    category: 'Fruit',
    nutrients: ['vitamin C', 'flavonoids', 'antioxidants'],
    dietaryType: ['Any'],
    targetSystems: ['respiratory'],
    goals: ['general-wellness'],
    restrictions: [],
    contraindications: ['acid reflux', 'severe GERD'],
    evidenceSource: 'Thorax / European Journal of Clinical Nutrition',
    evidenceLevel: 'High'
  },
  {
    name: 'English Walnuts',
    category: 'Nuts & Seeds',
    nutrients: ['omega-3', 'ALA', 'magnesium', 'antioxidants'],
    dietaryType: ['Vegetarian', 'Vegan', 'Any'],
    targetSystems: ['respiratory'],
    goals: ['general-wellness'],
    restrictions: [],
    contraindications: ['tree nut allergy', 'nut allergy'],
    evidenceSource: 'American Journal of Respiratory and Critical Care Medicine',
    evidenceLevel: 'Moderate'
  },
  {
    name: 'Steamed Allium Medley (Garlic & Onion)',
    category: 'Vegetable',
    nutrients: ['quercetin', 'allicin', 'organosulfur compounds'],
    dietaryType: ['Any'],
    targetSystems: ['respiratory'],
    goals: ['general-wellness'],
    restrictions: [],
    contraindications: ['allium allergy'],
    evidenceSource: 'WHO Monographs on Selected Medicinal Plants',
    evidenceLevel: 'Moderate'
  }
];

module.exports = { exercises, foods };
