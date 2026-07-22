# HIG Driven

**Human-driven interfaces, inspired by Apple.**

HIG Driven is an unofficial Codex skill for planning, building, refactoring, and auditing web or app interfaces with principles distilled from Apple's public Human Interface Guidelines and design sessions.

It is a design reasoning system—not an iOS skin, a Liquid Glass generator, an Apple API reference, or a claim of Apple certification.

## Install

```bash
npm install hig-driven
npx hig-driven install
```

For local development from this repository:

```bash
npm install
node bin/hig-driven.mjs install
```

Then invoke the skill as `$hig-driven` in Codex.

## Modes

- **Guide** — define purpose, information architecture, navigation, hierarchy, states, accessibility, and acceptance criteria.
- **Build/Refactor** — implement within the existing stack and run an audit quality gate.
- **Audit** — rank evidence-backed findings as Blocker, High impact, Medium, or Polish.

## Maintainer workflow

```bash
npm run sync
npm run curate
npm test
npm pack --dry-run
```

The research corpus is intentionally excluded from the npm package. The published skill contains concise, paraphrased references with links to official sources.

## Disclaimer

HIG Driven is not affiliated with, endorsed by, or sponsored by Apple Inc. Apple, Apple platform names, and related marks belong to their respective owner.
