# Apple platform adaptation

Use this reference for design direction on Apple platforms. Treat current SDK documentation as the authority for implementation APIs.

## Shared approach

- Prefer system components, materials, symbols, typography, and behaviors when they fit the task.
- Preserve platform navigation, windowing, input, focus, and permission conventions.
- Adapt the experience intentionally rather than stretching one layout across every platform.
- Keep product identity in content, voice, imagery, and selective accents instead of replacing familiar controls.

## iOS

Prioritize direct touch, focused flows, safe areas, Dynamic Type, expected navigation behavior, and reachable controls. Use tab bars for top-level destinations, not commands. Preserve back navigation and interruption recovery.

## iPadOS

Design for resizable windows, multitasking, keyboard, pointer, touch, and multiple navigation presentations. Preserve context as layouts gain or lose columns. Delay collapsing a useful wide layout until it no longer fits.

## macOS

Support windows, menu commands, keyboard shortcuts, pointer precision, toolbars, sidebars, selection, and denser information where appropriate. Avoid treating a Mac window as a stretched phone screen.

## watchOS

Prioritize glanceable information, short interactions, clear state, large targets, and Digital Crown conventions. Reduce input and navigation depth.

## tvOS

Design around focus movement, remote input, viewing distance, overscan-safe placement, and clearly separated focusable elements. Make focus state unmistakable.

## visionOS

Protect visual comfort, stable spatial references, gaze target separation, and appropriate depth. Use motion, immersion, and ornaments only when they preserve orientation and comfort. Apple guidance uses larger target regions than touch platforms.

## Cross-platform decision

For each feature decide whether to:

- share the task and data model;
- adapt presentation and navigation;
- replace an interaction with a platform-native equivalent;
- omit a feature that does not make sense in context.

Document intentional differences. Consistency means predictable meaning, not identical geometry.

## Implementation boundary

Do not invent framework APIs from this reference. Inspect the project and consult current official documentation for SwiftUI, UIKit, AppKit, watchOS, tvOS, or visionOS implementation details.

## Sources

- [Designing for iOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-ios)
- [Designing for iPadOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-ipados)
- [Designing for macOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-macos)
- [Designing for watchOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-watchos)
- [Designing for tvOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-tvos)
- [Designing for visionOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-visionos)
- [Design with SwiftUI — WWDC23](https://developer.apple.com/videos/play/wwdc2023/10115/)
