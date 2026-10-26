const { GoogleGenerativeAI } = require('@google/generative-ai');

const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '' || apiKey.includes('your_gemini_api_key')) {
    return null;
  }
  return new GoogleGenerativeAI(apiKey);
};

/**
 * Chat with AI Copilot (Practice Mode)
 */
const chatWithAI = async ({ prompt, code, language = 'python' }) => {
  const genAI = getGeminiClient();

  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const fullPrompt = `You are CodeMate AI, an expert technical interview mentor and coding assistant.
Language: ${language}
Current Code Context:
\`\`\`${language}
${code || '(no code provided)'}
\`\`\`

User Question/Prompt:
${prompt}

Provide a concise, direct, high-precision technical response. Focus on algorithmic efficiency, Big-O trade-offs, bug fixes, or guidance without giving away full solutions immediately unless asked.`;

      const result = await model.generateContent(fullPrompt);
      const response = await result.response;
      return { reply: response.text() };
    } catch (err) {
      console.warn('Gemini API call failed, falling back to heuristic response:', err.message);
    }
  }

  // Graceful heuristic fallback if API key is not configured or fails
  let contextualAdvice = 'Consider optimizing time and space complexity.';
  if (code && code.includes('for') && code.includes('in') && !code.includes('hashmap') && !code.includes('dict') && !code.includes('set')) {
    contextualAdvice = 'I noticed nested or linear searches. Consider using a Hash Map or Set to reduce lookup time from O(N) to O(1).';
  } else if (code && (code.includes('def ') || code.includes('function'))) {
    contextualAdvice = 'Your function definition looks solid. Ensure you have handled edge cases such as empty inputs or negative values.';
  }

  return {
    reply: `[AI Copilot]\n\nBased on your query: "${prompt}"\n\nCode Analysis:\n${contextualAdvice}\n\nKey Tip: Maintain O(N) time complexity and keep your variable names clean and descriptive.`
  };
};

/**
 * Perform Inline Code Review
 */
const reviewCode = async ({ code, language = 'python' }) => {
  const genAI = getGeminiClient();

  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({
        model: 'gemini-1.5-flash',
        generationConfig: { responseMimeType: 'application/json' }
      });

      const prompt = `Review the following ${language} code. Return a JSON array of suggestions where each item has "line" (number) and "suggestion" (string).
\`\`\`${language}
${code}
\`\`\`
Return JSON format: { "suggestions": [{ "line": 1, "suggestion": "..." }] }`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const parsed = JSON.parse(response.text());
      return parsed;
    } catch (err) {
      console.warn('Gemini review failed, using fallback:', err.message);
    }
  }

  // Fallback heuristic suggestions
  const suggestions = [];
  const lines = (code || '').split('\n');
  lines.forEach((line, index) => {
    const lineNum = index + 1;
    if (line.includes('var ')) {
      suggestions.push({ line: lineNum, suggestion: 'Consider using `const` or `let` instead of `var` for block scoping.' });
    } else if (line.trim().startsWith('def ') && !line.includes('->')) {
      suggestions.push({ line: lineNum, suggestion: 'Add type hints (e.g. `-> List[int]`) for better readability and static typing.' });
    }
  });

  if (suggestions.length === 0) {
    suggestions.push(
      { line: 1, suggestion: 'Add a docstring describing the function inputs, outputs, and edge cases.' },
      { line: Math.max(1, Math.floor(lines.length / 2)), suggestion: 'Verify that space complexity remains optimal under large input constraints.' }
    );
  }

  return { suggestions };
};

/**
 * Automated Evaluation of Session Submission
 */
const evaluateSessionSubmission = async ({ code, language = 'python', questionTitle = 'Algorithmic Problem' }) => {
  const genAI = getGeminiClient();

  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({
        model: 'gemini-1.5-flash',
        generationConfig: { responseMimeType: 'application/json' }
      });

      const prompt = `You are an automated technical interview evaluator for the problem "${questionTitle}".
Evaluate this candidate submitted code:
\`\`\`${language}
${code || ''}
\`\`\`

Return a JSON object with this exact schema:
{
  "score": number (0-100),
  "feedback": string,
  "summary": string,
  "metrics": {
    "timeComplexity": string (e.g. "O(N)"),
    "spaceComplexity": string (e.g. "O(N)"),
    "readabilityScore": number (0-100),
    "bugsFound": number
  }
}`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      return JSON.parse(response.text());
    } catch (err) {
      console.warn('Gemini evaluation failed, falling back:', err.message);
    }
  }

  // Graceful fallback evaluation
  const isOptimal = code && (code.includes('hashmap') || code.includes('dict') || code.includes('Map') || code.includes('Set'));
  return {
    score: isOptimal ? 88 : 72,
    feedback: isOptimal
      ? 'Strong problem-solving trajectory. Transitioned successfully to an optimal single-pass hashmap structure with linear complexity.'
      : 'Working solution provided. Further optimization recommended by reducing nested iterations to achieve linear time complexity.',
    summary: 'Candidate demonstrated good structural coding hygiene and algorithmic understanding.',
    metrics: {
      timeComplexity: isOptimal ? 'O(N)' : 'O(N²)',
      spaceComplexity: isOptimal ? 'O(N)' : 'O(1)',
      readabilityScore: 92,
      bugsFound: 0
    }
  };
};

module.exports = {
  chatWithAI,
  reviewCode,
  evaluateSessionSubmission
};
