# Input and adaptation

Use this reference when an experience must support more than one input model: touch, keyboard, pointer, stylus, controller, remote, voice, gaze, gesture, crown, motion sensor, or assistive technology.

## Start from intent

Keep the same task and meaning across inputs, then adapt selection, focus, precision, feedback, and shortcuts. Do not make one input a thin compatibility layer over another.

For each primary action define:

| Concern | Decision |
| --- | --- |
| Discovery | How a person learns the action exists |
| Targeting | Direct touch, focus, pointer, gaze, voice, or spatial targeting |
| Activation | Tap, click, key, command, dwell, gesture, or control |
| Feedback | Hover, focus, highlight, sound, haptic, motion, or state change |
| Escape | Back, cancel, menu, key, gesture, or system action |
| Alternative | Equivalent path without precision, motion, voice, or sight |

## Touch and gesture

- Keep essential actions discoverable without relying on hidden gestures.
- Provide alternatives for multi-finger, precise, prolonged, or motion-heavy gestures.
- Prevent edge gestures from conflicting with navigation and system behavior.
- Give immediate visual feedback and preserve content during interruption.

## Keyboard and pointer

- Maintain logical focus order, persistent visible focus, expected activation keys, and escape behavior.
- Support shortcuts for frequent work without making them the only path.
- Use hover as enhancement, never as the sole source of essential content or control.
- Match pointer affordances to semantics and allow precision without shrinking access targets.

## Voice, gaze, remote, and controller

- Use concise, distinguishable labels that are easy to target and speak.
- Keep focus or gaze targets separated and make the current target unmistakable.
- Preserve predictable directional movement for remote and controller input.
- Avoid interactions that require sustained gaze or uncomfortable repetition.
- Provide confirmation before voice or gaze initiates a consequential action.

## Specialized controls

- Treat Apple Pencil, Digital Crown, Camera Control, sensors, or game controls as accelerators for a task that remains understandable.
- Use system conventions for rotation, pressure, hover, click, and continuous adjustment.
- Expose current value and limits during continuous input.
- Handle unavailable hardware, denied access, disconnection, and input switching.

## Source map

- Shared input principles: [Inputs](https://developer.apple.com/design/human-interface-guidelines/inputs), [Gestures](https://developer.apple.com/design/human-interface-guidelines/gestures)
- Keyboard and pointer: [Keyboards](https://developer.apple.com/design/human-interface-guidelines/keyboards), [Pointing devices](https://developer.apple.com/design/human-interface-guidelines/pointing-devices)
- Voice and access: [Siri](https://developer.apple.com/design/human-interface-guidelines/siri), [VoiceOver](https://developer.apple.com/design/human-interface-guidelines/voiceover)
- Focused devices: [Remotes](https://developer.apple.com/design/human-interface-guidelines/remotes), [Game controls](https://developer.apple.com/design/human-interface-guidelines/game-controls), [Eyes](https://developer.apple.com/design/human-interface-guidelines/eyes)
- Specialized input: [Apple Pencil and Scribble](https://developer.apple.com/design/human-interface-guidelines/apple-pencil-and-scribble), [Digital Crown](https://developer.apple.com/design/human-interface-guidelines/digital-crown), [Camera Control](https://developer.apple.com/design/human-interface-guidelines/camera-control)
