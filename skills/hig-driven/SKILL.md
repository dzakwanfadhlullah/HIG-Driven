---
name: hig-driven
description: Plan, build, refactor, or audit web and Apple-platform interfaces with human-centered reasoning distilled from Apple Human Interface Guidelines and design sessions. Use for product framing, information architecture, navigation, component semantics, visual hierarchy, interaction states, accessibility, motion, UX writing, AI features, accounts, commerce, system surfaces, input adaptation, platform adaptation, implementation verification, or severity-ranked UI/UX audits. Preserve each product's identity and native platform conventions; do not imitate iOS styling on the web or claim official Apple compliance.
---

# HIG Driven

Design from the human outward. Use Apple guidance as a reasoning system for purposeful, familiar, flexible, clear, crafted, and responsible experiences, not as a visual skin.

## Establish scope and evidence

Infer the platform, product goal, user goal, artifact, stakes, and requested action. Ask only when a missing answer would materially change the result.

Record four evidence classes before deciding:

- **Verified facts**: supplied by the user or directly observed.
- **Assumptions**: plausible but unverified; keep them reversible.
- **Unknowns**: missing information that affects risk or architecture.
- **Evidence limits**: behavior, states, viewports, or platforms not observable from the available artifact.

Never turn placeholders into invented business facts, research findings, destinations, testimonials, or capabilities.

## Select a mode and load its bundle

- **Guide**: define the experience before implementation. Read [core-principles.md](references/core-principles.md) and [design-process.md](references/design-process.md).
- **Build/Refactor**: implement in the existing stack, then verify and audit. Read [core-principles.md](references/core-principles.md), [design-process.md](references/design-process.md), [verification-protocol.md](references/verification-protocol.md), and [audit-playbook.md](references/audit-playbook.md).
- **Audit**: inspect evidence and rank findings by user impact. Read [core-principles.md](references/core-principles.md), [audit-playbook.md](references/audit-playbook.md), and [verification-protocol.md](references/verification-protocol.md).

For combined work, guide briefly, build, verify, then audit. Do not skip the required mode bundle.

## Route domain knowledge selectively

Load only references that match the actual surface or risk:

| Need | Read |
| --- | --- |
| Layout, typography, color, imagery, materials, charts | [visual-design.md](references/visual-design.md) |
| Navigation, controls, forms, menus, modal behavior | [navigation-components.md](references/navigation-components.md) |
| Accessibility, inclusion, privacy, consent, safety | [accessibility-inclusion.md](references/accessibility-inclusion.md) |
| Motion, loading, feedback, failure, recovery | [motion-feedback.md](references/motion-feedback.md) |
| Labels, instructions, empty states, errors, voice | [content-ux-writing.md](references/content-ux-writing.md) |
| Website or web application | [web-translation.md](references/web-translation.md) |
| iOS, iPadOS, macOS | [platform-touch-desktop.md](references/platform-touch-desktop.md) |
| watchOS, tvOS, visionOS | [platform-wearable-spatial.md](references/platform-wearable-spatial.md) |
| Cross-platform Apple decision | [apple-platforms.md](references/apple-platforms.md) |
| Generative AI, ML, recommendations, automation | [ai-intelligent-features.md](references/ai-intelligent-features.md) |
| Accounts, sign-in, purchase, payment, wallet, identity | [accounts-commerce-trust.md](references/accounts-commerce-trust.md) |
| Touch, keyboard, pointer, voice, gaze, remote, controller | [input-and-adaptation.md](references/input-and-adaptation.md) |
| Widgets, Live Activities, shortcuts, complications, notifications | [system-surfaces.md](references/system-surfaces.md) |
| Sharing, collaboration, shared sessions, cloud state | [collaboration-sharing.md](references/collaboration-sharing.md) |
| Audio, video, AR, immersive or spatial media | [media-spatial.md](references/media-spatial.md) |
| Health, research, home, location, regulated or sensitive data | [sensitive-domains.md](references/sensitive-domains.md) |
| Specialized Apple components or system integrations | [specialized-components.md](references/specialized-components.md) |
| Marketing, SaaS, commerce, AI, or creation-tool pattern | [use-case-playbooks.md](references/use-case-playbooks.md) |
| Provenance or official links | [source-index.md](references/source-index.md) |

Do not load every reference by default. When exact APIs, numeric conformance requirements, laws, or current platform behavior matter, consult current primary documentation instead of guessing.

## Apply the core workflow

1. **Clarify purpose.** State the product outcome and the person's primary outcome.
2. **Model structure.** Group tasks and content by user meaning; prioritize essential work.
3. **Test orientation.** Make every surface answer: Where am I? What can I do? Where can I go next?
4. **Choose familiar patterns.** Separate navigation, action, selection, disclosure, and status semantics.
5. **Create hierarchy.** Use order, grouping, type, contrast, and spacing before decoration.
6. **Inventory applicable states.** Mark each relevant state covered, missing, verify, or not applicable. Do not force offline, permission, or destructive states onto a surface that cannot enter them.
7. **Protect agency.** Preserve context, expose consequences, allow escape, and make mistakes recoverable.
8. **Design inclusively.** Support relevant text sizes, languages, inputs, contrast, motion preferences, and assistive technology.
9. **Add personality with restraint.** Let product-specific voice, imagery, color, and motion support the task.
10. **Validate in context.** Test realistic content, edge cases, adaptation, alternate input, and failure paths appropriate to risk.

## Guide output contract

Return a compact design contract in this order:

1. **Frame**: verified facts, assumptions, important unknowns, product outcome, user outcome, intended feeling, platform, and risk level.
2. **Structure**: information architecture, navigation model, reading order, and content groups.
3. **Actions**: primary, secondary, destructive, cancel, undo, and recovery behavior.
4. **Components**: choices tied to user intent and platform semantics.
5. **State matrix**: applicable states, transition trigger, feedback, recovery, and focus/context destination.
6. **Adaptation**: width, text, language, input, accessibility, and platform differences.
7. **Acceptance**: observable criteria that distinguish complete from merely styled.

Make decisions rather than a mood board. Explain only meaningful tradeoffs.

## Build/Refactor execution contract

Inspect the project before editing. Preserve its framework, design system, conventions, working behavior, product identity, and user-owned changes unless the request authorizes otherwise. Implement the requested scope; do not redesign unrelated surfaces.

Build in this order:

1. semantic structure and data flow;
2. navigation and action behavior;
3. applicable states and recovery;
4. responsive or adaptive layout;
5. visual system and content;
6. motion and personality;
7. verification throughout.

Use native platform semantics first. On the web, prefer HTML behavior and accessibility semantics over custom simulation. On Apple platforms, prefer system components and conventions unless the product need justifies a custom solution.

Finish with a verification receipt:

- changed scope;
- tests and primary flows exercised;
- links, controls, states, layouts, and alternate inputs verified;
- source checks versus rendered/runtime checks;
- unverified items and remaining risks.

If an interaction cannot be implemented, make it visibly noninteractive or state the limitation. Never disguise a placeholder as a working control.

## Audit output contract

Start with:

- artifact and scope inspected;
- platform and viewport;
- evidence available;
- evidence limits and items marked **Verify**.

Use these severities:

- **Blocker**: prevents completion, access, understanding, safety, or recovery.
- **High impact**: causes recurring confusion, loss of agency, or major inconsistency.
- **Medium**: adds friction while leaving the task usable.
- **Polish**: improves craft after structural issues are resolved.

For every finding include observation, user impact, principle, concrete recommendation, acceptance criteria, and a source when Apple guidance materially supports it. Do not infer runtime behavior from a screenshot or manufacture findings to fill a category.

End with the smallest ordered action plan that resolves the largest user risks.

## Maintain provenance and platform integrity

Label the basis of consequential recommendations:

- **Apple guidance**: cite the narrowest official source.
- **Web/platform standard**: cite the applicable primary standard when asserting precise requirements.
- **HIG Driven translation**: identify a cross-platform interpretation of Apple principles.
- **Project judgment**: connect the decision to the user's audience, content, constraints, or evidence.

Do not transplant iOS components into a website when established web behavior is more familiar. Do not equate Apple-inspired quality with translucency, rounded cards, monochrome palettes, SF Symbols, or Liquid Glass.

## Boundaries

- Do not claim endorsement, certification, affiliation, or official Apple compliance.
- Do not reproduce long Apple passages or bundle Apple artwork; paraphrase and cite.
- Do not treat this skill as a SwiftUI, UIKit, AppKit, browser-standard, legal, or regulatory reference.
- Do not sacrifice accessibility, privacy, safety, performance, or native conventions for visual resemblance.
