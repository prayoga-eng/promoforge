# PromoForge

PromoForge is a complete working MVP for a mobile-first AI promotional content generator built for small businesses. It turns business details into structured promotional content for posters, social media, WhatsApp, calls to action, and visual design direction.

## Features

- Next.js App Router with TypeScript
- Responsive, polished, mobile-first CSS
- Secure server-side `/api/generate` route that calls the OpenAI Responses API
- Uses `OPENAI_API_KEY` only on the server; no API key is exposed to client-side code
- Configurable `OPENAI_MODEL`, defaulting to `gpt-5.6`
- Sample business data included on first load
- Loading, error, validation, warning, and copy-to-clipboard states
- English and Indonesian output options
- No database, login, copyrighted images, third-party trademarks, or copyrighted music

## Generated content

PromoForge produces these structured results:

1. Poster headline
2. Short promotional copy
3. Social media caption
4. WhatsApp promotional message
5. Call to action
6. Visual design brief

## Installation

```bash
npm install
```

## Environment variables

Create a `.env.local` file in the project root:

```bash
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-5.6
```

`OPENAI_MODEL` is optional. If it is not set, the API route defaults to `gpt-5.6`.

If `OPENAI_API_KEY` is not set, the app returns a local fallback sample result so reviewers can still exercise the MVP interface without credentials.

## Development

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

## Testing and checks

```bash
npm run typecheck
npm run build
```

These commands validate TypeScript types and verify the production build. If you add lint tooling or tests later, include them in the scripts section of `package.json`.

## Deployment

The simplest deployment target is Vercel:

1. Push this repository to GitHub.
2. Import the project in Vercel.
3. Add `OPENAI_API_KEY` and optionally `OPENAI_MODEL` in Vercel project environment variables.
4. Deploy.

Any Node-compatible platform that supports Next.js App Router can also run the app with:

```bash
npm install
npm run build
npm run start
```

## How Codex and GPT-5.6 contributed

Codex helped scaffold and implement the MVP by creating the Next.js TypeScript application structure, building the responsive interface, wiring the server-side API route, adding validation and copy interactions, and documenting setup and deployment steps.

GPT-5.6 is the default OpenAI model configured for content generation through the `OPENAI_MODEL` environment variable. In production, the secure API route sends the business inputs to the OpenAI Responses API and requests original structured promotional content in the selected language.

## Safety notes

- Never put `OPENAI_API_KEY` in client components, browser code, or committed files.
- Generated visual briefs instruct users to use original assets and avoid copyrighted images, third-party trademarks, and copyrighted music.
- This MVP intentionally avoids databases, authentication, and complex workflows to stay simple and reliable.
