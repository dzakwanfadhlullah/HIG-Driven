# Sensitive domains and system integrations

Use this reference for health, medical research, home control, location, identity, safety, or other data where a design decision can affect someone beyond the immediate interaction.

## Trust before convenience

- Explain purpose, source, audience, retention, and consequence before collecting or sharing sensitive information.
- Request the minimum capability and data needed for the current task.
- Separate educational, observational, diagnostic, and consequential claims.
- Never imply professional certainty, emergency response, privacy, or safety guarantees the product cannot provide.
- Make consent voluntary, specific, revocable, and understandable; do not punish refusal with hidden loss of unrelated functionality.

## Health and research

- Distinguish self-entered, device-measured, inferred, clinician-provided, and research data.
- Show units, time range, quality, missingness, and meaningful uncertainty.
- Let participants review consent, withdraw, manage their data, and understand study activities.
- Make active tasks clear, bounded, and safe; account for fatigue, ability, environment, and interruption.
- Avoid ranking or comparing people in ways that imply diagnosis or moral judgment.

## Home, location, and connected systems

- Show which person, device, room, location, or household is affected before acting.
- Make physical consequences, delay, automation schedule, and current state visible.
- Provide local/manual fallback, stop, undo, and recovery for actions that affect safety, access, heat, motion, or privacy.
- Handle stale state, offline control, conflicting controllers, and partial completion honestly.

## Specialized system capabilities

Treat NFC, Maps, CarPlay, Shazam, Game Center, and similar integrations as context-bound capabilities, not branding opportunities. State hardware, region, account, connectivity, and permission prerequisites. Do not invent SDK behavior; consult current developer documentation for implementation.

## Source map

- Health data and permission: [HealthKit](https://developer.apple.com/design/human-interface-guidelines/healthkit)
- Study participation: [ResearchKit](https://developer.apple.com/design/human-interface-guidelines/researchkit), [CareKit](https://developer.apple.com/design/human-interface-guidelines/carekit)
- Home and physical context: [HomeKit](https://developer.apple.com/design/human-interface-guidelines/homekit), [Nearby interactions](https://developer.apple.com/design/human-interface-guidelines/nearby-interactions)
- Location and vehicle context: [Maps](https://developer.apple.com/design/human-interface-guidelines/maps), [CarPlay](https://developer.apple.com/design/human-interface-guidelines/carplay)
- Identity and secure transfer: [ID Verifier](https://developer.apple.com/design/human-interface-guidelines/id-verifier), [NFC](https://developer.apple.com/design/human-interface-guidelines/nfc)
