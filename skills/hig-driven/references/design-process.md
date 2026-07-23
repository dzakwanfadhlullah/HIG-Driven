# Design process

Use this process for Guide and Build/Refactor modes.

## 1. Frame the experience

Write a short brief:

- person and context;
- primary job and success condition;
- product purpose;
- constraints, stakes, and risks;
- intended feeling;
- target platform and input methods.

Separate verified facts, assumptions, important unknowns, and evidence limits. Do not invent research findings. Name the risk level so state coverage and verification depth are proportional to consequence.

## 2. Build the information architecture

Inventory features, content, workflows, and nice-to-haves. Group them by the person's mental model. Rank them as essential, supporting, or occasional.

Give each destination a distinct purpose. Avoid multiple destinations that differ only by implementation or ownership. Keep actions inside the context where people need them instead of disguising actions as navigation.

## 3. Define the design contract

Specify before styling:

| Concern | Decision |
| --- | --- |
| Primary outcome | One observable result |
| Primary action | One dominant action per focused task area |
| Secondary actions | Lower prominence or contextual placement |
| Destructive action | Separated, explicit, recoverable when possible |
| Navigation | Destinations and back/escape behavior |
| Hierarchy | Reading order and visual anchor |
| Content model | Grouping, sorting, filtering, disclosure |
| States | Default through failure and recovery |
| Adaptation | Width, text, language, input, platform |
| Accessibility | Semantics, focus, labels, contrast, motion |

## 4. Model states and transitions

Cover at least:

- first use and populated use;
- loading, delayed, empty, partial, and offline;
- validation and system failure;
- success and confirmation;
- permission denied or unavailable capability;
- destructive confirmation and recovery;
- session expiration or interrupted work when relevant.

For each transition define trigger, visible response, resulting state, recovery, and focus/context destination. Mark each candidate state Covered, Missing, Verify, or Not applicable; explain why a high-risk state is not applicable.

## 5. Prototype hierarchy before decoration

Test the flow with plain structure and realistic content. Confirm orientation, action priority, grouping, scan order, and adaptation before adding expressive visuals.

Use the squint test as a heuristic: the visual anchor and major groups should remain apparent when detail is blurred. Then verify with actual semantics and interaction; the squint test is not an accessibility test.

## 6. Implement in layers

1. semantic structure and data flow;
2. navigation and action behavior;
3. state handling and recovery;
4. responsive/adaptive layout;
5. typography, color, imagery, and material;
6. motion and personality;
7. accessibility and edge-case verification throughout, not only at the end.

## 7. Validate with evidence

Use realistic long text, localization expansion, large text, narrow and wide layouts, keyboard or alternate input, reduced motion, slow network, missing data, and errors.

Run [audit-playbook.md](audit-playbook.md) after a build or substantial refactor.

## Sources

- [Design foundations from idea to interface — WWDC25](https://developer.apple.com/videos/play/wwdc2025/359/)
- [Getting started — Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/getting-started)
- [Layout — Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/layout)
