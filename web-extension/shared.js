// shared.js — single source of truth for the extension.
//
// Loaded as a plain <script> in the popup and as a content script on
// OpenCode web pages (before content.js). Defines globalThis.OCTT:
//   DEFAULTS   — the settings model, mirroring the desktop plugin
//   THEMES     — theme ids of the OpenCode web app (Settings → Appearance)
//   generateCss(s) — the theme stylesheet for the given settings
//
// Ported from opencode-desktop-terminal-theme (MIT, Realmagnum) and extended
// to cover ALL session text: user messages, plain text parts, reasoning and
// bash output, not just assistant markdown.

(function (global) {
  "use strict"

  const DEFAULTS = {
    enabled: true,
    mode: "specific", // "specific" | "all"
    targetTheme: "solarized",
    inactiveBrightness: "#8a8a8a",
    headingsColor: "#9d7cd8",
    boldColor: "#f5a742",
    inlineCodeColor: "#7fd88f",
    listNumbersColor: "#56b6c2",
    listBulletsColor: "#fab283",
  }

  // Theme ids of the OpenCode web app, in Settings → Appearance order.
  // Keep in sync with the app's bundled ./themes/*.json list (47 themes).
  const THEMES = [
    ["alabaster", "Alabaster"],
    ["amoled", "AMOLED"],
    ["aura", "Aura"],
    ["ayu", "Ayu"],
    ["carbonfox", "Carbonfox"],
    ["catppuccin", "Catppuccin"],
    ["catppuccin-frappe", "Catppuccin Frappe"],
    ["catppuccin-macchiato", "Catppuccin Macchiato"],
    ["cobalt2", "Cobalt2"],
    ["cursor", "Cursor"],
    ["cyberdream", "Cyberdream"],
    ["dracula", "Dracula"],
    ["dune", "Dune"],
    ["eink", "E Ink"],
    ["espresso", "Espresso"],
    ["everforest", "Everforest"],
    ["flexoki", "Flexoki"],
    ["github", "GitHub"],
    ["gruvbox", "Gruvbox"],
    ["kanagawa", "Kanagawa"],
    ["lucent-orng", "Lucent Orng"],
    ["material", "Material"],
    ["matrix", "Matrix"],
    ["mercury", "Mercury"],
    ["modus", "Modus"],
    ["monokai", "Monokai"],
    ["nightowl", "Night Owl"],
    ["nord", "Nord"],
    ["oc-2", "OpenCode (Default)"],
    ["one-dark", "One Dark"],
    ["onedarkpro", "One Dark Pro"],
    ["orng", "Orng"],
    ["osaka-jade", "Osaka Jade"],
    ["oxocarbon", "Oxocarbon"],
    ["palenight", "Palenight"],
    ["poimandres", "Poimandres"],
    ["rosepine", "Rose Pine"],
    ["sakura", "Sakura"],
    ["shadesofpurple", "Shades of Purple"],
    ["solarized", "Solarized"],
    ["synthwave84", "Synthwave '84"],
    ["tokyonight", "Tokyonight"],
    ["vercel", "Vercel"],
    ["vesper", "Vesper"],
    ["vscode", "VS Code"],
    ["witchhazel", "Witch Hazel"],
    ["zenburn", "Zenburn"],
  ]

  function sanitizeId(value) {
    // Goes into an attribute selector: keep it strictly [a-z0-9-].
    return String(value ?? "").replace(/[^a-z0-9-]/gi, "")
  }

  function generateCss(s) {
    const prefix = s.mode === "specific" ? `[data-theme="${sanitizeId(s.targetTheme)}"] ` : ""
    // Light mode keeps each chosen hue, darkened enough to read on a light
    // background; fixed console colours get hand-picked light counterparts.
    const onLight = (value) => `color-mix(in srgb, ${value} 62%, #000)`
    const pair = (light, dark) => `light-dark(${light}, ${dark})`

    const headings = s.headingsColor || DEFAULTS.headingsColor
    const bold = s.boldColor || DEFAULTS.boldColor
    const inlineCode = s.inlineCodeColor || DEFAULTS.inlineCodeColor
    const listNumbers = s.listNumbersColor || DEFAULTS.listNumbersColor
    const listBullets = s.listBulletsColor || DEFAULTS.listBulletsColor
    const inactive = s.inactiveBrightness || DEFAULTS.inactiveBrightness
    const prose = pair("#242424", "#eeeeee")
    const crisp = pair("#111111", "#ffffff")

    return `
/* ============================================================
   OpenCode Web Terminal Theme — authentic TUI console palette
   ============================================================ */

/* ---- Assistant markdown: TUI tokens ---- */
${prefix}[data-component="markdown"][data-component="markdown"] {
  color: ${prose} !important;
}
${prefix}[data-component="markdown"][data-component="markdown"] p,
${prefix}[data-component="markdown"][data-component="markdown"] li {
  color: ${prose} !important;
}

/* Headings (h1..h6) */
${prefix}[data-component="markdown"][data-component="markdown"] h1,
${prefix}[data-component="markdown"][data-component="markdown"] h2,
${prefix}[data-component="markdown"][data-component="markdown"] h3,
${prefix}[data-component="markdown"][data-component="markdown"] h4,
${prefix}[data-component="markdown"][data-component="markdown"] h5,
${prefix}[data-component="markdown"][data-component="markdown"] h6 {
  color: light-dark(${onLight(headings)}, ${headings}) !important;
}

/* Bold / Strong */
${prefix}[data-component="markdown"][data-component="markdown"] strong,
${prefix}[data-component="markdown"][data-component="markdown"] b {
  color: light-dark(${onLight(bold)}, ${bold}) !important;
}

/* Italic / Emphasis */
${prefix}[data-component="markdown"][data-component="markdown"] em,
${prefix}[data-component="markdown"][data-component="markdown"] i {
  color: ${pair("#7a5c12", "#e5c07b")} !important;
}

/* Inline code without badge background */
${prefix}[data-component="markdown"][data-component="markdown"] :not(pre) > code {
  color: light-dark(${onLight(inlineCode)}, ${inlineCode}) !important;
  background: transparent !important;
  font-weight: 500 !important;
  padding: 0 2px !important;
}

/* Numbered lists (1. 2. 3.) */
${prefix}[data-component="markdown"][data-component="markdown"] ol > li::marker {
  color: light-dark(${onLight(listNumbers)}, ${listNumbers}) !important;
}

/* Bullet lists (•) */
${prefix}[data-component="markdown"][data-component="markdown"] ul > li::marker {
  color: light-dark(${onLight(listBullets)}, ${listBullets}) !important;
}

/* Links */
${prefix}[data-component="markdown"][data-component="markdown"] a {
  color: ${pair("#0b6e7f", "#56b6c2")} !important;
}

/* Blockquotes */
${prefix}[data-component="markdown"][data-component="markdown"] blockquote {
  color: ${pair("#7a5c12", "#e5c07b")} !important;
  border-inline-start: 2px solid ${pair("#0b6e7f", "#56b6c2")} !important;
}

/* Horizontal rule */
${prefix}[data-component="markdown"][data-component="markdown"] hr {
  border: none !important;
  border-top: 1px solid ${pair("#d4d4d4", "#484848")} !important;
  height: 0 !important;
}

/* ---- Session-wide text: everything the timeline shows ---- */
/* User messages: crisp console foreground */
${prefix}[data-component="user-message"] [data-slot="user-message-text"] {
  color: ${crisp} !important;
}

/* Assistant plain-text parts (outside markdown) */
${prefix}[data-component="text-part"],
${prefix}[data-component="text-part"] [data-slot="text-part-body"] {
  color: ${prose} !important;
}

/* Reasoning: dimmed like inactive terminal text */
${prefix}[data-component="reasoning-part"] {
  color: light-dark(${onLight(inactive)}, ${inactive}) !important;
}

/* Bash / shell output body */
${prefix}[data-component="bash-output"] {
  color: ${prose} !important;
}

/* ---- App chrome, as in the desktop plugin ---- */
/* Sidebar & unselected elements readability */
${prefix}[data-titlebar-tab]:not([data-active="true"]) [data-slot="tab-link"],
${prefix}[data-titlebar-tab-link]:not([group-data-[active='true']]),
${prefix}.text-v2-text-text-faint {
  color: light-dark(${onLight(inactive)}, ${inactive}) !important;
}

/* Sidebar unselected icons */
${prefix}.text-v2-icon-icon-muted {
  color: light-dark(${onLight(inactive)}, ${inactive}) !important;
}

/* Composer / text inputs: pure crisp white */
${prefix}textarea,
${prefix}input,
${prefix}[contenteditable="true"],
${prefix}[data-slot="textarea-v2-textarea"],
${prefix}[data-component="dock-prompt"] textarea {
  color: ${crisp} !important;
}
`
  }

  const STORAGE_KEY = "__octt_rune_settings_v1"

  function toRgbaHex(hex, fallback) {
    const raw = String(hex || fallback || "#000000").trim()
    if (/^#[0-9a-f]{8}$/i.test(raw)) return raw.toLowerCase()
    if (/^#[0-9a-f]{6}$/i.test(raw)) return (raw + "ff").toLowerCase()
    return String(fallback || "#000000ff").toLowerCase()
  }

  // Pure-JS equivalent of `color-mix(in srgb, <hex> 62%, #000)` for Rune's
  // resolved `#rrggbbaa` theme catalog tokens in light mode.
  function darkenForLight(hex, fallback) {
    const rgba = toRgbaHex(hex, fallback)
    const r = Math.round(parseInt(rgba.slice(1, 3), 16) * 0.62)
    const g = Math.round(parseInt(rgba.slice(3, 5), 16) * 0.62)
    const b = Math.round(parseInt(rgba.slice(5, 7), 16) * 0.62)
    const h = (n) => n.toString(16).padStart(2, "0")
    return `#${h(r)}${h(g)}${h(b)}ff`
  }

  // Generates resolved `#rrggbbaa` token overrides for OpenCode Web >= 2.6.0
  // (Rune WASM `themes.json`). Standard UI surfaces, sidebar contrast, links,
  // and `syntax-*` work on stock 2.6+; `markdown-*` prose tokens activate when
  // the host includes anomalyco/opencode#73517.
  function generateRuneOverrides(s) {
    const headings = s.headingsColor || DEFAULTS.headingsColor
    const bold = s.boldColor || DEFAULTS.boldColor
    const inlineCode = s.inlineCodeColor || DEFAULTS.inlineCodeColor
    const listNumbers = s.listNumbersColor || DEFAULTS.listNumbersColor
    const listBullets = s.listBulletsColor || DEFAULTS.listBulletsColor
    const inactive = s.inactiveBrightness || DEFAULTS.inactiveBrightness

    const dark = {
      "background-bg-base": "#0a0a0aff",
      "background-bg-deep": "#030303ff",
      "background-bg-layer-01": "#141414ff",
      "background-bg-layer-02": "#1e1e1eff",
      "background-stronger": "#141414ff",
      "text-stronger": "#ffffffff",
      "text-base": "#eeeeeeff",
      "text-text-base": "#eeeeeeff",
      "text-text-muted": "#b5b5b5ff",
      "text-text-faint": toRgbaHex(inactive, "#8a8a8aff"),
      "icon-icon-muted": toRgbaHex(inactive, "#8a8a8aff"),
      "text-text-accent": toRgbaHex(listNumbers, "#56b6c2ff"),
      "text-text-accent-hover": "#68d0ddff",
      "text-text-code-path": toRgbaHex(listNumbers, "#56b6c2ff"),
      "text-text-code-accent": toRgbaHex(inlineCode, "#7fd88fff"),
      "border-border-base": "#484848ff",
      "border-border-muted": "#303030ff",
      "syntax-comment": "#808080ff",
      "syntax-keyword": toRgbaHex(headings, "#9d7cd8ff"),
      "syntax-primitive": toRgbaHex(listBullets, "#fab283ff"),
      "syntax-variable": "#e06c75ff",
      "syntax-string": toRgbaHex(inlineCode, "#7fd88fff"),
      "syntax-constant": toRgbaHex(bold, "#f5a742ff"),
      "syntax-type": "#e5c07bff",
      "syntax-operator": toRgbaHex(listNumbers, "#56b6c2ff"),
      "syntax-punctuation": "#eeeeeeff",
      "syntax-property": toRgbaHex(listNumbers, "#56b6c2ff"),
      "syntax-info": toRgbaHex(listNumbers, "#56b6c2ff"),
      "syntax-diff-add": "#4fd6beff",
      "syntax-diff-delete": "#c53b53ff",
      "markdown-heading": toRgbaHex(headings, "#9d7cd8ff"),
      "markdown-strong": toRgbaHex(bold, "#f5a742ff"),
      "markdown-emph": "#e5c07bff",
      "markdown-code": toRgbaHex(inlineCode, "#7fd88fff"),
      "markdown-code-background": "#00000000",
      "markdown-link": toRgbaHex(listNumbers, "#56b6c2ff"),
      "markdown-link-hover": "#68d0ddff",
      "markdown-quote": "#e5c07bff",
      "markdown-quote-rule": toRgbaHex(listNumbers, "#56b6c2ff"),
      "markdown-horizontal-rule": "#484848ff",
      "markdown-list-item": toRgbaHex(listBullets, "#fab283ff"),
      "markdown-list-enumeration": toRgbaHex(listNumbers, "#56b6c2ff"),
    }

    const light = {
      "background-bg-base": "#ffffffff",
      "background-bg-deep": "#fafafaff",
      "background-bg-layer-01": "#f5f5f5ff",
      "background-bg-layer-02": "#eeeeeeff",
      "background-stronger": "#f5f5f5ff",
      "text-stronger": "#111111ff",
      "text-base": "#242424ff",
      "text-text-base": "#242424ff",
      "text-text-muted": "#4e4e4eff",
      "text-text-faint": darkenForLight(inactive, "#8a8a8aff"),
      "icon-icon-muted": darkenForLight(inactive, "#8a8a8aff"),
      "text-text-accent": "#0b6e7fff",
      "text-text-accent-hover": "#077786ff",
      "text-text-code-path": "#0b6e7fff",
      "text-text-code-accent": darkenForLight(inlineCode, "#7fd88fff"),
      "border-border-base": "#b8b8b8ff",
      "border-border-muted": "#d4d4d4ff",
      "syntax-comment": "#8a8a8aff",
      "syntax-keyword": darkenForLight(headings, "#9d7cd8ff"),
      "syntax-primitive": "#3b7dd8ff",
      "syntax-variable": "#d1383dff",
      "syntax-string": darkenForLight(inlineCode, "#7fd88fff"),
      "syntax-constant": darkenForLight(bold, "#f5a742ff"),
      "syntax-type": "#b0851fff",
      "syntax-operator": "#318795ff",
      "syntax-punctuation": "#242424ff",
      "syntax-property": "#318795ff",
      "syntax-info": "#318795ff",
      "syntax-diff-add": "#1e725cff",
      "syntax-diff-delete": "#c53b53ff",
      "markdown-heading": darkenForLight(headings, "#9d7cd8ff"),
      "markdown-strong": darkenForLight(bold, "#f5a742ff"),
      "markdown-emph": "#7a5c12ff",
      "markdown-code": darkenForLight(inlineCode, "#7fd88fff"),
      "markdown-code-background": "#00000000",
      "markdown-link": "#0b6e7fff",
      "markdown-link-hover": "#077786ff",
      "markdown-quote": "#7a5c12ff",
      "markdown-quote-rule": "#0b6e7fff",
      "markdown-horizontal-rule": "#d4d4d4ff",
      "markdown-list-item": darkenForLight(listBullets, "#fab283ff"),
      "markdown-list-enumeration":
        listNumbers.toLowerCase() === DEFAULTS.listNumbersColor
          ? "#0b6e7fff"
          : darkenForLight(listNumbers, "#56b6c2ff"),
    }

    return { light, dark }
  }

  global.OCTT = { DEFAULTS, THEMES, STORAGE_KEY, generateCss, generateRuneOverrides, sanitizeId }
})(globalThis)
