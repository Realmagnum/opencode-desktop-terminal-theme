# Repository Guide & OpenCode Version Matrix (for AI Agents & Contributors)

This repository provides the **OpenCode Terminal (TUI)** color theme across multiple generations of OpenCode.
**Do not mix implementations across the Electron (`<= 2.5.x`) and Rune (`>= 2.6.0`) architecture boundary.**

## Boundary Version Matrix

| OpenCode Client & Version | Rendering Engine | Active Directory / File | Plugin / Theme Mechanism | Status |
|---|---|---|---|---|
| **OpenCode Desktop `>= 2.6.0`** (with `markdown-*` token support, see [anomalyco/opencode#73517](https://github.com/anomalyco/opencode/pull/73517)) | Rust / **Rune** (native GPU) | `themes/opencode-desktop-terminal.json` or `gui/` (`plugin.toml` + `init.js`) | Native `desktop-theme.json` (`~/.config/opencode/themes/`) or Psychoscript `ctx.AddTheme()` | **Primary — Full Markdown + UI parity** |
| **OpenCode Desktop `2.6.0` – `2.7.x` (stock, before #73517)** | Rust / **Rune** (native GPU) | `themes/opencode-desktop-terminal.json` or `gui/` (`plugin.toml` + `init.js`) | Native theme / `AddTheme()` | **Supported (partial)**: UI surfaces, sidebar contrast, links, code-path links, and fenced code `syntax-*` work; `markdown-*` prose tokens are ignored until #73517 is merged |
| **OpenCode CLI / TUI (all versions)** | Terminal TUI | `themes/opencode-tui.json` | TUI theme JSON (`~/.config/opencode/themes/`) | **Active — Full native support** |
| **OpenCode Desktop `<= 2.5.1`** | **Electron** (Chromium DOM) | `legacy/electron-plugin/` | Legacy `@opencode/plugin/gui` (`<Style>` CSS injection into `[data-component="markdown"]`) | **Legacy / Frozen** (does NOT work on `>= 2.6.0`) |
| **OpenCode Web `>= 2.6.0`** | **Rune WASM** (`<canvas>` + `themes.json`) | `web-extension/` (`v2.1.0`) | Chrome MV3 extension (`world: "MAIN"` `fetch("themes.json")` hook + `opencode-terminal` entry) | **Active** (full Markdown colors require [#73517](https://github.com/anomalyco/opencode/pull/73517) in web bundle) |
| **OpenCode Web `<= 2.5.1`** | Browser DOM | `web-extension/` (`v2.1.0`, dual-mode) | Same Chrome MV3 extension (falls back to `<style>` CSS injection on legacy DOM) | **Supported (legacy fallback)** |

## Rules for Agents Working in This Repo

1. **Root `package.json` targets OpenCode Desktop `>= 2.6.0` (Rune) only.**
   - `exports["./gui-experimental"]` MUST point to `./gui/plugin.toml` (zero-build Psychoscript plugin; no Vite/SolidJS build step).
   - Never re-introduce Electron DOM selectors, `MutationObserver`, or `@opencode/plugin/gui` `<Style>` into `gui/`.
2. **Keep the Rune theme definitions in sync:**
   - `themes/opencode-desktop-terminal.json` (standalone custom theme file for `~/.config/opencode/themes/`)
   - `gui/init.js` (`TERMINAL_THEME` passed to `ctx.AddTheme(...)`)
   - `web-extension/shared.js` (`generateRuneOverrides(s)` for `fetch-hook.js` on OpenCode Web `>= 2.6.0`)
   Whenever you change a color token in one, update the others identically.
3. **`markdown-*` token contract (Rune Desktop & Web):**
   - All 12 tokens are wired together in [anomalyco/opencode#73517](https://github.com/anomalyco/opencode/pull/73517) (backed by merged [anomalyco/rune#11366](https://github.com/anomalyco/rune/pull/11366)) via `v2Overrides`:
     `markdown-heading`, `markdown-strong`, `markdown-emph`, `markdown-list-item`, `markdown-list-enumeration`, `markdown-code`, `markdown-code-background`, `markdown-link`, `markdown-link-hover`, `markdown-quote`, `markdown-quote-rule`, `markdown-horizontal-rule`.
   - `text-text-code-path` and `text-text-code-accent` are also set in `v2Overrides` so clickable file-path code links and completed notice accents stay aligned with the terminal palette on stock builds too.
   - Use `#00000000` (not CSS `"transparent"`) for transparent inline code background so hex parsing succeeds in Rust (`parse_hex_rgba`).
4. **Do not modify `legacy/` unless explicitly asked to fix a `<= 2.5.1` bug.**
   - `legacy/electron-plugin/` is preserved strictly for Desktop users pinned to OpenCode `<= 2.5.1`.
