const Session = require('../models/Session');
const User = require('../models/User');
const { sendSessionInviteEmail, sendSessionReminderEmail } = require('../utils/email');
const { generateGoogleCalendarUrl, generateIcsPayload } = require('./calendarService');

const getUserSessions = async (userId) => {
  const created = await Session.find({ createdBy: userId, isDeleted: { $ne: true } }).sort({ createdAt: -1 });
  let invited = [];
  try {
    const user = await User.findById(userId);
    if (user?.email) {
      const all = await Session.find({ isDeleted: { $ne: true } }).sort({ createdAt: -1 });
      const targetEmail = user.email.toLowerCase();
      invited = all.filter((s) => (s.candidateEmail || '').toLowerCase() === targetEmail);
    }
  } catch {
    invited = [];
  }
  const seen = new Set(created.map((s) => s._id.toString()));
  return [...created, ...invited.filter((s) => !seen.has(s._id.toString()))];
};

const createSession = async (sessionData, userId) => {
  const { 
    title, 
    description, 
    mode, 
    rubrics, 
    candidateEmail, 
    organization,
    language,
    syncGcal,
    question
  } = sessionData;

  const session = new Session({
    title,
    description,
    mode: mode || 'Collaboration',
    rubrics: rubrics || [],
    createdBy: userId,
    candidateEmail: candidateEmail || undefined,
    organization: organization || undefined,
    language: language || 'python',
    question: question || undefined
  });

  // Google Calendar Integration
  let gcalLink = null;
  if (syncGcal) {
    gcalLink = generateGoogleCalendarUrl({
      title,
      description,
      roomId: session._id.toString()
    });
    session.gcalLink = gcalLink;
  }

  await session.save();

  // Email Notification Dispatch
  if (candidateEmail) {
    try {
      await sendSessionInviteEmail({
        to: candidateEmail,
        sessionTitle: title,
        sessionId: session._id.toString(),
        interviewerName: 'Your Technical Interviewer'
      });
    } catch (err) {
      console.warn('Failed to send session invitation email:', err.message);
    }
  }

  const sessionObj = session.toObject();
  if (gcalLink) {
    sessionObj.gcalLink = gcalLink;
  }
  return sessionObj;
};

const getSessionById = async (sessionId, userId) => {
  const session = await Session.findById(sessionId);
  if (!session) {
    const error = new Error('Session not found');
    error.statusCode = 404;
    throw error;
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

  // Recoverable soft-delete per privacy & safety policy
  session.isDeleted = true;
  session.status = 'archived';
  session.deletedAt = new Date();
  await session.save();

  return { 
    message: 'Session data soft-deleted and archived successfully', 
    isDeleted: true,
    sessionId: session._id 
  };
};

const sendSessionReminder = async (sessionId, userId) => {
  const session = await Session.findById(sessionId);
  if (!session) {
    const error = new Error('Session not found');
    error.statusCode = 404;
    throw error;
  }

  if (!session.candidateEmail) {
    const error = new Error('No candidate email recorded for this session');
    error.statusCode = 400;
    throw error;
  }

  await sendSessionReminderEmail({
    to: session.candidateEmail,
    sessionTitle: session.title,
    sessionId: session._id.toString(),
    minutesBefore: 15
  });

  return { message: `Reminder dispatched to ${session.candidateEmail}` };
};

const getSessionCalendarDetails = async (sessionId) => {
  const session = await Session.findById(sessionId);
  if (!session) {
    const error = new Error('Session not found');
    error.statusCode = 404;
    throw error;
  }

  const gcalLink = generateGoogleCalendarUrl({
    title: session.title,
    description: session.description,
    roomId: session._id.toString()
  });

  const icsData = generateIcsPayload({
    title: session.title,
    description: session.description,
    roomId: session._id.toString()
  });

  return { gcalLink, icsData };
};

module.exports = {
  getUserSessions,
  createSession,
  getSessionById,
  deleteSession,
  sendSessionReminder,
  getSessionCalendarDetails
};
