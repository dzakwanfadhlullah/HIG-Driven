# Visual design

Build visual character on top of structure. Do not use Apple-like styling as a substitute for hierarchy or platform fit.

## Hierarchy and layout

- Place the most important content early in the reading order.
- Group related content with proximity and consistent alignment before adding containers.
- Give essential content room; move secondary detail behind contextual or progressive disclosure.
- Distinguish controls from content through placement, semantics, and restrained treatment.
- Keep alignment and spacing systematic enough to support scanning.
- Preserve recognizable structure while adapting to width, orientation, text size, and localization.
- Test extremes instead of only a preferred viewport.

Avoid card-on-card nesting when spacing and headings communicate the relationship more clearly.

## Typography

- Use a small, named type hierarchy tied to roles rather than isolated pixel values.
- Preserve readable measure, line height, and contrast.
- Let text reflow; avoid truncating essential meaning.
- Support text enlargement without overlap, clipping, hidden actions, or loss of content.
- Use weight and size deliberately; do not make every heading compete.
- Keep labels concise but never cryptic.

On Apple platforms, prefer system text styles and Dynamic Type. On the web, translate the intent with relative units, fluid constraints, user zoom support, and resilient wrapping.

## Color

- Assign colors semantic roles such as text, surface, border, accent, success, warning, and destructive.
- Preserve meaning across light, dark, high-contrast, and tinted contexts.
- Use accent color to guide interaction, not decorate every element.
- Never rely on color alone to communicate state or meaning.
- Verify text and non-text contrast in the rendered context.
- Test imagery and overlays against unpredictable content.

## Materials and depth

Use blur, translucency, shadow, and glass only when they clarify layers, navigation, focus, or spatial relationships. Maintain legibility under varied backgrounds and accessibility settings.

For web work, prefer the platform's performance and readability needs over imitating Liquid Glass. Provide opaque fallbacks where transparency weakens contrast or browser support.

## Imagery and icons

- Use imagery to represent content, aid scanning, or express product character.
- Keep image style coherent without making distinct content indistinguishable.
- Give functional icons familiar meanings and text labels when recognition is uncertain.
- Keep decorative imagery out of the accessibility tree.
- Do not use Apple artwork or SF Symbols outside their applicable license and platform terms.

## Visual quality gate

Confirm that:

- one element anchors each focused surface;
- primary and secondary actions have different prominence;
- groups remain understandable without container decoration;
- text survives long content and enlargement;
- color roles work in alternate appearances;
- material effects preserve contrast and performance;
- visual personality supports the intended emotion and task.

For charts, gauges, ratings, and other data displays, state the question, unit, time range, data quality, uncertainty, and text alternative before choosing a visual form. Do not imply precision that the data cannot support.

## Sources

- [Layout](https://developer.apple.com/design/human-interface-guidelines/layout)
- [Typography](https://developer.apple.com/design/human-interface-guidelines/typography)
- [Color](https://developer.apple.com/design/human-interface-guidelines/color)
- [Materials](https://developer.apple.com/design/human-interface-guidelines/materials)
- [Images](https://developer.apple.com/design/human-interface-guidelines/images)
- [Icons](https://developer.apple.com/design/human-interface-guidelines/icons)
- [Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode)
- [Meet Liquid Glass — WWDC25](https://developer.apple.com/videos/play/wwdc2025/219/)
