// Kidney & Renal System Seed Data
// Evidence sources: Kidney Disease: Improving Global Outcomes (KDIGO) Guidelines,
// National Kidney Foundation (NKF) KDOQI Nutrition in CKD, American Journal of Kidney Diseases (AJKD).

const exercises = [
  {
    name: 'Low-Impact Recumbent Walking',
    category: 'Aerobic',
    targetSystems: ['kidney', 'renal'],
    goals: ['general-wellness', 'renal-support'],
    intensity: 'Low',
    duration: 25,
    frequency: '4-5x/week',
    fitnessLevel: 'Beginner',
    preferenceTags: ['walking', 'recumbent', 'low-impact'],
    benefits: 'Low-impact aerobic movement preserves peripheral circulation and functional independence without inducing acute hemodynamic pressure surges.',
    contraindications: ['severe fluid overload', 'acute pulmonary edema'],
    evidenceSource: 'KDIGO Clinical Practice Guideline for CKD Evaluation and Management',
    evidenceLevel: 'High'
  },
  {
    name: 'Moderate Water Aerobics (Aqua Walking)',
    category: 'Aerobic',
    targetSystems: ['kidney', 'renal'],
    goals: ['general-wellness', 'improve-fitness'],
    intensity: 'Moderate',
    duration: 30,
    frequency: '3x/week',
    fitnessLevel: 'Beginner',
    preferenceTags: ['water', 'swimming', 'gentle'],
    benefits: 'Hydrostatic pressure supports peripheral venous return, reduces joint shear stress, and facilitates safe aerobic conditioning.',
    contraindications: ['open peritoneal dialysis catheter', 'active vascular access infection'],
    evidenceSource: 'American Journal of Kidney Diseases (AJKD)',
    evidenceLevel: 'High'
  },
  {
    name: 'Progressive Stationary Cycling',
    category: 'Aerobic',
    targetSystems: ['kidney', 'renal'],
    goals: ['improve-fitness', 'renal-support'],
    intensity: 'Moderate',
    duration: 30,
    frequency: '3x/week',
    fitnessLevel: 'Intermediate',
    preferenceTags: ['cycling', 'indoor'],
    benefits: 'Controlled, non-jarring cardiovascular training that promotes systemic vascular endothelial compliance and blood pressure regulation.',
    contraindications: ['acute kidney injury', 'hyperkalemia crisis'],
    evidenceSource: 'Nephrology Dialysis Transplantation / KDIGO',
    evidenceLevel: 'Moderate'
  }
];

const foods = [
  {
    name: 'Red Bell Pepper',
    category: 'Vegetable',
    nutrients: ['vitamin C', 'vitamin A', 'fiber', 'low-potassium'],
    dietaryType: ['Any'],
    targetSystems: ['kidney', 'renal'],
    goals: ['general-wellness', 'renal-support'],
    restrictions: [],
    contraindications: [],
    evidenceSource: 'National Kidney Foundation (NKF) KDOQI Nutrition in CKD',
    evidenceLevel: 'High'
  },
  {
    name: 'Steamed Cauliflower',
    category: 'Vegetable',
    nutrients: ['vitamin C', 'folate', 'fiber', 'low-potassium'],
    dietaryType: ['Any'],
    targetSystems: ['kidney', 'renal'],
    goals: ['general-wellness', 'renal-support'],
    restrictions: [],
    contraindications: [],
    evidenceSource: 'National Kidney Foundation (NKF) Kidney-Friendly Food Guide',
    evidenceLevel: 'High'
  },
  {
    name: 'Fresh Whole Cranberries',
    category: 'Fruit',
    nutrients: ['proanthocyanidins', 'vitamin C', 'low-potassium'],
    dietaryType: ['Any'],
    targetSystems: ['kidney', 'renal'],
    goals: ['general-wellness', 'renal-support'],
    restrictions: [],
    // High urinary oxalate and acidification risk for patients with history of kidney stones
    contraindications: ['kidney stones', 'calcium oxalate stones', 'recurrent nephrolithiasis'],
    evidenceSource: 'Cochrane Database of Systematic Reviews / American Journal of Kidney Diseases',
    evidenceLevel: 'Moderate'
  }
];

module.exports = { exercises, foods };
