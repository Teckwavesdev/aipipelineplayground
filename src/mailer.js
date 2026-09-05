'use strict';

const nodemailer = require('nodemailer');

// The transport is created lazily so tests can swap in a stub before it is
// first needed, and so a missing SMTP configuration doesn't crash the app
// at startup.
let transporter = null;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: process.env.SMTP_USER
        ? {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          }
        : undefined,
    });
  }
  return transporter;
}

// Allows tests to inject a fake transport instead of a real SMTP connection.
function setTransporter(customTransporter) {
  transporter = customTransporter;
}

/**
 * Sends the admin an email notifying them of a new contact form enquiry.
 * The admin address is read from server-side configuration only and is
 * never included in any value returned to the caller.
 *
 * @param {{ name: string, email: string, message: string }} submission
 * @returns {Promise<void>}
 */
async function sendAdminNotification({ name, email, message }) {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) {
    throw new Error('ADMIN_EMAIL is not configured');
  }

  await getTransporter().sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER || 'no-reply@aipipelineplayground.local',
    to: adminEmail,
    replyTo: email,
    subject: `New website enquiry from ${name}`,
    text: `You have a new contact form submission.\n\nName: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
    html: `<p>You have a new contact form submission.</p>
<p><strong>Name:</strong> ${name}<br>
<strong>Email:</strong> ${email}</p>
<p><strong>Message:</strong></p>
<p>${message}</p>`,
  });
}

module.exports = { sendAdminNotification, setTransporter };
