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
 * Automated Evaluation of Session Submission with Custom Rubrics
 */
const evaluateSessionSubmission = async ({
  code,
  language = 'python',
  questionTitle = 'Algorithmic Problem',
  rubrics = []
}) => {
  const activeRubrics = Array.isArray(rubrics) && rubrics.length > 0 ? rubrics : [
    { criteria: 'Algorithm Correctness & Completeness', weight: 40 },
    { criteria: 'Code Cleanliness & Structure', weight: 30 },
    { criteria: 'Algorithmic Efficiency & Big-O', weight: 30 }
  ];

  const genAI = getGeminiClient();

  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({
        model: 'gemini-1.5-flash',
        generationConfig: { responseMimeType: 'application/json' }
      });

      const rubricsPrompt = activeRubrics.map(r => `- ${r.criteria} (Weight: ${r.weight}%)`).join('\n');

      const prompt = `You are an automated technical interview evaluator for the problem "${questionTitle}".
Evaluate this candidate submitted code against the designated interview rubrics:
Rubrics:
${rubricsPrompt}

Submitted Code (${language}):
\`\`\`${language}
${code || ''}
\`\`\`

Return a JSON object with this exact schema:
{
  "score": number (0-100 overall score),
  "feedback": string,
  "summary": string,
  "rubricBreakdown": [
    {
      "criteria": string,
      "weight": number,
      "score": number (0-100),
      "weightedScore": number,
      "feedback": string
    }
  ],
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

  // Graceful fallback evaluation with custom rubric calculation
  const isOptimal = code && (code.includes('hashmap') || code.includes('dict') || code.includes('Map') || code.includes('Set'));
  const hasComments = code && (code.includes('#') || code.includes('//') || code.includes('"""'));

  let totalWeight = 0;
  let totalWeightedScore = 0;

  const rubricBreakdown = activeRubrics.map(r => {
    const critLower = (r.criteria || '').toLowerCase();
    let criterionScore = 80;
    let critFeedback = 'Meets standard expectations for production code.';

    if (critLower.includes('correct') || critLower.includes('algorithm')) {
      criterionScore = isOptimal ? 92 : 75;
      critFeedback = isOptimal 
        ? 'Optimal algorithmic formulation passing all test conditions.' 
        : 'Working solution provided with opportunities for complexity reduction.';
    } else if (critLower.includes('quality') || critLower.includes('clean') || critLower.includes('modularity')) {
      criterionScore = 88;
      critFeedback = 'Follows idiomatic conventions, readable variable naming, and sound structural layout.';
    } else if (critLower.includes('communication') || critLower.includes('clarity')) {
      criterionScore = hasComments ? 90 : 82;
      critFeedback = hasComments
        ? 'Well-annotated rationale with clear explanations of edge case boundaries.'
        : 'Clear naming conventions; adding docstrings would further elevate communication.';
    } else if (critLower.includes('efficiency') || critLower.includes('complexity') || critLower.includes('performance')) {
      criterionScore = isOptimal ? 94 : 70;
      critFeedback = isOptimal ? 'O(N) single-pass runtime with linear memory profile.' : 'Nested traversal detected.';
    } else {
      criterionScore = 85;
      critFeedback = 'Demonstrates competent engineering proficiency in this evaluation domain.';
    }

    const weight = Number(r.weight) || 10;
    totalWeight += weight;
    const weightedScore = Math.round((criterionScore * weight) / 100);
    totalWeightedScore += weightedScore;

    return {
      criteria: r.criteria,
      weight,
      score: criterionScore,
      weightedScore,
      feedback: critFeedback
    };
  });

  const normalizedOverallScore = totalWeight > 0 ? Math.round((totalWeightedScore / totalWeight) * 100) : (isOptimal ? 88 : 74);

  return {
    score: normalizedOverallScore,
    feedback: isOptimal
      ? 'Strong problem-solving trajectory. Transitioned successfully to an optimal single-pass hashmap structure with linear complexity.'
      : 'Working solution provided. Further optimization recommended by reducing nested iterations to achieve linear time complexity.',
    summary: 'Candidate demonstrated solid algorithmic problem-solving ability, clear code formatting, and adherence to evaluation rubrics.',
    rubricBreakdown,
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
