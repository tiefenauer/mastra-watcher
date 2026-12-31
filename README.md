# Watcher

Watcher follows a topic across online sources, filters out the noise and produces short Markdown digests in which every statement links to its evidence. It is meant to help you form your own opinion, not to form one for you.

This is a one-person learning project. Its main purpose is to learn how to build AI agents and workflows with [Mastra](https://mastra.ai), a TypeScript framework.

## Status

Early stage. Watcher can collect Hacker News discussions on a topic and store them locally. It doesn't use any AI yet, and it doesn't produce digests yet. The next step is an agent that decides which items are relevant.

Watcher is meant to work for any topic. The first one, used to build and test it, is defined in [`src/topics/`](src/topics).

## How it works

```
Ingest -> Normalise -> Triage -> Analyse -> Review -> Publish
 code       code       agent     agent      human      code
```

The first two stages work today; the rest is planned. The [project plan](docs/plan.md) explains each stage, the milestones and the decisions so far.

## Getting started

You need [Node.js](https://nodejs.org) 22.13 or later. The commands are written for macOS and Linux.

1. Clone the repository and install the dependencies:

   ```bash
   git clone https://github.com/tiefenauer/mastra-watcher.git
   cd mastra-watcher
   npm ci
   ```

2. Start the app:

   ```bash
   npm run dev
   ```

3. Open Mastra Studio at http://localhost:4111, choose the `ingest-topic` workflow and run it with a topic and a month, for example `decision-models` and `2026-12`.

The collected items are stored in `watcher.db`, a SQLite file in the project folder. Running the same month again creates no duplicates.

### API key

Collecting items needs no API key. The upcoming AI steps will use OpenAI models through a [LiteLLM](https://docs.litellm.ai) proxy. To prepare for them, create a file called `.env` in the project folder:

```
LITELLM_BASE_URL=https://<your-proxy>/v1
LITELLM_API_KEY=<your-key>
```

Git ignores this file. Never commit it.

### Add a topic

Each topic is a file in [`src/topics/`](src/topics) with a description, search terms and a start date. Copy the existing one, change it, and add it to the list in [`index.ts`](src/topics/index.ts). You can then choose it when you start a run.

## Development

| Command | Purpose |
|---|---|
| `npm run dev` | Start the app and Studio |
| `npm test` | Run the tests |
| `npm run typecheck` | Check the types |

## Learn more

- [Project plan](docs/plan.md): vision, scope, milestones and decision log
- [CLAUDE.md](CLAUDE.md) and [AGENTS.md](AGENTS.md): instructions for AI coding agents

## License

[MIT](LICENSE)
