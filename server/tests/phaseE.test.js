const { describe, it } = require('node:test');
const assert = require('node:assert');
const { generateGoogleCalendarUrl, generateIcsPayload } = require('../services/calendarService');
const { 
  sendEmail, 
  sendSessionInviteEmail, 
  sendSessionReminderEmail, 
  sendReportReadyEmail, 
  sendOrgInviteEmail 
} = require('../utils/email');

describe('Phase E - Google Calendar Integration', () => {
  it('generates valid Google Calendar URL containing room URL and parameters', () => {
    const url = generateGoogleCalendarUrl({
      title: 'Senior Distributed Systems Interview',
      description: 'Focus on consensus protocols and Paxos',
      roomId: 'sess-abc-123'
    });

    assert.ok(url.startsWith('https://calendar.google.com/calendar/render'));
    assert.ok(url.includes('action=TEMPLATE'));
    assert.ok(url.includes('Senior+Distributed+Systems+Interview') || url.includes('Senior%20Distributed%20Systems%20Interview'));
    assert.ok(url.includes('sess-abc-123'));
  });

  it('generates RFC 5545 compliant iCalendar payload', () => {
    const ics = generateIcsPayload({
      title: 'Fullstack Interview',
      description: 'React and Node testing',
      roomId: 'room-999'
    });

    assert.ok(ics.includes('BEGIN:VCALENDAR'));
    assert.ok(ics.includes('END:VCALENDAR'));
    assert.ok(ics.includes('BEGIN:VEVENT'));
    assert.ok(ics.includes('SUMMARY:CodeMeet AI Interview: Fullstack Interview'));
    assert.ok(ics.includes('room-999'));
  });
});

describe('Phase E - Email Notification Dispatcher', () => {
  it('dispatches session invitation email with dev fallback', async () => {
    const res = await sendSessionInviteEmail({
      to: 'candidate@example.com',
      sessionTitle: 'Frontend Architecture Round',
      sessionId: 'sess-456',
      interviewerName: 'Sarah Jenkins'
    });

    assert.strictEqual(res.success, true);
    assert.ok(res.messageId);
  });

  it('dispatches session reminder email with dev fallback', async () => {
    const res = await sendSessionReminderEmail({
      to: 'candidate@example.com',
      sessionTitle: 'Backend Round',
      sessionId: 'sess-789',
      minutesBefore: 15
    });

    assert.strictEqual(res.success, true);
  });

  it('dispatches report ready notification email', async () => {
    const res = await sendReportReadyEmail({
      to: 'interviewer@company.com',
      sessionTitle: 'Algorithm Assessment',
      sessionId: 'sess-101',
      overallScore: 92,
      hireStatus: 'Strong Hire'
    });

    assert.strictEqual(res.success, true);
  });

  it('dispatches organization invitation email', async () => {
    const res = await sendOrgInviteEmail({
      to: 'newhire@company.com',
      orgName: 'Meta Infrastructure Team',
      inviterName: 'Lead Architect',
      role: 'interviewer',
      inviteCode: 'META2026'
    });

    assert.strictEqual(res.success, true);
  });
});
