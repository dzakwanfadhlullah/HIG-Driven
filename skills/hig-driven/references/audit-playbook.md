# Audit playbook

Audit user outcomes and behavior before aesthetics.

## Evidence pass

Identify the artifact inspected, viewport/platform, available states, evidence level, and anything not observable. Do not report a missing behavior as a fact when the evidence cannot show it; label it **Verify**.

Begin the report with:

```md
Scope: [surface, flow, or files]
Evidence: [source | render | DOM/a11y tree | runtime | real environment]
Available states: [list]
Evidence limits: [unobserved behavior or environment]
```

## Audit order

1. task completion and orientation;
2. safety, accessibility, and recovery;
3. information architecture and navigation;
4. action hierarchy and component semantics;
5. content, labels, and state communication;
6. responsive/adaptive behavior and alternate input;
7. visual hierarchy and consistency;
8. motion, personality, and polish.

## Severity rubric

### Blocker

Use when a person cannot complete, perceive, understand, safely control, or recover from the core task. Examples: keyboard trap, inaccessible primary control, lost form data, no escape from a modal, destructive action without adequate protection.

### High impact

Use for repeated or substantial confusion and loss of confidence. Examples: actions presented as navigation, competing primary actions, hidden critical state, broken hierarchy, unexplained permission, inconsistent control meaning.

### Medium

Use for friction that does not prevent completion. Examples: weak grouping, verbose labels, inconvenient focus return, incomplete empty state, excessive steps.

### Polish

Use after structural issues. Examples: minor spacing rhythm, animation refinement, icon alignment, tonal consistency.

## Finding contract

Write each finding as:

```md
### [Severity] Short finding

Observation: What the evidence shows.
Impact: What this makes harder, riskier, or less clear.
Principles: Purpose, Agency, Familiarity, or another relevant lens.
Recommendation: A concrete change appropriate to the platform.
Acceptance: A testable condition that proves the issue is resolved.
Source: Official link when Apple guidance materially supports the finding.
```

Combine findings with one root cause. Do not list the same hierarchy issue separately for every affected element.

## Audit checklist

### Purpose and orientation

- Can a person identify the surface, primary content, available action, and next step?
- Does each destination have a distinct purpose?
- Does the main action serve the primary user job?

### Agency and responsibility

- Can people cancel, go back, undo, or recover?
- Are destructive effects and data use clear before commitment?
- Are permissions requested in context without coercion?

### Components and states

- Do links navigate and buttons act?
- Do all links resolve to real routes or targets, with no placeholder `#` destinations?
- Are visually enabled controls backed by real behavior rather than undefined or inert handlers?
- Are primary, secondary, and destructive actions differentiated?
- Are loading, empty, success, error, disabled, and offline states covered?

### Accessibility and adaptation

- Are semantics, names, focus, order, contrast, targets, and alternatives sound?
- Does content survive enlargement, translation, narrow/wide layouts, and reduced motion?
- Can the primary task use relevant alternate inputs?

### Craft

- Are spacing, type, color roles, icons, labels, and motion consistent?
- Does personality support the intended feeling and task?
- Are reliability and performance good enough to inspire confidence?

## Output order

Lead with a one-paragraph verdict. Then list Blockers and High-impact findings, followed by Medium and Polish. End with a short prioritized action plan and verification checklist.

If no material issue exists, say so and identify what was verified. Do not manufacture findings to fill categories. End with the smallest ordered action plan and a verification receipt.
