# Web translation

This file is a **HIG Driven interpretation**, not official Apple web guidance. Apply the underlying principles while preserving web conventions.

When making precise claims about HTML, ARIA, CSS, WCAG, browser history, or legal conformance, consult and cite the applicable current primary web standard. Label that basis **Web/platform standard**; Apple guidance alone is not authority for browser conformance.

## Translation map

| Principle | Web implementation |
| --- | --- |
| Purpose | Clear page job, useful primary content, one dominant task per focused region |
| Agency | Back/forward safety, cancel, undo, preserved drafts, non-coercive consent |
| Responsibility | Data minimization, transparent forms, safe defaults, accessible alternatives |
| Familiarity | Semantic HTML, standard controls, expected browser and URL behavior |
| Flexibility | Responsive reflow, zoom, localization, keyboard/touch/pointer support |
| Simplicity | Progressive disclosure, concise copy, fewer competing actions |
| Craft | Complete states, performance, resilient layout, precise interaction details |
| Delight | Product-specific character that never blocks content or interaction |

## Semantic foundation

- Use landmarks and a logical heading hierarchy.
- Use links for navigation and buttons for actions.
- Use native form controls and labels before custom widgets.
- Preserve URL addressability, browser history, opening links in new tabs, and standard shortcuts.
- Give every link a real destination. Reject `href="#"` and fragments without matching targets.
- Give every button working behavior. Reject undefined handlers and visually enabled inert controls.
- Add ARIA only to fill a semantic gap; do not replace correct HTML with ARIA.
- Keep DOM order aligned with reading and focus order.

## Responsive behavior

- Let layout respond to available space and content rather than device-name breakpoints alone.
- Reflow before hiding essential content.
- Keep navigation recognizable across sizes even when its presentation changes.
- Test narrow, wide, zoomed, large-text, and long-localized-content cases.
- Avoid horizontal scrolling for primary reading content.
- Size pointer targets generously without translating Apple points directly into CSS pixels.

## Interaction and focus

- Provide visible `:focus-visible` treatment.
- Support expected keyboard behavior and Escape for dismissible overlays.
- Return focus logically after dialogs, menus, and destructive actions.
- Do not make hover the only route to content or actions.
- Preserve entered data across validation and recoverable network failures.
- Announce meaningful async status with restrained live regions.

## Motion and appearance preferences

- Respect `prefers-reduced-motion` and provide an equivalent static transition.
- Use `prefers-color-scheme` only with a tested light/dark token system.
- Consider `prefers-contrast` where supported; never depend solely on it.
- Keep backdrop filters and translucent surfaces optional, readable, and performant.

## Web implementation checks

Verify:

- valid landmark, heading, label, name, role, and state structure;
- keyboard completion of the primary task;
- focus visibility and restoration;
- zoom and reflow without loss at applicable targets;
- contrast and non-color state cues;
- reduced-motion behavior;
- deep links, refresh, history, and error routes;
- every link target and interactive control at source and runtime;
- loading, empty, partial, offline, success, and failure states;
- performance impact of fonts, imagery, animation, blur, and client JavaScript.

Distinguish source, rendered, DOM/accessibility-tree, and runtime verification. Report unobserved browser, assistive-technology, and network behavior as **Verify**.

## Avoid false Apple-ness

Do not default to oversized rounded rectangles, floating glass navigation, grayscale palettes, centered marketing copy, or Apple product-page animation. Choose these only when they serve this product, audience, content, and browser context.

Do not invent a new brand, content set, or product personality during a refactor unless the user asks for creative direction. Improve the existing product before making it resemble Apple.

## Related official sources

- [Design principles](https://developer.apple.com/design/human-interface-guidelines/design-principles)
- [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)
- [Layout](https://developer.apple.com/design/human-interface-guidelines/layout)
- [Motion](https://developer.apple.com/design/human-interface-guidelines/motion)
