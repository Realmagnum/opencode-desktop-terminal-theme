// content.js — dual-mode bridge for OpenCode Web Terminal Theme.
//
// 1. OpenCode Web >= 2.6.0 (Rune WASM): mirrors chrome.storage.sync settings
//    into window.localStorage under OCTT.STORAGE_KEY so fetch-hook.js (running
//    in world: "MAIN" at document_start) can read them synchronously when WASM
//    fetches `themes.json`.
// 2. Legacy OpenCode Web <= 2.5.1 (DOM): injects the terminal theme <style>
//    element and updates it live on storage changes.

(() => {
  "use strict"

  const STYLE_ID = "opencode-terminal-theme-ext"
  const MAX_TRIES = 20
  const RETRY_MS = 500

  function isRuneWeb() {
    if (document.querySelector('script[src*="boot.js"]')) return true
    if (document.querySelector("canvas") && /^OpenCode/.test(document.title)) return true
    return false
  }

  function looksLikeLegacyOpencode() {
    if (document.querySelector('[data-component="dock-prompt"], [data-component="user-message"], [data-component="markdown"]')) return true
    if (document.querySelector('link[rel~="icon"][href*="/icons/"][href$=".ico"]')) return true
    return document.getElementById("root") !== null && /^OpenCode/.test(document.title)
  }

  function looksLikeOpencode() {
    return isRuneWeb() || looksLikeLegacyOpencode()
  }

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

  async function detect() {
    for (let i = 0; i < MAX_TRIES; i++) {
      if (looksLikeOpencode()) return true
      await sleep(RETRY_MS)
    }
    return false
  }

  function syncToLocalStorage(settings) {
    try {
      window.localStorage.setItem(OCTT.STORAGE_KEY, JSON.stringify(settings))
    } catch {
      /* ignore restricted storage */
    }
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
    syncToLocalStorage(settings)
    // On Rune Web >= 2.6.0, fetch-hook.js applies tokens via `themes.json`;
    // skip injecting legacy DOM CSS.
    if (isRuneWeb()) {
      document.getElementById(STYLE_ID)?.remove()
      return
    }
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
