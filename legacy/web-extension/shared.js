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

  global.OCTT = { DEFAULTS, THEMES, generateCss, sanitizeId }
})(globalThis)
