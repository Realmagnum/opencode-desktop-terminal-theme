# OpenCode Web Terminal Theme (Chrome extension)

**Authentic OpenCode TUI console markdown colors for the OpenCode web UI — applied to all session text.**  
Companion to [opencode-desktop-terminal-theme](https://github.com/Realmagnum/opencode-desktop-terminal-theme), which does the same for OpenCode Desktop.

While the OpenCode TUI renders rich, readable, distinct colors for every markdown element, the web UI uses flatter default colors. This Chrome extension (Manifest V3, no build step) ports the desktop plugin's palette to the **web version** and extends it to **all session text**: user messages, assistant plain-text parts, reasoning, and bash output — not just assistant markdown.

## Install

1. Open `chrome://extensions`
2. Enable **Developer mode** (top right)
3. Click **Load unpacked** and select this directory (`web-extension/` inside the
   [opencode-desktop-terminal-theme](https://github.com/Realmagnum/opencode-desktop-terminal-theme) repository)

The extension activates automatically on `http://localhost/*` and `http://127.0.0.1/*`. For a remote or tunneled server, open the OpenCode web UI, click the extension icon, and press **Enable on this site** — the extension then asks for one origin permission and registers itself there. The content script self-checks for OpenCode app markers before doing anything, so extra origins are safe.

## Settings

Click the toolbar icon. Everything mirrors the desktop plugin's settings page:

| Setting | Meaning |
| --- | --- |
| **Enabled** | Master switch |
| **Application Scope** | *Override specific theme only* — the palette applies when the app theme matches the target; *Apply to all themes* — always |
| **Target Theme** | Which of the web app's 47 themes to override (default: `solarized`) |
| **Terminal Token Palette** | Headings, Bold, Inline code, List numbers, List bullets, Inactive text |

Settings live in `chrome.storage.sync`, apply live without a page reload, and follow your Chrome profile. Light mode keeps each chosen hue, darkened 62 % for readability; dark mode uses the exact console colors.

## What it styles

- Assistant **markdown**: headings, bold, italic, inline code, numbered/bulleted list markers, links, blockquotes, horizontal rules
- **User messages** — crisp console foreground
- **Assistant plain-text parts** (text outside markdown)
- **Reasoning** — dimmed like inactive terminal text
- **Bash / shell output**
- App chrome as in the desktop plugin: faint text, muted icons, composer inputs

Specific-theme mode scopes every rule under `<html data-theme="…">`, which the web app sets from `Settings → Appearance → Theme`.

## Files

```
manifest.json    MV3 manifest (localhost matches, optional host permissions)
shared.js        Settings model, theme list, CSS generator — single source of truth
content.js       OpenCode detection + style injection + live settings sync
popup.html/css/js  Settings UI (EN/RU), "Enable on this site" flow
tools/make_icons.py  Regenerates icons/ (pure stdlib)
```

## Development

No bundler or package manager is required. Edit and reload the extension in `chrome://extensions`. Regenerate icons with:

```bash
python3 tools/make_icons.py
```

## License

MIT © Realmagnum
