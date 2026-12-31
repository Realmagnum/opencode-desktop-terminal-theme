# opencode-desktop-terminal-theme

> **Аутентичная консольная тема OpenCode TUI и цвета Markdown для OpenCode Desktop (`>= 2.6.0` Rune), TUI и legacy Electron (`<= 2.5.1`).**  
> 🌐 *[English documentation](./README.md)* · 🤖 *[Матрица версий для AI-агентов (AGENTS.md)](./AGENTS.md)*

---

## ⚠️ Совместимость по версиям OpenCode

Начиная с **OpenCode `2.6.0`**, OpenCode Desktop и OpenCode Web переехали с Electron/DOM на нативный движок **Rust / Rune**. Чат больше не рендерится через HTML/CSS, поэтому старый Electron-плагин с CSS-инъекцией (`<= 2.5.1`) в версиях `>= 2.6.0` не работает.

Выберите вариант под вашу версию OpenCode:

| Ваша версия OpenCode | Что использовать | Путь в репозитории | Особенности |
|---|---|---|---|
| **Desktop `>= 2.6.0` (Rune)** | **Нативная тема JSON** *(проще всего)* или **Psychoscript-плагин** | [`themes/opencode-desktop-terminal.json`](./themes/opencode-desktop-terminal.json) или [`gui/`](./gui/) | Фон, контраст сайдбара, ссылки и `syntax-*` в блоках кода работают на стоковом `2.6.0+`. Полная раскраска Markdown-прозы (`markdown-*`) требует [anomalyco/opencode#73517](https://github.com/anomalyco/opencode/pull/73517) (проверено на пересобранном Windows x64 клиенте). |
| **CLI / TUI (все версии)** | **TUI-тема JSON** | [`themes/opencode-tui.json`](./themes/opencode-tui.json) | Полная нативная поддержка всех цветов TUI. |
| **Desktop `<= 2.5.1` (Electron)** | **Legacy Electron-плагин** | [`legacy/electron-plugin/`](./legacy/electron-plugin/) | Замороженный архив для старых Electron-сборок. |
| **Web `>= 2.6.0` и `<= 2.5.1`** | **Chrome-расширение (`v2.1.0`)** | [`web-extension/`](./web-extension/) | Двухрежимное: перехватывает `themes.json` в Rune Web `>= 2.6.0` (и добавляет тему `OpenCode Terminal (TUI)`), а на старом `<= 2.5.1` инжектирует CSS. |

*(Связанные upstream-обсуждения и PR: [#61221](https://github.com/anomalyco/opencode/issues/61221), [#72255](https://github.com/anomalyco/opencode/issues/72255), [#74453](https://github.com/anomalyco/opencode/issues/74453), [#77382](https://github.com/anomalyco/opencode/issues/77382), влитая поддержка в `rune-kit` [anomalyco/rune#11366](https://github.com/anomalyco/rune/pull/11366) и наш PR для Rune Desktop/Web [anomalyco/opencode#73517](https://github.com/anomalyco/opencode/pull/73517)).*

---

## 🚀 Установка для OpenCode Desktop `>= 2.6.0` (Rune)

### Способ A: Отдельный JSON-файл темы (рекомендуется, без плагинов)

OpenCode Desktop `2.6.0+` умеет сам подхватывать и перезагружать кастомные темы из `~/.config/opencode/themes/` (или `$OPENCODE_CONFIG_DIR/themes/`):

1. Скопируйте [`themes/opencode-desktop-terminal.json`](./themes/opencode-desktop-terminal.json) в папку тем OpenCode:
   - **macOS / Linux:** `~/.config/opencode/themes/opencode-desktop-terminal.json`
   - **Windows:** `%USERPROFILE%\.config\opencode\themes\opencode-desktop-terminal.json`
2. Откройте **Settings → Appearance → Theme** и выберите **OpenCode Terminal (TUI)**.

### Способ B: Psychoscript GUI-плагин (`gui/`)

Корневой `package.json` (`v2.1.0`) экспортирует `./gui-experimental` напрямую на [`gui/plugin.toml`](./gui/plugin.toml) (плагин без сборки, регистрирует тему через `ctx.AddTheme()`):

1. Клонируйте репозиторий в `~/.config/opencode/plugins/opencode-desktop-terminal-theme` (или установите через `opencode plugin add`).
2. Выберите **OpenCode Terminal (TUI)** в **Settings → Appearance → Theme**.

> **Про цвета Markdown на стоковом `2.6.0`–`2.7.x` (до #73517):**  
> В стоковом Rune Desktop функция `markdown_style()` пока не читает токены `markdown-*`, поэтому заголовки, жирный текст, курсив, инлайн-код и маркеры списков остаются монохромными до принятия [anomalyco/opencode#73517](https://github.com/anomalyco/opencode/pull/73517) (или при использовании сборки с этим патчем). Как только хост поддерживает токены, тема автоматически раскрашивает заголовки в лавандовый, жирный в янтарный, курсив в золотистый, инлайн-код в салатовый без серой плашки, маркеры списков (`•` / `1.`), цитаты с бирюзовой полосой и делители `hr`.

---

## 🎨 Таблица токенов (Dark / Light)

| Элемент | Токен (`v2Overrides` / `overrides`) | Dark HEX | Light HEX |
|---|---|---|---|
| **Заголовки (`h1`–`h6`)** | `markdown-heading` | `#9d7cd8` | `#614d86` |
| **Жирный текст (`strong`)** | `markdown-strong` | `#f5a742` | `#986729` |
| **Курсив (`emph`)** | `markdown-emph` | `#e5c07b` | `#7a5c12` |
| **Текст инлайн-кода** | `markdown-code` / `text-text-code-accent` | `#7fd88f` | `#2d7a46` |
| **Фон инлайн-кода** | `markdown-code-background` | `#00000000` (прозрачный) | `#00000000` (прозрачный) |
| **Ссылки и пути к файлам** | `markdown-link` / `text-text-accent` / `text-text-code-path` | `#56b6c2` | `#0b6e7f` |
| **Цитаты (текст / полоса)** | `markdown-quote` / `markdown-quote-rule` | `#e5c07b` / `#56b6c2` | `#7a5c12` / `#0b6e7f` |
| **Разделители (`hr`)** | `markdown-horizontal-rule` | `#484848` | `#d4d4d4` |
| **Буллеты списков (`•`)** | `markdown-list-item` | `#fab283` | `#9b6e51` |
| **Нумерация списков (`1.`)** | `markdown-list-enumeration` | `#56b6c2` | `#0b6e7f` |
| **Неактивные вкладки / иконки** | `text-text-faint` / `icon-icon-muted` | `#8a8a8a` | `#555555` |
| **Проза / поле ввода** | `text-text-base` / `text-stronger` | `#eeeeee` / `#ffffff` | `#242424` / `#111111` |
| **Подсветка блоков кода** | `syntax-*` | Палитра TUI | Светлая палитра TUI |

---

## 📂 Структура репозитория

```text
opencode-desktop-terminal-theme/
├── AGENTS.md                           # Матрица версий и правила для AI-агентов
├── gui/                                # OpenCode Desktop >= 2.6.0 (Psychoscript-плагин)
│   ├── plugin.toml                     # Манифест (contract = "1.15")
│   └── init.js                         # Регистрация темы через ctx.AddTheme()
├── themes/
│   ├── opencode-desktop-terminal.json  # Отдельная нативная тема для Desktop >= 2.6.0
│   └── opencode-tui.json               # Тема для консольного CLI/TUI (все версии)
├── web-extension/                      # Расширение Chrome для OpenCode Web >= 2.6.0 (Rune) и <= 2.5.1
├── legacy/                             # Архив решений для OpenCode Desktop <= 2.5.1
│   └── electron-plugin/                # Старый Electron-плагин с CSS-инъекцией
├── package.json                        # v2.1.0 ("./gui-experimental": "./gui/plugin.toml")
├── README.md
├── README_RU.md
└── LICENSE
```

---

## 📜 Лицензия

[MIT](LICENSE) © 2026 Realmagnum
