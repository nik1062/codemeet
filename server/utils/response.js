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

const errorResponse = (res, error = 'An error occurred', statusCode = 500, issues = [], meta = {}) => {
  let errorMessage = typeof error === 'string' ? error : (error?.message || 'Internal Server Error');

  let responseIssues = [];
  if (Array.isArray(issues) && issues.length > 0) {
    responseIssues = issues.map((i) => ({
      field: Array.isArray(i.path) ? i.path.join('.') : (i.field || ''),
      message: i.message || String(i)
    }));
  } else if (error && (error.issues || error.errors)) {
    const rawIssues = error.issues || error.errors;
    if (Array.isArray(rawIssues)) {
      responseIssues = rawIssues.map((i) => ({
        field: Array.isArray(i.path) ? i.path.join('.') : (i.field || ''),
        message: i.message || String(i)
      }));
      if (responseIssues.length > 0 && typeof error !== 'string') {
        errorMessage = responseIssues[0].message;
      }
    }
  }

  return res.status(statusCode).json({
    success: false,
    message: errorMessage,
    error: errorMessage,
    issues: responseIssues,
    data: null,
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
