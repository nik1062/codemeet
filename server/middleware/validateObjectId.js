/**
 * Reusable Firestore document ID route parameter validation middleware.
 * Accepts valid Firestore document IDs (and legacy 24-char hex ObjectIds),
 * rejecting empty strings, slashes, or path-traversal sequences.
 */
const VALID_DOC_ID_RE = /^[A-Za-z0-9_-]{4,128}$/;

function isValidDocumentId(val) {
  return typeof val === 'string' && VALID_DOC_ID_RE.test(val);
}

function validateObjectId(...paramNames) {
  const targets = paramNames.length > 0 ? paramNames : ['id', 'sessionId', 'roomId', 'memberId'];

  return (req, res, next) => {
    for (const param of targets) {
      const val = req.params?.[param];
      if (val !== undefined && val !== null && !isValidDocumentId(val)) {
        return res.status(400).json({
          success: false,
          message: `Valid ${param} ID is required`,
          error: `Valid ${param} ID is required`,
          issues: [{ field: param, message: 'Must be a valid document ID (4-128 alphanumeric, - or _ chars)' }],
          data: null
        });
      }
    }
    next();
  };
}

module.exports = { validateObjectId, isValidDocumentId };
