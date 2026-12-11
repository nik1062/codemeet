const mongoose = require('mongoose');

/**
 * Reusable ObjectId route parameter validation middleware.
 * Validates that specified route parameters conform to 24-character hexadecimal ObjectId format.
 * Returns 400 Bad Request with standardized error envelope if invalid.
 */
function validateObjectId(...paramNames) {
  const targets = paramNames.length > 0 ? paramNames : ['id', 'sessionId', 'roomId', 'memberId'];

  return (req, res, next) => {
    for (const param of targets) {
      const val = req.params?.[param];
      if (val !== undefined && val !== null && !mongoose.Types.ObjectId.isValid(val)) {
        return res.status(400).json({
          success: false,
          message: `Valid ${param} ObjectId is required`,
          error: `Valid ${param} ObjectId is required`,
          issues: [{ field: param, message: `Must be a valid 24-character hexadecimal ObjectId` }],
          data: null
        });
      }
    }
    next();
  };
}

module.exports = { validateObjectId };
