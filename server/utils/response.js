/**
 * Standardized API response helper functions
 * Complies with AGENT_PLAYBOOK.md M3 Standard Response Envelope:
 * { success: boolean, data: any, error: string | null, meta: object }
 */

const successResponse = (res, data = null, meta = {}, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    data,
    error: null,
    meta: {
      timestamp: new Date().toISOString(),
      ...meta
    }
  });
};

const errorResponse = (res, error = 'An error occurred', statusCode = 500, meta = {}) => {
  const errorMessage = typeof error === 'string' ? error : (error.message || 'Internal Server Error');
  return res.status(statusCode).json({
    success: false,
    data: null,
    error: errorMessage,
    meta: {
      timestamp: new Date().toISOString(),
      ...meta
    }
  });
};

module.exports = {
  successResponse,
  errorResponse
};
