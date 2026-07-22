# Navigation and components

Choose components by semantic job, not visual resemblance.

## Navigation model

- Use navigation for movement between destinations or levels.
- Use actions to change state, create content, or operate on the current context.
- Keep top-level destinations stable and few enough to form a clear map.
- Preserve back, escape, and current-location cues.
- Put screen-specific actions near the screen, content, or selection they affect.
- Keep frequent actions visible; place lower-frequency actions in a menu only when discoverability remains adequate.
- Keep search behavior predictable: clear scope, useful suggestions, explicit empty/no-result states, and preserved queries when helpful.

Do not place Create, Add, or another command in a tab bar merely because it is important. Tabs represent destinations.

## Component selection

| User intent | Prefer |
| --- | --- |
| Trigger immediate command | Button |
| Move to destination | Link/navigation item |
| Toggle persistent setting | Switch/toggle |
| Choose one of a few visible options | Radio group/segmented control when platform-appropriate |
| Choose from a longer set | Select, picker, pop-up, or list |
| Expose optional details | Disclosure control |
| Complete a contained temporary task | Dialog or sheet |
| Show urgent decision or critical interruption | Alert/dialog with restrained use |
| Operate on a selected object | Contextual toolbar/menu |
| Enter structured data | Persistently labeled form fields |

Use native controls unless a custom control provides necessary value and reproduces semantics, states, input support, and accessibility.

## Action hierarchy

- Keep one dominant action in a focused task region.
- Use explicit verb labels.
- Reduce prominence of alternatives without making them undiscoverable.
- Separate destructive actions spatially and visually.
- Confirm only when consequences are significant or hard to reverse.
- Prefer undo or restoration over repeated confirmation for recoverable actions.
- Display unavailable actions as disabled only when their presence teaches structure; otherwise hide irrelevant actions.
- Explain how to make a disabled action available when the reason is not obvious.

## Forms and data entry

- Keep a visible label for every field; do not rely on placeholder text as the label.
- Choose input types and autocomplete semantics that match the data.
- Validate at a useful time without interrupting every keystroke.
- Place errors near the field and explain how to fix them.
- Preserve entered data after validation or network failure.
- Group related fields and disclose optional complexity progressively.
- Support submission from expected keyboard actions where appropriate.
- Move focus to a useful summary or first invalid field without creating a trap.

## Menus, sheets, and disclosure

Use menus for compact collections of actions, not to hide the primary path. Keep labels predictable and group destructive actions separately.

Use modal presentation for a contained task, decision, or focused detail. Provide a clear completion and cancellation path. Do not stack modal layers or trap people in an unnecessary mode.

Use progressive disclosure to reduce initial complexity while signaling that more is available. Preserve context when expanding or navigating to detail.

## Sources

- [Navigation and search](https://developer.apple.com/design/human-interface-guidelines/navigation-and-search)
- [Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars)
- [Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars)
- [Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons)
- [Menus](https://developer.apple.com/design/human-interface-guidelines/menus)
- [Lists and tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables)
- [Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets)
- [Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields)
