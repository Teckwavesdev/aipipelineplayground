# AIPipeline Playground

## What is AIPipeline?

AIPipeline is a multi-agent SDLC automation platform for software shops. A team member files a task in the portal, AI agents read the shop's own code repositories, draft a technical spec, and route it for human approval. Once approved, a coding agent implements the change against the real repository and opens a pull request for review.

## What is the Playground?

This repository, `aipipelineplayground`, is a purpose-built Node.js sandbox that lets you experience the full AIPipeline pipeline end to end — from a task description to working code — without needing a production project. It's the safest place to file your first task and watch every stage of the pipeline run in real time.

## Human-in-the-loop

AIPipeline keeps humans at the approval gates, not at the keyboard. AI agents draft the technical spec and the code, but nothing moves forward without a human decision at two points: spec approval, where a reviewer signs off on the proposed approach before any code is written, and PR review, where a reviewer inspects the actual change before it merges.

## Multi-tenancy

AIPipeline is multi-tenant by design. Each shop gets:

- Isolated workspaces and projects, kept separate from every other shop
- Role-based access with admin, member, and client roles
- The ability to connect its own GitHub or Azure DevOps repositories

## Getting Started

To take your first action:

1. Open the portal and file a task describing what you want built or changed.
2. Or explore the pre-loaded example tasks in this project to see the pipeline run without writing your own task first.
3. Watch the AI pipeline read the repository, draft a spec, wait for approval, implement the change, and open a pull request — all in real time.

## Contact form &amp; admin email notification

This is the first mail-sending feature added to the playground. A minimal
Express app in `src/server.js` serves a contact form and exposes
`POST /contact`. On a successful submission it now sends an email
notification to the admin via `src/mailer.js` (built on Nodemailer), so
enquiries are seen promptly. The visitor's request/response is unaffected
even if the notification email fails to send — the failure is only logged
server-side, never surfaced to the visitor, and the admin address is never
exposed in any response.

Install dependencies and run the app:

```bash
npm install
npm start
```

Configure mail sending via environment variables (copy `.env.example` to
`.env` and fill in your own values — no mail provider is preconfigured):

- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` — SMTP
  transport settings for Nodemailer.
- `SMTP_FROM` — the "from" address used for outgoing notification emails.
- `ADMIN_EMAIL` — the address (or addresses) that receive contact form
  enquiries. This is server-side configuration only and is never rendered
  to website visitors.

Run the unit tests (uses Node's built-in test runner with a stubbed mail
transport, so no real SMTP server or credentials are required):

```bash
npm test
```

## Running the .NET Hello World sample

This repo also includes a minimal .NET console sample in `HelloWorld/` to exercise the pipeline against a .NET task. It requires only the .NET SDK — no other setup.

```bash
dotnet build HelloWorld
dotnet run --project HelloWorld
```

This prints `Hello, World!` and exits with status code 0.
