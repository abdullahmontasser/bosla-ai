# Workbench verification

You can use the installed Google Chrome browser with Playwright Core. If Chrome is in a custom location, set `CHROME_BIN` to the executable path. The runner uses isolated browser contexts and synthetic agent data.

Start a local server in one terminal.

```bash
npm run dev -- --hostname 127.0.0.1 --port 3178
```

Run the checks in another terminal from the repository root.

```bash
npm run typecheck
npm run test
bash scripts/visual-qa.sh http://127.0.0.1:3178
```

## What to inspect

The runner writes images to `scratch/qa/`. Each of the twelve combinations of language, theme and viewport produces a full page image and two drawer images. Six more images cover the landing page in light mode.

| Viewport   | Expected behavior                                                                        |
| ---------- | ---------------------------------------------------------------------------------------- |
| 1440 × 900 | The workbench shows its sidebar. The copilot opens beside the content.                   |
| 768 × 1024 | Sidebar controls remain reachable. The copilot opens over a backdrop.                    |
| 375 × 812  | Controls wrap within the viewport. Approval actions and error recovery remain reachable. |

Check both writing directions. The drawer should open at the end of the line. Token names and values should remain legible as code. The active theme should change the surfaces, borders and text. You can compare the approval and failed tool screenshots to the live examples, then retry the failed tool and reset the sample.

A successful capture verifies that each expected state appeared. Inspect the images for clipped labels, unexpected wrapping and poor contrast before accepting visual changes.
