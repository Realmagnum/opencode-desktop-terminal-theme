// popup.js — settings UI for the OpenCode Web Terminal Theme extension.
//
// Mirrors the desktop plugin's settings page: scope (all themes / one target
// theme), the six TUI token colors, and reset. Everything is written straight
// to chrome.storage.sync; the content script applies changes live.
//
// The "This Site" section covers non-localhost origins: it requests an
// optional host permission and registers a dynamic content script, so the
// theme also works on remote / tunneled OpenCode servers.

"use strict"

const $ = (sel) => document.querySelector(sel)

const I18N = {
  en: {
    "title": "Terminal Theme",
    "scope.title": "Application Scope",
    "scope.desc": "Apply console styling to all themes or override a specific theme only.",
    "scope.specific": "Override specific theme only",
    "scope.all": "Apply to all themes",
    "target.title": "Target Theme to Override",
    "target.desc": "When this theme is active in Settings → Appearance, the console palette will override it.",
    "palette.title": "Terminal Token Palette",
    "palette.desc": "Authentic TUI tokens applied to all session text:",
    "token.headings": "Headings",
    "token.bold": "Bold Text",
    "token.inlineCode": "Inline Code",
    "token.listNumbers": "List Numbers",
    "token.listBullets": "List Bullets",
    "token.inactive": "Inactive Text",
    "action.reset": "Reset to Defaults",
    "site.title": "This Site",
    "site.covered": "Active here: covered by the built-in localhost match.",
    "site.enabled": "Active here: enabled for this origin. Reload the page to apply.",
    "site.enable": "Enable on this site",
    "site.enable.hint": "OpenCode is served from this origin. Grant access and reload the page.",
    "site.other": "Not an OpenCode page or address unavailable. Open the OpenCode web UI and reopen this popup.",
    "site.extra": "Extra origins",
    "site.remove": "Remove",
    "saved": "Saved (reload tab on 2.6+)",
  },
  ru: {
    "title": "Тема терминала",
    "scope.title": "Область применения",
    "scope.desc": "Применять консольный стиль поверх всех тем либо подменять только конкретную выбранную тему.",
    "scope.specific": "Подменять только выбранную тему",
    "scope.all": "Применять ко всем темам",
    "target.title": "Тема для подмены",
    "target.desc": "Когда эта тема выбрана в Настройки → Внешний вид, консольная палитра применится поверх неё.",
    "palette.title": "Палитра токенов терминала",
    "palette.desc": "Оригинальные токены TUI консоли, применяемые ко всему тексту сессии:",
    "token.headings": "Заголовки",
    "token.bold": "Жирный текст",
    "token.inlineCode": "Встроенный код",
    "token.listNumbers": "Нумерованные списки",
    "token.listBullets": "Маркеры списков",
    "token.inactive": "Неактивный текст",
    "action.reset": "Сбросить по умолчанию",
    "site.title": "Этот сайт",
    "site.covered": "Здесь активно: localhost покрывается встроенным правилом.",
    "site.enabled": "Здесь активно: источник добавлен. Перезагрузите страницу.",
    "site.enable": "Включить на этом сайте",
    "site.enable.hint": "OpenCode открывается с этого источника. Разрешите доступ и перезагрузите страницу.",
    "site.other": "Это не страница OpenCode, либо адрес недоступен. Откройте веб-интерфейс OpenCode и снова вызовите расширение.",
    "site.extra": "Дополнительные источники",
    "site.remove": "Удалить",
    "saved": "Сохранено (обновите вкладку в 2.6+)",
  },
}

const TOKENS = [
  { key: "headingsColor", label: "token.headings", token: "accent.200" },
  { key: "boldColor", label: "token.bold", token: "markdown.strong" },
  { key: "inlineCodeColor", label: "token.inlineCode", token: "green.200" },
  { key: "listNumbersColor", label: "token.listNumbers", token: "cyan.200" },
  { key: "listBulletsColor", label: "token.listBullets", token: "orange.200" },
  { key: "inactiveBrightness", label: "token.inactive", token: "text-faint" },
]

const BUILTIN_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/

let settings = { ...OCTT.DEFAULTS }
let savedTimer

const t = (key) => {
  const locale = (navigator.language || "en").toLowerCase().replace("_", "-")
  const lang = locale.split("-")[0]
  const dict = I18N[locale] || I18N[lang] || I18N.en
  return dict[key] ?? I18N.en[key] ?? key
}

function applyI18n() {
  const map = {
    "i18n-title": "title",
    "i18n-scope-title": "scope.title",
    "i18n-scope-desc": "scope.desc",
    "i18n-scope-specific": "scope.specific",
    "i18n-scope-all": "scope.all",
    "i18n-target-title": "target.title",
    "i18n-target-desc": "target.desc",
    "i18n-palette-title": "palette.title",
    "i18n-palette-desc": "palette.desc",
    "i18n-site-title": "site.title",
  }
  for (const [id, key] of Object.entries(map)) {
    const el = document.getElementById(id)
    if (el) el.textContent = t(key)
  }
  $("#enable-site").textContent = t("site.enable")
  $("#reset").textContent = t("action.reset")
  $("#saved-hint").textContent = t("saved")
}

function render() {
  $("#enabled").checked = settings.enabled
  $("#main").hidden = !settings.enabled
  $("#mode-specific").checked = settings.mode === "specific"
  $("#mode-all").checked = settings.mode === "all"
  $("#target-block").hidden = settings.mode !== "specific"
  $("#target-theme").value = settings.targetTheme
  for (const token of TOKENS) {
    const input = document.getElementById(`color-${token.key}`)
    if (input) input.value = settings[token.key]
  }
}

function save(patch) {
  settings = { ...settings, ...patch }
  chrome.storage.sync.set({ settings })
  render()

  // Quiet "Saved" feedback.
  const hint = $("#saved-hint")
  hint.hidden = false
  clearTimeout(savedTimer)
  savedTimer = setTimeout(() => (hint.hidden = true), 1200)
}

function buildStaticControls() {
  // Target theme select.
  const select = $("#target-theme")
  for (const [id, name] of OCTT.THEMES) {
    const option = document.createElement("option")
    option.value = id
    option.textContent = name
    select.append(option)
  }
  select.addEventListener("change", () => save({ targetTheme: select.value }))

  // Palette rows.
  const palette = $("#palette")
  for (const token of TOKENS) {
    const row = document.createElement("div")
    row.className = "token"

    const input = document.createElement("input")
    input.type = "color"
    input.id = `color-${token.key}`
    input.addEventListener("input", () => save({ [token.key]: input.value }))

    const info = document.createElement("div")
    info.className = "token-info"
    const name = document.createElement("div")
    name.className = "token-name"
    name.textContent = t(token.label)
    const hint = document.createElement("div")
    hint.className = "token-hint"
    hint.textContent = token.token
    info.append(name, hint)

    row.append(input, info)
    palette.append(row)
  }
}

/* ---- Site access (non-localhost origins) ---- */

function originOf(url) {
  try {
    return new URL(url).origin
  } catch {
    return null
  }
}

function scriptIdFor(origin) {
  return "oc-terminal-theme-" + origin.replace(/^https?:\/\//, "").replace(/[^a-z0-9.-]/gi, "_")
}

function mainScriptIdFor(origin) {
  return "oc-terminal-theme-main-" + origin.replace(/^https?:\/\//, "").replace(/[^a-z0-9.-]/gi, "_")
}

async function initSiteSection() {
  const status = $("#site-status")
  const enableBtn = $("#enable-site")

  let origin = null
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
    origin = originOf(tab?.url)
  } catch {
    origin = null
  }

  const registered = await chrome.scripting.getRegisteredContentScripts()
  const extras = registered.filter(
    (s) => s.id.startsWith("oc-terminal-theme-") && !s.id.startsWith("oc-terminal-theme-main-")
  )

  if (origin && BUILTIN_ORIGIN.test(origin)) {
    status.textContent = t("site.covered")
  } else if (origin && extras.some((s) => s.matches.includes(`${origin}/*`))) {
    status.textContent = t("site.enabled")
  } else if (origin && /^https?:$/.test(new URL(origin).protocol)) {
    status.textContent = t("site.enable.hint")
    enableBtn.hidden = false
    enableBtn.addEventListener("click", async () => {
      enableBtn.disabled = true
      try {
        const granted = await chrome.permissions.request({ origins: [`${origin}/*`] })
        if (!granted) {
          enableBtn.disabled = false
          return
        }
        await chrome.scripting.registerContentScripts([
          {
            id: mainScriptIdFor(origin),
            matches: [`${origin}/*`],
            js: ["shared.js", "fetch-hook.js"],
            runAt: "document_start",
            world: "MAIN",
          },
          {
            id: scriptIdFor(origin),
            matches: [`${origin}/*`],
            js: ["shared.js", "content.js"],
            runAt: "document_idle",
          },
        ])
        status.textContent = t("site.enabled")
      } finally {
        enableBtn.hidden = true
        enableBtn.disabled = false
      }
    })
  } else {
    status.textContent = t("site.other")
  }

  // List of extra origins with a remove button each.
  const extraBox = $("#extra-origins")
  extraBox.textContent = ""
  for (const script of extras) {
    const originUrl = (script.matches[0] || "").replace(/\/$/, "")
    if (!originUrl) continue
    const row = document.createElement("div")
    row.className = "origin-row"
    const label = document.createElement("span")
    label.className = "origin-url"
    label.textContent = originUrl
    const remove = document.createElement("button")
    remove.textContent = "×"
    remove.title = t("site.remove")
    remove.addEventListener("click", async () => {
      const mainId = script.id.replace("oc-terminal-theme-", "oc-terminal-theme-main-")
      try {
        await chrome.scripting.unregisterContentScripts({ ids: [script.id, mainId] })
      } catch {
        await chrome.scripting.unregisterContentScripts({ ids: [script.id] })
      }
      try {
        await chrome.permissions.remove({ origins: [script.matches] })
      } catch {
        /* permission may already be gone */
      }
      row.remove()
    })
    row.append(label, remove)
    extraBox.append(row)
  }
  if (extras.length > 0) {
    const heading = document.createElement("p")
    heading.className = "field-desc"
    heading.textContent = t("site.extra")
    extraBox.prepend(heading)
  }
}

/* ---- Boot ---- */

async function main() {
  applyI18n()
  buildStaticControls()

  const stored = await chrome.storage.sync.get({ settings: OCTT.DEFAULTS })
  settings = { ...OCTT.DEFAULTS, ...stored.settings }
  render()

  $("#enabled").addEventListener("change", () => save({ enabled: $("#enabled").checked }))
  $("#mode-specific").addEventListener("change", () => save({ mode: "specific" }))
  $("#mode-all").addEventListener("change", () => save({ mode: "all" }))
  $("#reset").addEventListener("click", () => {
    settings = { ...OCTT.DEFAULTS, enabled: settings.enabled }
    chrome.storage.sync.set({ settings })
    render()
  })

  await initSiteSection()
}

main()
