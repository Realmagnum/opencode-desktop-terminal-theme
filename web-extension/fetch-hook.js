// fetch-hook.js — runs in the page's MAIN world at document_start.
//
// OpenCode Web >= 2.6.0 (Rune WASM) renders onto <canvas> and fetches its
// bundled theme catalog from `themes.json`. By intercepting `window.fetch`
// for `themes.json`, we can override the target theme (or all themes) and
// register a dedicated `opencode-terminal` ("OpenCode Terminal (TUI)") entry
// with the user's configured colors before WASM parses the catalog.

(() => {
  "use strict"

  if (window.__octtFetchHooked) return
  window.__octtFetchHooked = true

  const origFetch = window.fetch
  if (typeof origFetch !== "function") return

  function isThemesRequest(input) {
    try {
      const raw = typeof input === "string" ? input : input && input.url
      if (!raw) return false
      const url = new URL(raw, window.location.href)
      return url.pathname === "/themes.json" || url.pathname.endsWith("/themes.json")
    } catch {
      return false
    }
  }

  function readSyncedSettings() {
    const octt = globalThis.OCTT
    const defaults = octt ? octt.DEFAULTS : null
    if (!defaults) return null
    try {
      const raw = window.localStorage.getItem(octt.STORAGE_KEY)
      if (!raw) return { ...defaults }
      return { ...defaults, ...JSON.parse(raw) }
    } catch {
      return { ...defaults }
    }
  }

  function patchCatalog(list, settings) {
    if (!Array.isArray(list) || !globalThis.OCTT) return list
    const overrides = globalThis.OCTT.generateRuneOverrides(settings)
    const targetId = globalThis.OCTT.sanitizeId(settings.targetTheme)

    // Patch matching theme(s) in-place so all internal ramp tokens stay intact.
    for (const entry of list) {
      if (!entry || typeof entry !== "object") continue
      const match =
        settings.mode === "all" ||
        (settings.mode === "specific" && entry.id === targetId)
      if (!match) continue
      if (entry.light && typeof entry.light === "object") {
        Object.assign(entry.light, overrides.light)
      }
      if (entry.dark && typeof entry.dark === "object") {
        Object.assign(entry.dark, overrides.dark)
      }
    }

    // Also provide a dedicated "OpenCode Terminal (TUI)" entry in Settings -> Appearance.
    const base =
      list.find((e) => e && e.id === "amoled") ||
      list.find((e) => e && e.id === "solarized") ||
      list.find((e) => e && e.light && e.dark)
    if (base && !list.some((e) => e && e.id === "opencode-terminal")) {
      list.push({
        id: "opencode-terminal",
        name: "OpenCode Terminal (TUI)",
        light: { ...(base.light || {}), ...overrides.light },
        dark: { ...(base.dark || {}), ...overrides.dark },
      })
    }

    return list
  }

  window.fetch = async function octtFetch(input, init) {
    const res = await origFetch.apply(this, arguments)
    if (!isThemesRequest(input) || !res || !res.ok) return res

    const settings = readSyncedSettings()
    if (!settings || !settings.enabled) return res

    try {
      const data = await res.clone().json()
      const patched = patchCatalog(data, settings)
      const headers = new Headers(res.headers)
      headers.set("content-type", "application/json; charset=utf-8")
      headers.delete("content-length")
      headers.delete("content-encoding")
      return new Response(JSON.stringify(patched), {
        status: res.status,
        statusText: res.statusText,
        headers,
      })
    } catch {
      return res
    }
  }
})()
