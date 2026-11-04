const Organization = require('../models/Organization');
const Session = require('../models/Session');
const Question = require('../models/Question');
const User = require('../models/User');
const { sendOrgInviteEmail } = require('../utils/email');

const createOrganization = async ({ name, description }, userId) => {
  const user = await User.findById(userId);
  const org = new Organization({
    name,
    description: description || '',
    owner: userId,
    members: [{
      user: userId,
      email: user?.email || '',
      role: 'admin',
      status: 'active',
      joinedAt: new Date()
    }]
  });

  await org.save();
  return org;
};

const getUserOrganizations = async (userId) => {
  return await Organization.find({
    $or: [
      { owner: userId },
      { 'members.user': userId }
    ]
  }).populate('owner', 'name email').sort({ createdAt: -1 });
};

const getOrganizationById = async (orgId, userId) => {
  const org = await Organization.findById(orgId)
    .populate('owner', 'name email')
    .populate('members.user', 'name email avatar');

  if (!org) {
    const error = new Error('Organization not found');
    error.statusCode = 404;
    throw error;
  }

  // Count org-scoped sessions and questions
  const sessionCount = await Session.countDocuments({ organization: orgId });
  const questionCount = await Question.countDocuments({ organization: orgId });

  const orgObj = org.toObject();
  orgObj.stats = {
    sessionCount,
    questionCount,
    memberCount: org.members.length
  };

  return orgObj;
};

const inviteMember = async (orgId, { email, role = 'interviewer' }, inviterUser) => {
  const org = await Organization.findById(orgId);
  if (!org) {
    const error = new Error('Organization not found');
    error.statusCode = 404;
    throw error;
  }

  // Check if already a member
  const existingMember = org.members.find(m => m.email.toLowerCase() === email.toLowerCase());
  if (existingMember) {
    const error = new Error('User with this email is already a member of this organization');
    error.statusCode = 400;
    throw error;
  }

  // If user already registered in system, link user ID directly
  const registeredUser = await User.findOne({ email: email.toLowerCase() });

  org.members.push({
    user: registeredUser ? registeredUser._id : undefined,
    email: email.toLowerCase(),
    role,
    status: registeredUser ? 'active' : 'pending',
    joinedAt: new Date()
  });

  await org.save();

  // Send invitation email
  try {
    await sendOrgInviteEmail({
      to: email,
      orgName: org.name,
      inviterName: inviterUser?.name || 'An administrator',
      role,
      inviteCode: org.inviteCode
    });
  } catch (err) {
    console.warn('Failed to send org invitation email:', err.message);
  }

  return org;
};

const updateMemberRole = async (orgId, memberId, { role }, currentUserId) => {
  const org = await Organization.findById(orgId);
  if (!org) {
    const error = new Error('Organization not found');
    error.statusCode = 404;
    throw error;
  }

  const member = org.members.id(memberId);
  if (!member) {
    const error = new Error('Member not found in organization');
    error.statusCode = 404;
    throw error;
  }

  member.role = role;
  await org.save();
  return org;
};

const removeMember = async (orgId, memberId, currentUserId) => {
  const org = await Organization.findById(orgId);
  if (!org) {
    const error = new Error('Organization not found');
    error.statusCode = 404;
    throw error;
  }

  org.members = org.members.filter(m => m._id.toString() !== memberId.toString());
  await org.save();
  return org;
};

const getOrgSessions = async (orgId) => {
  return await Session.find({ organization: orgId }).sort({ createdAt: -1 });
};

const getOrgQuestions = async (orgId) => {
  return await Question.find({ organization: orgId }).sort({ createdAt: -1 });
};

module.exports = {
  createOrganization,
  getUserOrganizations,
  getOrganizationById,
  inviteMember,
  updateMemberRole,
  removeMember,
  getOrgSessions,
  getOrgQuestions
};
