# opencode-desktop-terminal-theme

> **Authentic OpenCode TUI console theme and Markdown colors for OpenCode Desktop (`>= 2.6.0` Rune), TUI, and legacy Electron (`<= 2.5.1`).**  
> 🌐 *[Документация на русском языке (Russian documentation)](./README_RU.md)* · 🤖 *[Version matrix for AI agents](./AGENTS.md)*

---

## ⚠️ OpenCode Version Compatibility

Starting with **OpenCode `2.6.0`**, OpenCode Desktop and OpenCode Web migrated from Electron/DOM to the native **Rust / Rune** renderer. Because the chat timeline is no longer rendered in HTML/CSS, the old Electron CSS-injection plugin (`<= 2.5.1`) no longer applies to `>= 2.6.0`.

Pick the artifact that matches your OpenCode version:

| Your OpenCode Version | What to Use | Path in This Repo | Notes |
|---|---|---|---|
| **Desktop `>= 2.6.0` (Rune)** | **Native Theme JSON** *(simplest)* or **Psychoscript Plugin** | [`themes/opencode-desktop-terminal.json`](./themes/opencode-desktop-terminal.json) or [`gui/`](./gui/) | UI surfaces, sidebar contrast, links, and fenced code `syntax-*` work on stock `2.6.0+`. Full Markdown prose colors (`markdown-*`) require [anomalyco/opencode#73517](https://github.com/anomalyco/opencode/pull/73517) (verified on custom Windows x64 build). |
| **CLI / TUI (all versions)** | **TUI Theme JSON** | [`themes/opencode-tui.json`](./themes/opencode-tui.json) | Full native TUI Markdown + syntax colors. |
| **Desktop `<= 2.5.1` (Electron)** | **Legacy Electron Plugin** | [`legacy/electron-plugin/`](./legacy/electron-plugin/) | Frozen archive for pre-Rune Electron builds. |
| **Web `>= 2.6.0` & `<= 2.5.1`** | **Chrome Extension (`v2.1.0`)** | [`web-extension/`](./web-extension/) | Dual-mode: intercepts `themes.json` on Rune Web `>= 2.6.0` (also registers `OpenCode Terminal (TUI)`), and falls back to CSS injection on legacy `<= 2.5.1`. |

*(Related upstream issues/PRs: [#61221](https://github.com/anomalyco/opencode/issues/61221), [#72255](https://github.com/anomalyco/opencode/issues/72255), [#74453](https://github.com/anomalyco/opencode/issues/74453), [#77382](https://github.com/anomalyco/opencode/issues/77382), merged `rune-kit` support [anomalyco/rune#11366](https://github.com/anomalyco/rune/pull/11366), and our Rune Desktop/Web PR [anomalyco/opencode#73517](https://github.com/anomalyco/opencode/pull/73517)).*

---

## 🚀 Installation for OpenCode Desktop `>= 2.6.0` (Rune)

### Option A: Standalone Native Theme JSON (Recommended, zero plugins)

OpenCode Desktop `2.6.0+` natively discovers and live-reloads custom themes from `~/.config/opencode/themes/` (or `$OPENCODE_CONFIG_DIR/themes/`):

1. Copy [`themes/opencode-desktop-terminal.json`](./themes/opencode-desktop-terminal.json) into your OpenCode themes folder:
   - **macOS / Linux:** `~/.config/opencode/themes/opencode-desktop-terminal.json`
   - **Windows:** `%USERPROFILE%\.config\opencode\themes\opencode-desktop-terminal.json`
2. Open **Settings → Appearance → Theme** and select **OpenCode Terminal (TUI)**.

### Option B: Psychoscript GUI Plugin (`gui/`)

This repository's root `package.json` (`v2.1.0`) exports `./gui-experimental` pointing directly to [`gui/plugin.toml`](./gui/plugin.toml) (zero-build Psychoscript plugin using `ctx.AddTheme()`):

1. Clone into `~/.config/opencode/plugins/opencode-desktop-terminal-theme` (or install with `opencode plugin add`).
2. Select **OpenCode Terminal (TUI)** in **Settings → Appearance → Theme**.

> **Note on Markdown prose colors in stock `2.6.0`–`2.7.x` (before #73517):**  
> Stock Rune Desktop ignores `markdown-*` tokens in `markdown_style()`, so headings, bold, italic, inline code, and list markers remain monochrome until [anomalyco/opencode#73517](https://github.com/anomalyco/opencode/pull/73517) is merged (or when running a build containing that patch). Once supported by the host, this theme automatically activates lavender headings, amber bold, golden italic, mint inline code without the grey pill, colored list markers (`•` / `1.`), golden blockquotes with cyan bar, and subtle horizontal rules.

---

## 🎨 Design Tokens Reference (Dark / Light)

| Element | Token (`v2Overrides` / `overrides`) | Dark HEX | Light HEX |
|---|---|---|---|
| **Headings (`h1`–`h6`)** | `markdown-heading` | `#9d7cd8` | `#614d86` |
| **Bold (`strong`)** | `markdown-strong` | `#f5a742` | `#986729` |
| **Italic (`emph`)** | `markdown-emph` | `#e5c07b` | `#7a5c12` |
| **Inline code text** | `markdown-code` / `text-text-code-accent` | `#7fd88f` | `#2d7a46` |
| **Inline code background** | `markdown-code-background` | `#00000000` (transparent) | `#00000000` (transparent) |
| **Links & file-path code links** | `markdown-link` / `text-text-accent` / `text-text-code-path` | `#56b6c2` | `#0b6e7f` |
| **Blockquote text / bar** | `markdown-quote` / `markdown-quote-rule` | `#e5c07b` / `#56b6c2` | `#7a5c12` / `#0b6e7f` |
| **Horizontal rule (`hr`)** | `markdown-horizontal-rule` | `#484848` | `#d4d4d4` |
| **Bullet list marker (`•`)** | `markdown-list-item` | `#fab283` | `#9b6e51` |
| **Numbered list marker (`1.`)** | `markdown-list-enumeration` | `#56b6c2` | `#0b6e7f` |
| **Inactive sidebar / icons** | `text-text-faint` / `icon-icon-muted` | `#8a8a8a` | `#555555` |
| **Prose / Composer text** | `text-text-base` / `text-stronger` | `#eeeeee` / `#ffffff` | `#242424` / `#111111` |
| **Fenced code syntax** | `syntax-*` | TUI palette | TUI light palette |

---

## 📂 Repository Layout

```text
opencode-desktop-terminal-theme/
├── AGENTS.md                           # Compatibility matrix & rules for AI agents
├── gui/                                # OpenCode Desktop >= 2.6.0 (Psychoscript plugin)
│   ├── plugin.toml                     # Manifest (contract = "1.15")
│   └── init.js                         # ctx.AddTheme() registration
├── themes/
│   ├── opencode-desktop-terminal.json  # Standalone native theme for Desktop >= 2.6.0
│   └── opencode-tui.json               # TUI theme for CLI/TUI (all versions)
├── web-extension/                      # Chrome MV3 extension for OpenCode Web >= 2.6.0 (Rune) & <= 2.5.1
├── legacy/                             # Archived solutions for OpenCode Desktop <= 2.5.1
│   └── electron-plugin/                # Legacy Electron CSS-injection plugin
├── package.json                        # v2.1.0 ("./gui-experimental": "./gui/plugin.toml")
├── README.md
├── README_RU.md
└── LICENSE
```

---

## 📜 License

[MIT](LICENSE) © 2026 Realmagnum
