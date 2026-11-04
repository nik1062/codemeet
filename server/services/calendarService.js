/**
 * Google Calendar Integration Service
 * Formulates zero-dependency Google Calendar Web URLs and standard RFC 5545 iCalendar payloads.
 */

function generateGoogleCalendarUrl({ title, description, roomId, startTime = new Date(), durationMinutes = 60 }) {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const roomUrl = `${clientUrl}/room/${roomId}`;

  const start = new Date(startTime);
  const end = new Date(start.getTime() + durationMinutes * 60 * 1000);

  const formatGCalDate = (date) => {
    return date.toISOString().replace(/-|:|\.\d\d\d/g, '');
  };

  const datesParam = `${formatGCalDate(start)}/${formatGCalDate(end)}`;
  const eventTitle = `CodeMeet AI Interview: ${title || 'Technical Assessment'}`;
  const details = `${description || 'Collaborative coding interview on CodeMeet AI'}\n\nJoin Live Room:\n${roomUrl}\n\nNo software installation required.`;
  const location = roomUrl;

  const gcalUrl = new URL('https://calendar.google.com/calendar/render');
  gcalUrl.searchParams.set('action', 'TEMPLATE');
  gcalUrl.searchParams.set('text', eventTitle);
  gcalUrl.searchParams.set('dates', datesParam);
  gcalUrl.searchParams.set('details', details);
  gcalUrl.searchParams.set('location', location);

  return gcalUrl.toString();
}

function generateIcsPayload({ title, description, roomId, startTime = new Date(), durationMinutes = 60 }) {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const roomUrl = `${clientUrl}/room/${roomId}`;
  const start = new Date(startTime);
  const end = new Date(start.getTime() + durationMinutes * 60 * 1000);

  const formatIcsDate = (date) => date.toISOString().replace(/-|:|\.\d\d\d/g, '');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CodeMeet AI//Interview Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:REQUEST',
    'BEGIN:VEVENT',
    `UID:codemeet-${roomId}-${Date.now()}@codemeet.ai`,
    `DTSTAMP:${formatIcsDate(new Date())}`,
    `DTSTART:${formatIcsDate(start)}`,
    `DTEND:${formatIcsDate(end)}`,
    `SUMMARY:CodeMeet AI Interview: ${title}`,
    `DESCRIPTION:${description}\\n\\nJoin Room: ${roomUrl}`,
    `LOCATION:${roomUrl}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
}

module.exports = {
  generateGoogleCalendarUrl,
  generateIcsPayload
};
