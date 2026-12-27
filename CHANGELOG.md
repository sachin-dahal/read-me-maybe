# Changelog

## 0.1.1

The second date. We listened. 👂

### Changed

- **Files open ready to edit.** Click any block and type. To follow a link, <kbd>⌘</kbd>-click it (<kbd>Ctrl</kbd>-click on Windows and Linux). Prefer to start in Read mode? Turn off `readMeMaybe.startInEditMode`.
- **HTML in documents follows GitHub's lead.** `class`, `style` and `data-*` attributes are ignored, so a file can't draw over the toolbar or fake a message. Custom colors set in HTML no longer show.

### Added

- Hover a link to see where it goes and how to open it.

### Fixed

**Seeing your changes**

- Changed files in Source Control open as a normal text diff in Antigravity, instead of two rendered pages that hid what changed. Diffs from GitLens, Git Graph, pull request reviews and AI agents get the same treatment.
- Comparing two Markdown files in Antigravity shows a text diff too.

**Editing**

- If an AI agent, git or a formatter changes the file while you type, your cursor stays in its block and your words stay put.
- Double-clicking a word selects it. It used to press a formatting button by accident.
- **Open as plain text** keeps unsaved edits and no longer asks you to save first.
- Moving to another block takes one click, not two.
- <kbd>Tab</kbd> nests items in numbered lists, and no longer turns a paragraph into a code block.
- **Add a block** followed by <kbd>Esc</kbd> leaves the file untouched.
- The format bar fits narrow panes.

**Reading**

- Badges sit in a row, icons stay inside their sentence, and images and table cells respect `height` and `align`.
- Collapsed `<details>` sections open with a click in Edit mode.
- Heading links land on the right heading, clear of the toolbar. That includes headings with `:emoji:` and files that are already open.
- Find matches phrases that wrap across lines, and scrolls sideways to matches in wide tables and long code.

## 0.1.0

The first date. 💐

- Opens `.md` and `.markdown` files in ReadMeMaybe automatically (toggle with **ReadMeMaybe: Toggle Auto-Open for Markdown Files**).
- Read mode with GitHub-flavored Markdown, alerts, task lists, footnotes, emoji, front matter, syntax highlighting and sanitized HTML.
- Mermaid diagrams, themed and lazy-loaded, with a view-larger lightbox and a friendly error card.
- Edit mode: click any block to edit its Markdown in place, with a format bar, shortcuts and list continuation.
- Find in document, outline drawer, copy buttons, and a collapsible toolbar.
- Themes: Auto, Light, Dark, Sepia, Ocean; sans/serif fonts; size and width controls.
- Live updates when the file changes on disk or in another editor.
