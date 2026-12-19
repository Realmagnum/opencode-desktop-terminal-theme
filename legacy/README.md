# Legacy Archive (`OpenCode <= 2.5.1`)

This folder preserves the original DOM/CSS-based implementations that were built for **OpenCode `<= 2.5.1`**:

- [`electron-plugin/`](./electron-plugin/) — Legacy OpenCode Desktop (Electron) GUI plugin (`@opencode/plugin/gui` + `<Style>` CSS injection, SolidJS settings page).

*(Note: the Chrome extension for OpenCode Web was upgraded to `v2.0.0` with Rune `themes.json` interception and moved back to [`../web-extension/`](../web-extension/).)*

Starting with **OpenCode `2.6.0`**, both OpenCode Desktop and OpenCode Web migrated from Electron/DOM to the native **Rust / Rune** renderer. CSS injection can no longer style the conversation timeline.

For **OpenCode `>= 2.6.0`**, use the native Rune theme (`themes/opencode-desktop-terminal.json`) or the Psychoscript plugin (`gui/`) in the repository root. See [`../AGENTS.md`](../AGENTS.md) for the full version compatibility matrix.
