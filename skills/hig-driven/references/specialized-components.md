# Specialized components and system patterns

Use this reference when a request names a less-common component or an Apple system pattern not covered by the general navigation and visual references.

## Select by task

- Use a disclosure, panel, sheet, or popover to reveal related detail while preserving context.
- Use a column, split view, or sidebar when simultaneous context improves navigation or comparison.
- Use a page control, tab view, or segmented control only when the choices represent parallel destinations or views with predictable scope.
- Use a picker, combo box, pop-up, path control, or pull-down when the choice set and current value remain understandable.
- Use a status bar, progress indicator, chart, gauge, or activity view only when its information changes a decision.
- Use a toolbar or context menu for actions on the current selection, not as a substitute for missing information architecture.

## Component contract

For every specialized pattern specify:

1. user intent and object/context;
2. current value, selection, or location;
3. discovery and activation input;
4. focus, selection, and dismissal behavior;
5. empty, unavailable, loading, and error states;
6. accessibility name, role, value, and relationship;
7. responsive or platform adaptation;
8. why a native or simpler pattern is insufficient.

## Avoid visual cargo cults

Do not choose a component because it resembles an Apple screenshot. A custom control must reproduce semantics, keyboard or alternate input, state communication, focus, localization, and recovery. Prefer a standard web control on the web when it provides the same task with less surprise.

## Data display

- Give charts, gauges, ratings, and activity views a clear question, unit, time range, and text alternative.
- Do not use color, motion, or position as the only encoding of a value.
- Show incomplete, stale, unavailable, or estimated data instead of implying precision.
- Let people inspect the underlying values when a visual summary could mislead.

## Source map

- Organization and presentation: [Column views](https://developer.apple.com/design/human-interface-guidelines/column-views), [Panels](https://developer.apple.com/design/human-interface-guidelines/panels), [Ornaments](https://developer.apple.com/design/human-interface-guidelines/ornaments)
- Selection and disclosure: [Disclosure controls](https://developer.apple.com/design/human-interface-guidelines/disclosure-controls), [Combo boxes](https://developer.apple.com/design/human-interface-guidelines/combo-boxes), [Pop-up buttons](https://developer.apple.com/design/human-interface-guidelines/pop-up-buttons), [Path controls](https://developer.apple.com/design/human-interface-guidelines/path-controls)
- Representation: [Charts](https://developer.apple.com/design/human-interface-guidelines/charts), [Gauges](https://developer.apple.com/design/human-interface-guidelines/gauges), [Activity views](https://developer.apple.com/design/human-interface-guidelines/activity-views)
- System behavior: [Modality](https://developer.apple.com/design/human-interface-guidelines/modality), [Undo and redo](https://developer.apple.com/design/human-interface-guidelines/undo-and-redo)
