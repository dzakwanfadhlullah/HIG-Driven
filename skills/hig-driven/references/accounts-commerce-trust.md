# Accounts, commerce, identity, and trust

Use this reference for account lifecycle, authentication, subscription, purchase, payment, wallet, identity verification, or money-adjacent flows. Treat current legal, store, payment-provider, and platform documentation as authoritative for requirements.

## Account lifecycle

- Delay sign-up until an account provides clear value; preserve useful exploration when possible.
- Explain why information is required and collect only what the task needs.
- Support familiar credential, passkey, password manager, and platform sign-in behavior when available.
- Preserve context through authentication and return people to the task they started.
- Make sign-out, account switching, recovery, export, and deletion discoverable relative to their importance.
- Explain deletion consequences, retained data, timing, and recovery window before commitment.

## Purchase and subscription

- Show the item or plan, price, billing period, renewal behavior, trial conditions, included value, and important limitations before confirmation.
- Keep alternatives comparable; do not use false urgency, hidden costs, preselected extras, or unequal cancellation friction.
- Separate browsing and configuration from the final commitment.
- Use the platform or payment provider's trusted confirmation surface where required.
- After purchase, show a durable receipt or status and the next useful action.
- Make restore, manage, cancel, refund/help, pending, failed, and duplicate-payment states understandable.

## Payment and identity

- Ask for payment or identity data only at the moment its purpose is clear.
- Avoid duplicating data the trusted system surface already provides.
- Keep merchant, amount, credential scope, and consequence visible before approval.
- Do not treat identity verification as identity entitlement; reveal only the attributes needed for the transaction.
- Provide a safe fallback when a payment method, credential, device capability, or region is unsupported.

## Risk-proportional protection

For consequential actions define:

1. what changes or transfers;
2. who is affected;
3. whether the action is reversible;
4. what confirmation is proportional;
5. how failure, dispute, cancellation, or recovery works;
6. where the person can review durable history.

Never mark a transaction successful before authoritative confirmation. Prevent repeat submission while preserving a clear retry path.

## Source map

- Account creation and deletion: [Managing accounts](https://developer.apple.com/design/human-interface-guidelines/managing-accounts)
- Platform authentication: [Sign in with Apple](https://developer.apple.com/design/human-interface-guidelines/sign-in-with-apple)
- Purchase disclosure and recovery: [In-app purchase](https://developer.apple.com/design/human-interface-guidelines/in-app-purchase)
- Payment confirmation: [Apple Pay](https://developer.apple.com/design/human-interface-guidelines/apple-pay), [Tap to Pay on iPhone](https://developer.apple.com/design/human-interface-guidelines/tap-to-pay-on-iphone)
- Credentials and identity surfaces: [Wallet](https://developer.apple.com/design/human-interface-guidelines/wallet), [ID Verifier](https://developer.apple.com/design/human-interface-guidelines/id-verifier)
- Data purpose and consent: [Privacy](https://developer.apple.com/design/human-interface-guidelines/privacy)
