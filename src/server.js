'use strict';

const express = require('express');
const mailer = require('./mailer');

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.get('/', (req, res) => {
  res.send(`<!doctype html>
<html>
  <head><title>AIPipeline Playground - Contact</title></head>
  <body>
    <h1>Contact us</h1>
    <form method="POST" action="/contact">
      <label>Name <input type="text" name="name" required></label><br>
      <label>Email <input type="email" name="email" required></label><br>
      <label>Message <textarea name="message" required></textarea></label><br>
      <button type="submit">Send</button>
    </form>
  </body>
</html>`);
});

// Existing contact form behaviour: accepts name/email/message and responds
// with a simple JSON success payload. This contract is preserved even when
// the admin notification email fails to send.
app.post('/contact', async (req, res) => {
  const { name, email, message } = req.body || {};

  if (!name || !email || !message) {
    return res.status(400).json({ ok: false, error: 'name, email and message are required' });
  }

  try {
    await mailer.sendAdminNotification({ name, email, message });
  } catch (err) {
    // A failed notification must never break the visitor-facing success
    // response; it is only recorded server-side for the team to notice.
    console.error('Failed to send admin notification email:', err);
  }

  return res.status(200).json({ ok: true });
});

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`AIPipeline Playground server listening on port ${port}`);
  });
}

module.exports = app;
