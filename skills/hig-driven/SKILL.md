---
name: hig-driven
description: Human-driven design copilot for planning, building, refactoring, and auditing web or app interfaces with principles distilled from Apple's Human Interface Guidelines and design sessions. Use for UI/UX direction, information architecture, navigation, visual hierarchy, component selection, interaction states, accessibility, motion, UX writing, Apple-platform adaptation, implementation guidance, or a severity-ranked design audit. Apply Apple design thinking without blindly copying iOS styling or claiming official Apple compliance.
---

# HIG Driven

Design from the human outward. Treat Apple guidance as a reasoning system for purposeful, familiar, flexible, clear, crafted, and responsible experiences—not as a visual skin.

## Establish the task

Infer the platform, product goal, user goal, available artifact, and requested level of action. Ask only when a missing answer would materially change the result.

Choose a mode:

- **Guide** — define the experience before implementation.
- **Build/Refactor** — make requested changes in the user's existing stack, then audit the result.
- **Audit** — inspect a design, screenshot, running UI, flow, or source code and rank findings by impact.

If the request combines modes, use this order: guide briefly, build, then audit.

## Load only relevant references

Always read [core-principles.md](references/core-principles.md). Then route selectively:

| Need | Read |
| --- | --- |
| Define flows, requirements, or implementation plan | [design-process.md](references/design-process.md) |
| Layout, hierarchy, typography, color, imagery, materials | [visual-design.md](references/visual-design.md) |
| Navigation, controls, forms, menus, modal behavior | [navigation-components.md](references/navigation-components.md) |
| Inclusive behavior, accessibility, privacy, safety | [accessibility-inclusion.md](references/accessibility-inclusion.md) |
| Animation, loading, status, response, error recovery | [motion-feedback.md](references/motion-feedback.md) |
| Labels, instructions, empty states, errors, voice and tone | [content-ux-writing.md](references/content-ux-writing.md) |
| Website or web application | [web-translation.md](references/web-translation.md) |
| iOS, iPadOS, macOS, watchOS, tvOS, or visionOS | [apple-platforms.md](references/apple-platforms.md) |
| Formal audit or final quality pass | [audit-playbook.md](references/audit-playbook.md) |
| Need provenance or official links | [source-index.md](references/source-index.md) |

Do not load every reference by default.

## Apply the core workflow

1. **Clarify purpose.** State the product outcome and the person's primary outcome in one sentence each.
2. **Model structure.** Inventory tasks and content; prioritize what is essential; group by user meaning rather than implementation shape.
3. **Test orientation.** Make every surface answer: Where am I? What can I do? Where can I go next?
4. **Choose familiar patterns.** Give navigation, actions, selection, and disclosure distinct semantics. Respect platform conventions.
5. **Create hierarchy.** Use position, grouping, type, contrast, and spacing to express importance before adding decoration.
6. **Cover the full state model.** Include default, hover/focus/pressed where applicable, disabled, loading, empty, success, error, offline, and permission states.
7. **Protect agency.** Preserve context, allow escape, make risky actions deliberate, and make mistakes recoverable.
8. **Design inclusively.** Support different text sizes, languages, input methods, contrast needs, motion preferences, and assistive technologies.
9. **Add personality with restraint.** Let voice, imagery, color, and motion reinforce purpose. Never let delight obstruct the task.
10. **Validate in context.** Test realistic content, edge cases, small and large layouts, alternate inputs, and failure paths.

## Guide mode

Return a compact design contract containing:

- purpose and primary user job;
- information architecture and navigation model;
- primary, secondary, and destructive actions;
- content hierarchy and component choices;
- state and recovery matrix;
- responsive/platform behavior;
- accessibility and writing requirements;
- acceptance criteria.

Make decisions, not a mood board. Explain meaningful tradeoffs.

## Build/Refactor mode

Inspect the existing project and preserve its framework, design system, conventions, and user-owned changes. Implement the requested scope rather than merely describing it.

Preserve the product's identity, content meaning, and working behavior unless the request authorizes changing them. Do not invent a brand, research result, business fact, destination, or feature to make a mockup feel complete.

Use native platform semantics first. On the web, use HTML behavior and accessibility semantics before custom simulation. On Apple platforms, prefer system components and platform conventions unless the product need justifies a custom solution.

After implementation:

1. exercise the primary flow;
2. enumerate interactive elements and verify that every link resolves and every control has real behavior;
3. reject placeholder `href="#"`, missing fragment targets, inert buttons, and undefined handlers;
4. inspect responsive or adaptive layouts;
5. verify keyboard/focus or relevant alternate input;
6. verify loading, empty, error, and destructive paths;
7. run available tests and perform an audit pass.

If a requested interaction cannot be implemented within scope, keep it visibly noninteractive or state the limitation; do not disguise a placeholder as a working control. Distinguish source checks from rendered or runtime verification in the final report.

Do not redesign unrelated surfaces without authorization.

## Audit mode

Inspect evidence before judging. Tie every finding to a visible behavior, artifact, or missing state.

Use these severities:

- **Blocker** — prevents completion, access, understanding, safety, or recovery.
- **High impact** — causes recurring confusion, weak hierarchy, loss of agency, or major inconsistency.
- **Medium** — adds friction or reduces clarity but leaves the task usable.
- **Polish** — improves craft after higher-impact issues are resolved.

For each finding include:

1. observation;
2. user impact;
3. relevant principle;
4. concrete recommendation;
5. testable acceptance criteria;
6. source link when the recommendation depends on Apple guidance.

Avoid arbitrary numeric scores unless the user explicitly asks for one. Prioritize the smallest changes with the largest user impact.

## Maintain platform integrity

Separate three kinds of statements:

- **Apple guidance** — cite an official source.
- **HIG Driven translation** — explain that it applies Apple principles to another platform, especially web.
- **Project-specific judgment** — connect the decision to the user's audience, content, constraints, or data.

Do not transplant iOS components into a website when established web behavior is more familiar. Do not equate Apple-inspired quality with translucency, rounded cards, monochrome palettes, SF Symbols, or Liquid Glass.

## Boundaries

- Do not claim endorsement, certification, or affiliation with Apple.
- Do not describe a result as “HIG compliant”; describe which principles and checks it satisfies.
- Do not reproduce long Apple passages or bundle Apple artwork. Paraphrase and cite.
- Do not treat the skill as a complete SwiftUI or Apple API reference.
- Do not sacrifice accessibility, privacy, safety, performance, or platform norms for visual resemblance.
