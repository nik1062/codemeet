// A mock email utility mimicking Nodemailer or Resend
function sendEmail({ to, subject, html }) {
  console.log('--------------------------------------------------');
  console.log(`✉️ MOCK EMAIL SENT`);
  console.log(`To: ${to}`);
  console.log(`Subject: ${subject}`);
  console.log(`Body:\n${html}`);
  console.log('--------------------------------------------------');
  return Promise.resolve({ success: true, messageId: \`mock-\${Date.now()}\` });
}

module.exports = { sendEmail };
