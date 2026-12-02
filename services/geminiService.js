// Gemini & Ollama AI Explanation Service
// Strictly enforces non-clinical wellness language per spec.
// Never uses prohibited clinical words: cure, treat, diagnose, repair, heal, prevent, remedy, prescribe.
// Only uses non-clinical wellness phrasing: "supports X wellness", "associated with X health".

const SYSTEM_INSTRUCTION = `
You are an evidence-based wellness assistant. Your task is to explain why a recommended exercise or food was chosen for a user, using ONLY the provided structured information.

MANDATORY RULES:
1. Limit your output to exactly 1 to 2 clear, concise sentences.
2. NEVER use any of these prohibited clinical claim words: "cure", "treat", "diagnose", "repair", "heal", "prevent", "remedy", or "prescribe".
3. ONLY use non-clinical wellness phrasing, such as "supports [system] wellness", "is associated with [system] health", "contributes to healthy [system] function", or "promotes general vitality".
4. Rephrase strictly from the provided item name, target system, evidence source, and evidence level. Do NOT fabricate or extrapolate additional physiological claims.
5. Emphasize the strength of evidence (e.g. High, Moderate) and cite the guidance body naturally.
`;

/**
 * Generate a deterministic non-clinical fallback explanation when API key is unset, network fails, or output fails validation.
 */
function generateFallbackExplanation({ name, targetSystem, evidenceSource, evidenceLevel, benefits }) {
  const levelText = evidenceLevel === 'High' ? 'supported by high-quality evidence from' : 'documented by';
  const benefitSnippet = benefits ? ` to encourage healthy function` : '';
  return `${name} supports ${targetSystem} wellness${benefitSnippet}, ${levelText} ${evidenceSource}.`;
}

/**
 * Validate that an explanation does not violate clinical claim guidelines.
 */
function validateExplanation(text) {
  if (!text || typeof text !== 'string') return false;
  const forbidden = [
    'cure', 'cures', 'curing',
    'treat', 'treats', 'treating', 'treatment',
    'diagnose', 'diagnoses', 'diagnosing', 'diagnosis',
    'repair', 'repairs', 'repairing',
    'heal', 'heals', 'healing',
    'prevent', 'prevents', 'preventing', 'prevention', 'prevented',
    'remedy', 'remedies',
    'prescribe', 'prescribes', 'prescribing', 'prescription'
  ];
  const lower = text.toLowerCase();
  for (const term of forbidden) {
    const regex = new RegExp(`\\b${term}\\b`, 'i');
    if (regex.test(lower)) {
      return false;
    }
  }
  return true;
}

/**
 * Generate natural language explanation for a recommendation item via Ollama or Gemini API.
 */
async function generateExplanation({ name, targetSystem, evidenceSource, evidenceLevel, benefits }) {
  const ollamaKey = process.env.OLLAMA_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  const prompt = `Item Name: ${name}
Target System: ${targetSystem}
Evidence Source: ${evidenceSource}
Evidence Level: ${evidenceLevel}
Stated Benefit: ${benefits || 'General wellness support'}

Generate a 1-2 sentence non-clinical wellness explanation following the system instructions:`;

  // 1. Try Ollama Cloud API if OLLAMA_API_KEY is available
  if (ollamaKey && ollamaKey.trim() !== '') {
    try {
      const url = process.env.OLLAMA_BASE_URL || "https://ollama.com/v1/chat/completions";
      const modelName = process.env.OLLAMA_MODEL || "gpt-oss:20b";

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${ollamaKey.trim()}`
        },
        body: JSON.stringify({
          model: modelName,
          messages: [
            { role: 'system', content: SYSTEM_INSTRUCTION },
            { role: 'user', content: prompt }
          ],
          temperature: 0.1,
          max_tokens: 500
        })
      });

      if (response.ok) {
        const data = await response.json();
        const candidateText = data.choices?.[0]?.message?.content?.trim();

        console.log(`\n==================================================`);
        console.log(`[AI Explanation Service] Item: "${name}" (${targetSystem})`);
        console.log(`[AI Explanation Service] Raw AI Output: "${candidateText || '(EMPTY)'}"`);
        if (data.choices?.[0]?.message?.reasoning) {
          console.log(`[AI Explanation Service] Model Reasoning length: ${data.choices[0].message.reasoning.length} chars`);
        }

        const isValid = candidateText && validateExplanation(candidateText);
        console.log(`[AI Explanation Service] Validation Passed: ${isValid}`);
        console.log(`==================================================\n`);

        if (isValid) {
          return candidateText;
        } else if (candidateText) {
          console.warn(`[Ollama API] Output contained prohibited clinical terms or failed validation. Using fallback.`);
        }
      } else {
        const errorText = await response.text();
        console.warn(`[Ollama API Failed (${response.status})]: ${errorText}`);
      }
    } catch (err) {
      console.error(`[Ollama API Error]: ${err.message}`);
    }
  }

  // 2. Fallback to Gemini REST API if GEMINI_API_KEY is available
  if (geminiKey && geminiKey.trim() !== '') {
    try {
      const modelName = "gemini-1.5-flash";
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${geminiKey.trim()}`;

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_INSTRUCTION }]
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: prompt }]
            }
          ],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 200
          }
        })
      });

      if (response.ok) {
        const data = await response.json();
        const candidateText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

        if (candidateText && validateExplanation(candidateText)) {
          return candidateText;
        }
      }
    } catch (err) {
      console.error(`[Gemini API Error]: ${err.message}`);
    }
  }

  // 3. Fallback to deterministic non-clinical explanation
  return generateFallbackExplanation({ name, targetSystem, evidenceSource, evidenceLevel, benefits });
}

module.exports = {
  generateExplanation,
  generateFallbackExplanation,
  validateExplanation,
  GEMINI_SYSTEM_INSTRUCTION: SYSTEM_INSTRUCTION
};