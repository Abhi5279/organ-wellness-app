// Brain & Cognitive System Seed Data
// Evidence sources: MIND Diet Trial (Harvard T.H. Chan / Rush University),
// Alzheimer's Association Guidelines, American Academy of Neurology (AAN), NEJM.

const exercises = [
  {
    name: 'Dual-Task Mindful Walking',
    category: 'Aerobic & Neuromotor',
    targetSystems: ['brain/cognitive', 'brain-cognitive'],
    goals: ['general-wellness', 'cognitive-vitality', 'stress-relief'],
    intensity: 'Moderate',
    duration: 30,
    frequency: '4-5x/week',
    fitnessLevel: 'Beginner',
    preferenceTags: ['walking', 'mindfulness', 'outdoor'],
    benefits: 'Combines steady aerobic locomotion with intentional cognitive challenges (verbal fluency or counting), promoting hippocampal volume preservation and executive control.',
    contraindications: [],
    evidenceSource: 'Alzheimer\'s Association / WHO Guidelines on Risk Reduction of Cognitive Decline',
    evidenceLevel: 'High'
  },
  {
    name: 'Coordination Dance & Agility Movement',
    category: 'Aerobic & Neuromotor',
    targetSystems: ['brain/cognitive', 'brain-cognitive'],
    goals: ['cognitive-vitality', 'improve-fitness'],
    intensity: 'Moderate',
    duration: 35,
    frequency: '3x/week',
    fitnessLevel: 'Intermediate',
    preferenceTags: ['dance', 'indoor', 'coordination'],
    benefits: 'Choreographed multidirectional movement recruits spatial orientation, cerebellar coordination, and rapid sensory processing pathways.',
    contraindications: ['acute knee injury', 'severe vestibular disorder'],
    evidenceSource: 'New England Journal of Medicine (NEJM)',
    evidenceLevel: 'High'
  },
  {
    name: 'High-Intensity Sprint Circuit',
    category: 'High-Intensity Interval Training',
    targetSystems: ['brain/cognitive', 'brain-cognitive'],
    goals: ['improve-fitness', 'cognitive-vitality'],
    intensity: 'High',
    duration: 20,
    frequency: '2x/week',
    fitnessLevel: 'Advanced',
    preferenceTags: ['running', 'sprints'],
    benefits: 'Maximal exertion intervals acutely stimulate systemic BDNF (brain-derived neurotrophic factor) release and cerebrovascular perfusion.',
    contraindications: ['concussion', 'traumatic brain injury', 'uncontrolled hypertension', 'pregnancy'],
    evidenceSource: 'Frontiers in Aging Neuroscience / ACSM Guidelines',
    evidenceLevel: 'Moderate'
  }
];

const foods = [
  {
    name: 'Wild Atlantic Salmon',
    category: 'Protein',
    nutrients: ['omega-3 DHA', 'omega-3 EPA', 'vitamin D', 'protein'],
    dietaryType: ['Pescatarian', 'Non-Vegetarian', 'Any'],
    targetSystems: ['brain/cognitive', 'brain-cognitive'],
    goals: ['cognitive-vitality', 'general-wellness'],
    restrictions: [],
    // Fish allergen contraindication as requested
    contraindications: ['fish allergy', 'seafood allergy'],
    evidenceSource: 'MIND Diet Trial / Harvard T.H. Chan School of Public Health',
    evidenceLevel: 'High'
  },
  {
    name: 'Wild Blueberries',
    category: 'Fruit',
    nutrients: ['anthocyanins', 'polyphenols', 'vitamin C'],
    dietaryType: ['Any'],
    targetSystems: ['brain/cognitive', 'brain-cognitive'],
    goals: ['cognitive-vitality', 'general-wellness'],
    restrictions: [],
    contraindications: [],
    evidenceSource: 'Annals of Neurology / Harvard Nurses\' Health Study',
    evidenceLevel: 'High'
  },
  {
    name: 'Steamed Dark Leafy Greens (Kale & Spinach)',
    category: 'Vegetable',
    nutrients: ['lutein', 'folate', 'phylloquinone', 'beta-carotene'],
    dietaryType: ['Any'],
    targetSystems: ['brain/cognitive', 'brain-cognitive'],
    goals: ['cognitive-vitality', 'general-wellness'],
    restrictions: [],
    contraindications: ['warfarin anticoagulant therapy'],
    evidenceSource: 'Neurology (American Academy of Neurology)',
    evidenceLevel: 'High'
  }
];

module.exports = { exercises, foods };
