/**
 * Input sanitization utility for CodeMeet AI
 * Strips HTML tags and script elements from user text inputs (titles, descriptions, chat prompts)
 * to neutralize stored and reflected XSS attacks.
 */

function sanitizeText(input) {
  if (typeof input !== 'string') return input;
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    .replace(/<[^>]*>/g, '')
    .trim();
}

module.exports = {
  sanitizeText
};
