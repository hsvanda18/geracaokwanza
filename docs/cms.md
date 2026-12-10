# CMS — options and rationale

Before this migration, all content lived hardcoded in `lib/content.ts` —
only someone comfortable with code and Git could update it. This
documents the options considered and why Sanity was chosen.

## Requirements (confirmed with the site owner)

- A second editor with no technical background needs to publish content —
  rules out Git/Markdown-only workflows.
- Free tier only — no recurring cost.
- Hosted on Vercel.

## Options compared

| Option | Non-technical editor? | Free? | Fit with Next.js/Vercel |
|---|---|---|---|
| **Sanity.io** (chosen) | Yes — form-based Studio | Yes, 3 users included | Studio embeds directly in the app at `/studio`, no separate service |
| TinaCMS | Mostly — visual editing, but content is Markdown in Git under the hood | Yes | Good, but a steeper mental model for a non-technical second editor |
| Payload CMS | Yes — auto-generated admin | Self-hosted, needs its own database (Postgres/Mongo) | More moving parts than this site needs |
| Decap CMS (git-based) | Partially — simple form, no live preview | Yes | Generates GitHub commits; less actively developed |
| Airtable/Sheets | Yes | Yes | Doesn't handle long article bodies or images well |

**Why Sanity**: best free tier for this scale (3 users, 5GB assets),
Studio runs inside the same Next.js app/Vercel deployment (no extra
service to pay for or manage), and its editing UI is the most
non-technical-editor-friendly of the free options.

## What changed in the content model

- Every type in `lib/content.ts` maps to a Sanity document type in
  `sanity/schemaTypes/`. See that directory for the exact fields.
- `Evento` no longer has a manually-set "próximo vs. anterior" flag — it's
  computed from `dataHora` at query time (`dataHora >= now()`), so an
  editor can't forget to move a past event out of "Próximos".
- `Artigo.corpo` moved from a plain array of paragraph strings to Sanity's
  Portable Text (rich text) — rendered with `@portabletext/react` on
  `/artigos/[slug]`. This is the standard Sanity pattern and leaves room
  for bold/links/headings later without a further migration.
- `data`/`dataHora` fields are real Sanity `date`/`datetime` fields
  (calendar picker in the Studio), formatted for display via
  `lib/sanity/format.ts` — previously these were free-text Portuguese
  strings the editor had to type correctly by hand.
- `Artigo.autor` is a reference to a standalone `autor` document (nome,
  foto opcional, bio opcional) instead of a plain string, so the same
  person can be reused across articles and credited with a photo/bio —
  `AuthorBio` renders that as a byline card at the end of `/artigos/[slug]`.
  Both real artigos reference a real `autor` document today; neither has a
  photo or bio yet (add them in the Studio — nothing was invented).
- The `isPlaceholder` flag and `PlaceholderTag` component (the dashed
  border / "Por preencher" tag) are kept for backward compatibility in the
  presentational components, but every Sanity-sourced item now reports
  `isPlaceholder: false` — with a real CMS, missing content simply isn't
  published yet, so the existing empty-state messages ("Ainda não há
  artigos...", "Sem eventos agendados...") cover that case instead of a
  visible bracket placeholder.
- A `noticia` can optionally reference a specific `evento` ("Evento
  relacionado" in the Studio) — both get their own detail page
  (`/noticias/[slug]`, `/eventos/[slug]`), and each links to the other:
  the notícia shows an "Evento: [nome] →" chip, the evento page shows a
  "Notícias sobre este evento" list (the reverse of the same reference).
- `noticia` and `artigo` both have an optional "Fotos" (`imagens`) field —
  real photos only, uploaded through the Studio's image field (drag and
  drop or click to browse). `next.config.ts` allows images from
  `cdn.sanity.io`. A notícia's first photo shows as a small cover
  thumbnail in the listing; both types show the full set as a grid on
  their detail page.
- A `video` document is a standalone YouTube video that isn't a numbered
  podcast `episodio` — no guest or duration, just a título, a required
  tema (`temas`, same options as episódios, usually one), an optional
  descrição, and the YouTube link/id. The tema shows as a gold chip over
  the video's thumbnail, and in the Studio list next to the date. Shown in an
  "Outros vídeos" section on `/episodios`, below the main catalogue, only
  once at least one exists.
- `/sobre` is a new page: `membro` (nome, cargo, foto opcional, bio
  opcional, link opcional, "Responde a" opcional) populates an org chart
  and a team grid there, shown only once at least one member is published.
  "Responde a" (`superior`, a reference to another membro) builds the org
  chart's tree; leave it empty for whoever is at the top. `ordem` sorts
  colleagues on the same level. A member whose superior isn't published,
  or who is caught in a reporting loop, is shown at the top rather than
  hidden. `sobre` is a singleton (same recipe as
  `contacto`), split into Studio tabs: "Quem somos" (rich text, shown
  under the fixed intro), "A nossa história" (list of marcos: ano, título,
  descrição — a timeline), Missão, Visão, "Os nossos valores" (título,
  descrição) and "Perguntas frequentes" (pergunta, resposta). Every field
  is optional and its section stays hidden while empty. The hero's
  numbers are counted live from published documents, not typed in.

## Caching

`lib/sanity/client.ts` exports `sanityFetch()`, used by every function in
`lib/sanity/queries.ts` instead of calling `client.fetch()` directly. It
applies `next: { revalidate: 60 }` to every query — without this, Next.js's
default fetch caching keeps the *first* result forever, so an edit
published in the Studio would never reach the live site without a server
restart. This was caught and fixed during testing; the build output
confirms it (`Revalidate 1m` next to every route). A change in the Studio
takes up to 60 seconds to show up on the live site — normal ISR behavior,
not a bug. An on-demand revalidation webhook (instant instead of ≤60s) is
a possible future upgrade, not implemented.

## Editor manual

[`docs/manual-cms.pdf`](manual-cms.pdf) is a step-by-step guide to the
Studio for a non-technical editor — every field for every content type,
in Portuguese, with a schematic diagram of each form (labeled as
illustrative, not a real screenshot — the Studio requires a Sanity login,
which can't be captured automatically). Hand this to the second editor
instead of walking them through the schema files.

## Running it

1. Copy `.env.local.example` to `.env.local` and fill in
   `NEXT_PUBLIC_SANITY_PROJECT_ID` (from sanity.io/manage).
2. `npm run dev`, then open `/studio` to create/edit content.
3. To seed the real content that used to be hardcoded (2 episódios, 1
   evento, YouTube, redes sociais): create an API token with Editor
   permissions at sanity.io/manage → API → Tokens, add it as
   `SANITY_API_WRITE_TOKEN` in `.env.local`, then `npm run seed`
   (`scripts/seed-sanity.mjs`). Safe to re-run.
