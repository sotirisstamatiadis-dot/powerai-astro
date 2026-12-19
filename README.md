# Halo — Assistant Studio

Halo is a browser-based builder for customer support widgets. Create a workspace for any business, write public answers, test realistic questions, and export a chat widget for a website. The builder opens with a fictional store called **Nova Goods**. The store, services and software templates are examples. A blank workspace starts with no answers.

## Run locally

Use Node.js 24.24.0 as pinned in `.nvmrc` and npm.

```sh
npm ci
npm run dev
```

Open the URL printed by Astro. The builder uses React 19 and Astro 7. The static build serves one page at the site root. No environment variables or API credentials are required.

## Try a complete workflow

1. Open the **Nova Goods** selector and choose **New workspace**. Enter a business name and select a template or **Start from scratch**.
2. Open **Knowledge base**. Add a public question, answer and comma-separated examples of how a visitor might ask. Mark up to five questions as starters.
3. In **Assistant builder**, set the name, avatar and greeting. **Appearance** controls the color, corners and launcher. **Behavior** selects the language, fallback reply and preview history settings.
4. Ask a few questions in **Live preview**. Use **Analytics** or **Conversations** to turn a missed question into a saved reply, then test again. The reported match rate measures whether a reply matched, not whether it was correct.
5. Review the example policies and replace them with accurate information. Select **Get embed code** and download the demo to test it separately. The HTML snippet goes before the closing `</body>` tag on a site you control. A host that restricts inline scripts or styles requires a compatible integration. Re-export and replace the old snippet after changes.

## How answers and data work

- **Answer selection** runs locally in the widget. It normalizes case, punctuation and accents, checks exact questions and alternate phrases, then ranks partial matches by weighted word overlap. Ties and low scores use your fallback. It can select an incorrect reply, so test realistic wording. There is no generative model or remote inference service.
- **Languages** have independent English, Greek and Spanish greetings, questions, alternate phrases and replies. The editor is in English. Switching languages starts a new preview chat. Each export contains one language. Authors supply translations.
- **Storage** uses `localStorage` under `halo-studio-v1` on this browser and origin. Each workspace can keep up to 100 preview conversations of 60 turns each. Turning off saving leaves existing history intact. Clear it in **Conversations**. Clearing browser data removes workspaces and edits. The storage warning means changes may be temporary.
- **Public widget** includes the selected language’s questions, alternate phrases, answers, starters, greeting and fallback along with display settings and the avatar. Anyone who receives it can read that information. Keep customer details, secrets and internal instructions out. The script keeps visitor conversation state in memory and sends no analytics or chat data back to the builder.
- **Accounts and integrations** are outside this prototype. There is no sign-in, user database, synchronization, payment processing, live order lookup, message forwarding or access to business systems. Anyone using the same browser profile can see the saved workspaces.

## Source and verification

| Path | Role |
| --- | --- |
| `astro.halo.mjs`, `src/halo/pages/index.astro` | Isolated static entry point, fonts and assets |
| `src/halo/Studio.tsx`, `model.ts` | Navigation, state, sample workspaces and public configuration |
| `src/halo/Builder.tsx`, `Panels.tsx` | Editor, preview, knowledge base, conversations, analytics and export controls |
| `src/halo/widget.js`, `widget.css` | Shared matcher and Shadow DOM chat widget |
| `src/halo/export.ts` | Inline script serialization and standalone HTML download |

```sh
npm test
npm run check
npm run build
npm run test:build
npm run preview
```

The optional `SITE_URL` supplies a canonical origin. The studio remains marked for exclusion from search indexing. Deploy the contents of `dist/` at the root of a private static host for review. Search indexing directives do not restrict access.

## Original template

This project builds on [PowerAI Astro by Sitepins](https://github.com/sitepins/powerai-astro). Its [original README](docs/PowerAI-template.md) is archived for reference. It describes the original template, including older commands and versions. The current [MIT license](LICENSE) is preserved.

The template's pages and content remain in `src/pages` and `src/content` under `astro.config.mjs`. Use `npm run dev:template` for its development server. To test its static output separately, run `npm run build:template` followed by `npm run test:template`. Both build targets write to `dist/`, so finish with `npm run build` for Halo. CI verifies the template first, then the studio.
