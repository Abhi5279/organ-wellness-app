// Bone & Musculoskeletal System Seed Data
// Evidence sources: Bone Health and Osteoporosis Foundation (BHOF) Clinician's Guide,
// American College of Sports Medicine (ACSM) Position Stand on Physical Activity and Bone Health, AJCN.

const exercises = [
  {
    name: 'Weight-Bearing Brisk Walking',
    category: 'Weight-Bearing Aerobic',
    targetSystems: ['bone/musculoskeletal', 'bone-musculoskeletal', 'musculoskeletal'],
    goals: ['general-wellness', 'bone-density'],
    intensity: 'Moderate',
    duration: 30,
    frequency: '5x/week',
    fitnessLevel: 'Beginner',
    preferenceTags: ['walking', 'outdoor'],
    benefits: 'Ground-reaction force transmission loads the femoral neck and lumbar spine, promoting osteocyte signaling and bone mineral retention.',
    contraindications: ['stress fracture', 'severe acute osteoarthritis'],
    evidenceSource: 'Bone Health and Osteoporosis Foundation (BHOF) Clinician\'s Guide',
    evidenceLevel: 'High'
  },
  {
    name: 'Progressive Resistance Band & Dumbbell Training',
    category: 'Resistance Training',
    targetSystems: ['bone/musculoskeletal', 'bone-musculoskeletal', 'musculoskeletal'],
    goals: ['bone-density', 'improve-fitness'],
    intensity: 'Moderate',
    duration: 35,
    frequency: '2-3x/week',
    fitnessLevel: 'Intermediate',
    preferenceTags: ['strength', 'weights'],
    benefits: 'Dynamic tensile loading through tendon-bone insertions triggers localized bone remodeling and strengthens structural postural musculature.',
    contraindications: ['unhealed fracture', 'severe spinal deformity'],
    evidenceSource: 'ACSM Position Stand on Physical Activity and Bone Health / BHOF',
    evidenceLevel: 'High'
  },
  {
    name: 'High-Impact Plyometric Jump Training',
    category: 'Plyometric',
    targetSystems: ['bone/musculoskeletal', 'bone-musculoskeletal', 'musculoskeletal'],
    goals: ['bone-density', 'improve-fitness'],
    intensity: 'High',
    duration: 20,
    frequency: '2x/week',
    fitnessLevel: 'Advanced',
    preferenceTags: ['jumping', 'plyometrics'],
    benefits: 'Rapid peak ground impacts deliver high strain rates to skeletal structures, driving robust osteogenic adaptation in healthy adults.',
    contraindications: ['osteoporosis', 'knee injury', 'joint instability', 'pregnancy'],
    evidenceSource: 'Journal of Bone and Mineral Metabolism / BHOF',
    evidenceLevel: 'Moderate'
  }
];

const foods = [
  {
    name: 'Fortified Soy Milk & Tofu (Calcium-Set)',
    category: 'Plant Protein',
    nutrients: ['calcium', 'vitamin D', 'isoflavones', 'protein'],
    dietaryType: ['Vegetarian', 'Vegan', 'Any'],
    targetSystems: ['bone/musculoskeletal', 'bone-musculoskeletal', 'musculoskeletal'],
    goals: ['bone-density', 'general-wellness'],
    restrictions: [],
    // Soy allergen and CKD contraindications (high phosphorus/potassium load for renal impairment)
    contraindications: ['soy allergy', 'kidney condition', 'chronic kidney disease'],
    evidenceSource: 'Bone Health and Osteoporosis Foundation (BHOF) Nutrition Guidelines',
    evidenceLevel: 'High'
  },
  {
    name: 'Canned Sardines with Bones',
    category: 'Protein',
    nutrients: ['calcium', 'vitamin D', 'omega-3', 'phosphorus'],
    dietaryType: ['Pescatarian', 'Non-Vegetarian', 'Any'],
    targetSystems: ['bone/musculoskeletal', 'bone-musculoskeletal', 'musculoskeletal'],
    goals: ['bone-density', 'general-wellness'],
    restrictions: [],
    // Fish allergy and CKD/gout contraindications (purine and inorganic phosphate load)
    contraindications: ['fish allergy', 'seafood allergy', 'kidney condition', 'chronic kidney disease', 'gout'],
    evidenceSource: 'American Journal of Clinical Nutrition / BHOF',
    evidenceLevel: 'High'
  },
  {
    name: 'Whole Roasted Sesame Seeds & Tahini',
    category: 'Seeds',
    nutrients: ['calcium', 'magnesium', 'phosphorus', 'zinc'],
    dietaryType: ['Vegetarian', 'Vegan', 'Any'],
    targetSystems: ['bone/musculoskeletal', 'bone-musculoskeletal', 'musculoskeletal'],
    goals: ['bone-density', 'general-wellness'],
    restrictions: [],
    // Sesame allergen contraindication
    contraindications: ['sesame allergy'],
    evidenceSource: 'Journal of Food Science and Technology / BHOF',
    evidenceLevel: 'Moderate'
  }
];

module.exports = { exercises, foods };
