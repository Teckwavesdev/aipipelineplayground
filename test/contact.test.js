'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const mailer = require('../src/mailer');
const app = require('../src/server');

// Starts the Express app on an ephemeral port for the duration of a test and
// tears it down afterwards.
async function withServer(fn) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('POST /contact sends an admin notification with the submitted fields', async () => {
  const calls = [];
  mailer.setTransporter({
    sendMail: async (options) => {
      calls.push(options);
      return { messageId: 'stub' };
    },
  });
  process.env.ADMIN_EMAIL = 'admin@example.com';

  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        message: 'Hello, is this thing on?',
      }),
    });

    assert.equal(res.status, 200);
    const body = await res.json();
    assert.deepEqual(body, { ok: true });

    const bodyText = JSON.stringify(body);
    assert.ok(!bodyText.includes('admin@example.com'), 'response must not expose the admin email');
  });

  assert.equal(calls.length, 1);
  assert.equal(calls[0].to, 'admin@example.com');
  assert.equal(calls[0].replyTo, 'ada@example.com');
  assert.match(calls[0].text, /Ada Lovelace/);
  assert.match(calls[0].text, /ada@example\.com/);
  assert.match(calls[0].text, /Hello, is this thing on\?/);
});

test('POST /contact still succeeds when the mail transport throws', async () => {
  mailer.setTransporter({
    sendMail: async () => {
      throw new Error('SMTP is unreachable');
    },
  });
  process.env.ADMIN_EMAIL = 'admin@example.com';

  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Grace Hopper',
        email: 'grace@example.com',
        message: 'Just checking in.',
      }),
    });

    assert.equal(res.status, 200);
    const body = await res.json();
    assert.deepEqual(body, { ok: true });
  });
});

test('POST /contact rejects submissions missing required fields', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'No Email' }),
    });

    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.ok, false);
  });
});
