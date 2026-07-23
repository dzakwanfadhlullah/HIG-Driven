# iOS, iPadOS, and macOS adaptation

Use this reference when designing for touch-first or desktop Apple platforms. Consult current SDK documentation for implementation APIs.

## iOS

Prioritize direct touch, focused flows, safe areas, Dynamic Type, reachable controls, expected back navigation, and interruption recovery. Use tab bars for stable top-level destinations, not commands. Keep depth and modal interruption proportional to the task.

## iPadOS

Treat the window as resizable and support touch, keyboard, pointer, multitasking, and multiple navigation presentations. Preserve context when columns appear or collapse. Keep a useful wide layout until the available width truly requires a change.

## macOS

Support windows, menu commands, keyboard shortcuts, pointer precision, selection, sidebars, toolbars, and denser information when the task benefits. Do not stretch a phone layout into a Mac window. Make window scope, focus, selection, and command availability clear.

## Cross-device contract

For each feature decide what is shared (task/data), adapted (presentation/navigation), replaced (native input or command), or omitted (not meaningful on the platform). Document intentional differences and test window size, text scale, focus, and input switching.

## Source map

- [Designing for iOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-ios)
- [Designing for iPadOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-ipados)
- [Designing for macOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-macos)
- [Keyboards](https://developer.apple.com/design/human-interface-guidelines/keyboards)
- [Pointing devices](https://developer.apple.com/design/human-interface-guidelines/pointing-devices)
- [Windows](https://developer.apple.com/design/human-interface-guidelines/windows)
