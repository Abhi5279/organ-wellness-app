// Liver & Metabolic System Seed Data
// Evidence sources: European Association for the Study of the Liver (EASL),
// American Association for the Study of Liver Diseases (AASLD), PREDIMED Trial.

const exercises = [
  {
    name: 'Continuous Moderate Cycling',
    category: 'Aerobic',
    targetSystems: ['liver/metabolic', 'liver-metabolic'],
    goals: ['general-wellness', 'metabolic-health'],
    intensity: 'Moderate',
    duration: 30,
    frequency: '4-5x/week',
    fitnessLevel: 'Beginner',
    preferenceTags: ['cycling', 'indoor'],
    benefits: 'Sustained submaximal aerobic exertion mobilizes intrahepatic triglyceride stores and enhances insulin-mediated skeletal muscle glucose clearance.',
    contraindications: [],
    evidenceSource: 'EASL Clinical Practice Guidelines: Management of NAFLD / Journal of Hepatology',
    evidenceLevel: 'High'
  },
  {
    name: 'Total-Body Resistance Training',
    category: 'Strength',
    targetSystems: ['liver/metabolic', 'liver-metabolic'],
    goals: ['metabolic-health', 'improve-fitness'],
    intensity: 'Moderate',
    duration: 40,
    frequency: '3x/week',
    fitnessLevel: 'Intermediate',
    preferenceTags: ['strength', 'weights'],
    benefits: 'Enhances GLUT4 transporter translocation and lean muscle mass accretion, directly lowering hepatic steatosis independent of weight loss.',
    contraindications: ['severe portal hypertension', 'acute abdominal hernia'],
    evidenceSource: 'AASLD Practice Guidance on NAFLD / Diabetes Care',
    evidenceLevel: 'High'
  },
  {
    name: 'Vigorous Metabolic Circuit',
    category: 'High-Intensity Interval Training',
    targetSystems: ['liver/metabolic', 'liver-metabolic'],
    goals: ['improve-fitness', 'metabolic-health'],
    intensity: 'High',
    duration: 20,
    frequency: '2-3x/week',
    fitnessLevel: 'Advanced',
    preferenceTags: ['cross-training', 'circuit'],
    benefits: 'High-power output intervals stimulate mitochondrial biogenesis and hepatic beta-oxidation pathways.',
    contraindications: ['cirrhosis', 'decompensated liver disease', 'portal hypertension', 'pregnancy'],
    evidenceSource: 'American Gastroenterological Association (AGA) Guidelines',
    evidenceLevel: 'Moderate'
  }
];

const foods = [
  {
    name: 'Steamed Cruciferous Vegetables (Broccoli & Brussels Sprouts)',
    category: 'Vegetable',
    nutrients: ['sulforaphane', 'glucosinolates', 'fiber'],
    dietaryType: ['Any'],
    targetSystems: ['liver/metabolic', 'liver-metabolic'],
    goals: ['general-wellness', 'metabolic-health'],
    restrictions: [],
    contraindications: [],
    evidenceSource: 'Journal of Nutritional Biochemistry / EASL Lifestyle Guidance',
    evidenceLevel: 'High'
  },
  {
    name: 'Extra Virgin Olive Oil',
    category: 'Healthy Fat',
    nutrients: ['monounsaturated fatty acids', 'oleocanthal', 'polyphenols'],
    dietaryType: ['Any'],
    targetSystems: ['liver/metabolic', 'liver-metabolic'],
    goals: ['general-wellness', 'metabolic-health'],
    restrictions: [],
    contraindications: ['acute gallstone pancreatitis'],
    evidenceSource: 'PREDIMED Trial / Endocrine Reviews',
    evidenceLevel: 'High'
  },
  {
    name: 'Raw Broccoli Sprouts',
    category: 'Vegetables & Sprouts',
    nutrients: ['glucoraphanin', 'sulforaphane', 'vitamin C'],
    dietaryType: ['Any'],
    targetSystems: ['liver/metabolic', 'liver-metabolic'],
    goals: ['metabolic-health'],
    restrictions: [],
    // Raw sprouts carry high risk of foodborne bacterial infection in cirrhosis/liver impairment
    contraindications: ['cirrhosis', 'advanced liver disease', 'immunosuppression'],
    evidenceSource: 'Hepatology / FDA Food Safety Guidance for High-Risk Populations',
    evidenceLevel: 'Moderate'
  }
];

module.exports = { exercises, foods };
