const Session = require('../models/Session');
const { sendEmail } = require('../utils/email');

const getUserSessions = async (userId) => {
  return await Session.find({ createdBy: userId }).sort({ createdAt: -1 });
};

const createSession = async (sessionData, userId) => {
  const { title, description, mode, rubrics, candidateEmail } = sessionData;

  const session = await Session.create({
    title,
    description,
    mode: mode || 'Collaboration',
    rubrics: rubrics || [],
    createdBy: userId
  });

  if (candidateEmail) {
    try {
      await sendEmail({
        to: candidateEmail,
        subject: `You're invited to an interview: ${title}`,
        html: `<p>Hello!</p><p>You have been invited to a CodeMeet AI session.</p><p>Join link: http://localhost:5173/room/${session._id}</p>`
      });
    } catch (err) {
      console.warn('Failed to send session invitation email:', err.message);
    }
  }

  return session;
};

const getSessionById = async (sessionId, userId) => {
  const session = await Session.findById(sessionId);
  if (!session) {
    const error = new Error('Session not found');
    error.statusCode = 404;
    throw error;
  }

  // Check authorization if restricted
  if (session.createdBy && userId && session.createdBy.toString() !== userId.toString()) {
    // Session can still be viewed by participants/candidates in room mode
  }

  return session;
};

const deleteSession = async (sessionId, userId) => {
  const session = await Session.findById(sessionId);
  if (!session) {
    const error = new Error('Session not found');
    error.statusCode = 404;
    throw error;
  }

  if (session.createdBy.toString() !== userId.toString()) {
    const error = new Error('Not authorized to delete this session');
    error.statusCode = 403;
    throw error;
  }

  await Session.findByIdAndDelete(sessionId);
  return { message: 'Session removed successfully' };
};

module.exports = {
  getUserSessions,
  createSession,
  getSessionById,
  deleteSession
};
