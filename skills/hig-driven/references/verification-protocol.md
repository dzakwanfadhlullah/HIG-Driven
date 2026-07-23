# Verification protocol

Use this reference for every Build/Refactor and Audit. Match claims to the evidence actually inspected.

## Evidence ladder

Treat evidence as cumulative, not interchangeable:

1. **Source**: structure, routes, handlers, states, semantics, and tests present in code.
2. **Static render**: layout, visible hierarchy, wrapping, clipping, and appearance at a captured state.
3. **DOM/accessibility tree**: computed roles, names, relationships, focusability, and hidden content.
4. **Runtime interaction**: navigation, input, state transitions, focus movement, recovery, and persistence.
5. **Real environment**: network failure, permissions, assistive technology, device input, performance, and platform integration.

Never report a higher evidence level than was exercised. Label an important unobserved condition **Verify**.

## Preflight

- Define the primary user flow and the success signal.
- Identify available artifacts, routes, viewports, platforms, and test commands.
- Preserve unrelated user changes and existing design-system conventions.
- Inventory interactive elements and applicable states before testing.
- Classify risk: routine, consequential, destructive, sensitive, or safety-critical.

Increase verification depth with risk. A destructive, financial, identity, health, permission, or AI-mediated action needs stronger recovery and failure testing than a static marketing section.

## Interaction checks

For every visible interactive element verify:

- it has the correct semantic role;
- its label describes the destination or action;
- its enabled appearance corresponds to real behavior;
- links resolve to a route, resource, or existing fragment;
- buttons invoke defined behavior and declare the correct form behavior;
- keyboard, focus, touch, pointer, or platform input works as relevant;
- loading and repeated activation cannot create accidental duplicate work;
- success, failure, cancel, escape, and recovery preserve useful context.

Reject placeholder `href="#"`, missing fragment targets, empty destinations, undefined handlers, visually enabled inert controls, and irreversible actions without proportional protection.

## State applicability matrix

Inventory these candidates, then mark each **Covered**, **Missing**, **Verify**, or **Not applicable**:

- initial/default and populated;
- hover, focus, pressed, selected, and disabled;
- loading, delayed, partial, and stale;
- empty and no results;
- validation, connectivity, authentication, permission, and system failure;
- success and durable confirmation;
- offline or interrupted work;
- destructive confirmation, cancellation, undo, restoration, or retry;
- session expiration and conflict when relevant.

Do not force every candidate into every product. Explain why high-risk states are not applicable.

## Adaptation checks

- Exercise the smallest and largest relevant layouts.
- Test realistic long content, translated expansion, large text, zoom, and missing media.
- Check reading order, focus order, target access, and content equivalence.
- Respect reduced motion, contrast preferences, light/dark appearance, and safe areas where relevant.
- Verify platform-specific inputs and windowing instead of assuming a responsive screenshot proves adaptation.

## Verification receipt

Report:

```md
Verification
- Evidence: source | render | DOM/a11y tree | runtime | real environment
- Exercised: [flows, states, viewports, inputs]
- Passed: [observable checks]
- Failed: [issues with reproduction]
- Verify: [important unobserved conditions]
- Remaining risk: [short risk statement]
```

Do not say “fully accessible,” “fully tested,” or “HIG compliant.” State the checks that passed.

## Source map

- Feedback and recovery: [Feedback](https://developer.apple.com/design/human-interface-guidelines/feedback), [Loading](https://developer.apple.com/design/human-interface-guidelines/loading)
- Adaptation and access: [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility), [Layout](https://developer.apple.com/design/human-interface-guidelines/layout)
- Agency and reversibility: [Design principles](https://developer.apple.com/design/human-interface-guidelines/design-principles), [Undo and redo](https://developer.apple.com/design/human-interface-guidelines/undo-and-redo)
