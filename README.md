# Contrast Studio

A small, dependency-free WCAG text contrast checker. Pick foreground and background colors, preview real text, and see AA/AAA results immediately.

**[Open the app](https://contrast-studio-7oh.pages.dev/)** · No account, upload, analytics, or external runtime dependency.

## Run locally

Open `index.html` in a modern browser. The app uses local JavaScript and CSS files and does not need a build step or web server.

## What it checks

| Check | Minimum ratio |
| --- | ---: |
| WCAG AA, normal text | 4.5:1 |
| WCAG AA, large text | 3:1 |
| WCAG AAA, normal text | 7:1 |
| WCAG AAA, large text | 4.5:1 |

Large text means at least 18 pt regular or 14 pt bold under WCAG's definition. The pass/fail comparison uses the unrounded ratio; the displayed value is rounded for readability.

Supported input is `#RGB` and `#RRGGBB`. Alpha channels, named colors, gradients, and transparency are intentionally not accepted because the contrast calculation needs an opaque, resolved color pair.

## Development

Requires Node.js 18 or newer for the built-in test runner.

```sh
npm test
```

The calculation is isolated in `src/contrast.js` and has no runtime dependencies. The interface uses semantic labels, live status announcements, and keyboard-operable controls.

## Scope

This checks color-pair contrast only. It does not audit an entire page, image text, focus indicators, non-text contrast, font weight, or all WCAG success criteria. A passing pair does not make a whole page WCAG-conformant.

## Reference

- [W3C: WCAG 2.2, Contrast (Minimum), 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum)
- [W3C: WCAG 2.2, Contrast (Enhanced), 1.4.6](https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced)

## License

MIT. See [LICENSE](LICENSE).

When normal text fails AA, choose **Adjust text to AA** to keep the background and move the foreground toward white or black. The tool compares the two passing candidates by RGB distance. It checks full precision and rounds the displayed ratio down.
