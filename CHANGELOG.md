# Changelog

## 0.1.1

- Changed: Markdown files now open in Edit mode, so you can click any block and type. Links open with ⌘-click / Ctrl-click there. Prefer the old way? Turn off `readMeMaybe.startInEditMode`.
- Fixed: opening a changed Markdown file from Source Control in Antigravity (and older VS Code versions) showed two rendered pages with no sign of what changed. It now opens as a normal text diff. The same goes for diffs from GitLens, Git Graph, pull request reviews and AI agents.
- Fixed: comparing two Markdown files on disk in Antigravity shows a text diff too.
- Fixed: double-clicking a word in Edit mode selects it instead of pressing a format button.
- Fixed: when a file changes elsewhere while you type (an AI agent, git, format on save), your editor stays on its block and keeps what you typed.
- Fixed: **Open as plain text** no longer asks to save, or risks losing, unsaved edits.
- Fixed: "Add a block" followed by <kbd>Esc</kbd> leaves the file untouched.
- Fixed: clicking from one block to the next takes one click, and collapsed `<details>` sections open in Edit mode.
- Fixed: <kbd>Tab</kbd> nests items in numbered lists, and no longer turns paragraphs into code blocks.
- Fixed: badge rows and inline icons stay on one line, and images and table cells respect `height` and `align`.
- Fixed: heading links land on the right heading, clear of the toolbar, including `:emoji:` headings and files that are already open.
- Fixed: find matches phrases that wrap across lines and scrolls sideways to matches in wide tables and code.
- Fixed: the format bar and toolbar fit narrow panes.
- Added: link tooltips show where a link goes and how to open it.
- Security: like on GitHub, `class`, `style` and `data-*` in a document's HTML are ignored, so a file can't draw over the page.

## 0.1.0

The first date. 💐

- Opens `.md` and `.markdown` files in ReadMeMaybe automatically (toggle with **ReadMeMaybe: Toggle Auto-Open for Markdown Files**).
- Read mode with GitHub-flavored Markdown, alerts, task lists, footnotes, emoji, front matter, syntax highlighting and sanitized HTML.
- Mermaid diagrams, themed and lazy-loaded, with a view-larger lightbox and a friendly error card.
- Edit mode: click any block to edit its Markdown in place, with a format bar, shortcuts and list continuation.
- Find in document, outline drawer, copy buttons, and a collapsible toolbar.
- Themes: Auto, Light, Dark, Sepia, Ocean; sans/serif fonts; size and width controls.
- Live updates when the file changes on disk or in another editor.
