// content.js — injects the terminal theme stylesheet into the OpenCode web UI.
//
// Runs on localhost/127.0.0.1 by default (manifest matches) and on any origin
// the user enabled from the popup (dynamically registered content script).
// The script self-checks for OpenCode app markers before doing anything, so
// extra origins are safe, and silently does nothing on other sites.

(() => {
  "use strict"

  const STYLE_ID = "opencode-terminal-theme-ext"
  const MAX_TRIES = 20
  const RETRY_MS = 500

  // The web app boots asynchronously; markers can appear a moment later.
  function looksLikeOpencode() {
    if (document.querySelector('link[rel~="icon"][href*="/icons/"][href$=".ico"]')) return true
    if (document.querySelector('[data-component="dock-prompt"], [data-component="user-message"], [data-component="markdown"]')) return true
    return document.getElementById("root") !== null && /^OpenCode/.test(document.title)
  }

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

  async function detect() {
    for (let i = 0; i < MAX_TRIES; i++) {
      if (looksLikeOpencode()) return true
      await sleep(RETRY_MS)
    }
    return false
  }

  function ensureStyleEl() {
    let el = document.getElementById(STYLE_ID)
    if (!el) {
      el = document.createElement("style")
      el.id = STYLE_ID
      document.head.appendChild(el)
    }
    return el
  }

  function apply(settings) {
    if (!settings.enabled) {
      document.getElementById(STYLE_ID)?.remove()
      return
    }
    ensureStyleEl().textContent = OCTT.generateCss(settings)
  }

  async function readSettings() {
    const stored = await chrome.storage.sync.get({ settings: OCTT.DEFAULTS })
    return { ...OCTT.DEFAULTS, ...stored.settings }
  }

  async function main() {
    if (!(await detect())) return
    apply(await readSettings())

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "sync" || !changes.settings) return
      apply({ ...OCTT.DEFAULTS, ...changes.settings.newValue })
    })
  }

  main()
})()
