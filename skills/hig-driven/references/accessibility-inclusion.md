# Accessibility, inclusion, and responsibility

Treat accessibility as an input to structure and component choice, not a final compliance pass.

## Inclusive foundation

- Support varied vision, hearing, mobility, speech, cognition, language, age, expertise, and situational constraints.
- Preserve the same task and information across assistive modes; do not create a lesser parallel experience.
- Use familiar language and avoid assumptions about identity, ability, household, culture, or intent.
- Support localization, right-to-left layout, long strings, and text enlargement.
- Offer more than one way to perceive critical information and perform essential actions.

## Interaction access

- Give interactive targets enough size and separation for the platform and context.
- Provide accessible names, roles, values, state, and relationships.
- Maintain logical reading and focus order.
- Keep focus visible and never trap it unintentionally.
- Support keyboard, touch, pointer, voice, switch, and platform assistive technology as relevant.
- Do not make time limits, precision gestures, drag, hover, or motion the only path.
- Announce consequential asynchronous changes without overwhelming people.

Apple commonly uses a 44×44 pt minimum hit region for touch-oriented controls, with larger targets in visionOS. Treat this as Apple-platform guidance, not a universal CSS pixel prescription.

## Perception

- Meet applicable contrast requirements and test actual rendered states.
- Do not encode meaning through color, position, sound, or animation alone.
- Provide text alternatives for meaningful images and captions/transcripts for meaningful media.
- Allow content to reflow under zoom and larger text.
- Respect reduced-motion and increased-contrast preferences.
- Avoid flashing, sustained oscillation, and unnecessary peripheral motion.

## Privacy and consent

- Request only the data or capability needed for a user-initiated feature.
- Ask at the moment the purpose is apparent rather than front-loading permissions.
- Explain what is requested, why, and how it benefits the task.
- Respect denial without manipulation; provide a usable alternative when possible.
- Avoid dark patterns, disguised consent, preselected agreement, or unequal visual weight intended to steer a choice.
- Protect sensitive data and preserve user control over deletion, export, and account changes when relevant.

## Safety and recovery

- Anticipate realistic misuse, model failure, destructive actions, and downstream harm.
- Add previews, confirmation, constraints, human review, or removal of a feature according to risk.
- Preserve work during errors and interruptions.
- Explain consequences before irreversible action.
- Prefer reversible paths and clear recovery.

## Audit questions

- Can the primary task be completed without sight, sound, color, fine pointer control, or motion?
- Does enlarged or translated text preserve content and actions?
- Is focus order equivalent to the visual and logical order?
- Does every permission follow an expressed user intent?
- Can a person refuse, cancel, undo, or recover without penalty?
- Could this feature affect someone beyond the current user?

## Sources

- [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)
- [Inclusion](https://developer.apple.com/design/human-interface-guidelines/inclusion)
- [VoiceOver](https://developer.apple.com/design/human-interface-guidelines/voiceover)
- [Privacy](https://developer.apple.com/design/human-interface-guidelines/privacy)
- [Right to left](https://developer.apple.com/design/human-interface-guidelines/right-to-left)
- [The practice of inclusive design — WWDC21](https://developer.apple.com/videos/play/wwdc2021/10275/)
