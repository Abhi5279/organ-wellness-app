// Script to generate 10 sample explanations across all 6 organ systems
// and verify zero medical claims.
// Run with: node scripts/generateSampleExplanations.js

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { generateExplanation, validateExplanation } = require('../services/geminiService');

const sampleItems = [
  {
    name: 'Brisk Walking',
    targetSystem: 'cardiovascular',
    evidenceSource: 'WHO Physical Activity Guidelines',
    evidenceLevel: 'High',
    benefits: 'Moderate-intensity aerobic activity contributing to weekly physical activity targets.'
  },
  {
    name: 'Oats',
    targetSystem: 'cardiovascular',
    evidenceSource: 'Dietary Guidelines for Americans / WHO nutrition guidance',
    evidenceLevel: 'High',
    benefits: 'Rich in soluble beta-glucan fiber supporting healthy cholesterol metabolism.'
  },
  {
    name: 'Diaphragmatic & Pursed-Lip Breathing',
    targetSystem: 'respiratory',
    evidenceSource: 'American Lung Association / GOLD COPD Rehabilitation Guidelines',
    evidenceLevel: 'High',
    benefits: 'Slow controlled diaphragmatic excursion strengthens the diaphragm and lowers respiratory rate.'
  },
  {
    name: 'Citrus Medley (Oranges & Lemons)',
    targetSystem: 'respiratory',
    evidenceSource: 'Thorax / European Journal of Clinical Nutrition',
    evidenceLevel: 'High',
    benefits: 'High dietary vitamin C and flavonoids supporting antioxidant defenses in airway tissues.'
  },
  {
    name: 'Dual-Task Mindful Walking',
    targetSystem: 'brain/cognitive',
    evidenceSource: 'Alzheimer\'s Association / WHO Guidelines on Risk Reduction of Cognitive Decline',
    evidenceLevel: 'High',
    benefits: 'Combines steady aerobic locomotion with intentional cognitive challenges to support executive control.'
  },
  {
    name: 'Wild Blueberries',
    targetSystem: 'brain/cognitive',
    evidenceSource: 'Annals of Neurology / Harvard Nurses\' Health Study',
    evidenceLevel: 'High',
    benefits: 'High concentration of anthocyanin polyphenols linked to brain vitality.'
  },
  {
    name: 'Total-Body Resistance Training',
    targetSystem: 'liver/metabolic',
    evidenceSource: 'AASLD Practice Guidance on NAFLD / Diabetes Care',
    evidenceLevel: 'High',
    benefits: 'Enhances GLUT4 glucose disposal and lean muscle mass accretion.'
  },
  {
    name: 'Extra Virgin Olive Oil',
    targetSystem: 'liver/metabolic',
    evidenceSource: 'PREDIMED Trial / Endocrine Reviews',
    evidenceLevel: 'High',
    benefits: 'Rich in monounsaturated oleic acid and phenolic compounds supporting lipid balance.'
  },
  {
    name: 'Red Bell Pepper',
    targetSystem: 'kidney',
    evidenceSource: 'National Kidney Foundation (NKF) KDOQI Nutrition in CKD',
    evidenceLevel: 'High',
    benefits: 'Low-potassium vegetable offering high vitamin C and antioxidant intake.'
  },
  {
    name: 'Weight-Bearing Brisk Walking',
    targetSystem: 'bone/musculoskeletal',
    evidenceSource: 'Bone Health and Osteoporosis Foundation (BHOF) Clinician\'s Guide',
    evidenceLevel: 'High',
    benefits: 'Ground-reaction force transmission loads long bones to promote bone mineral retention.'
  }
];

async function run() {
  console.log('================================================================');
  console.log('  PHASE 3: GEMINI EXPLANATION LAYER - 10 SAMPLE VERIFICATIONS  ');
  console.log('================================================================\n');

  let count = 1;
  let allCompliant = true;

  for (const item of sampleItems) {
    const explanation = await generateExplanation(item);
    const isClean = validateExplanation(explanation);
    if (!isClean) allCompliant = false;

    console.log(`[Sample ${count++}] ${item.name} (${item.targetSystem})`);
    console.log(`  Source: ${item.evidenceSource} [${item.evidenceLevel}]`);
    console.log(`  Explanation: "${explanation}"`);
    console.log(`  Claim-Free (No cure/treat/diagnose/repair): ${isClean ? '✓ COMPLIANT' : '✗ FAILED'}`);
    console.log('----------------------------------------------------------------');
  }

  console.log(`\nVerification Result: ${allCompliant ? '10/10 SAMPLES PASSED COMPLIANCE CHECK' : 'NON-COMPLIANT CLAIMS DETECTED'}`);
}

run();
