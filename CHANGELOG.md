# Changelog

## 0.1.1

- Changed: Markdown files now open in Edit mode, so you can click any block and type. Links open with ⌘-click / Ctrl-click there. Prefer the old way? Turn off `readMeMaybe.startInEditMode`.
- Fixed: opening a changed Markdown file from Source Control in Antigravity (and older VS Code versions) showed two rendered pages with no sign of what changed. It now opens as a normal text diff. The same goes for diffs from GitLens, Git Graph, pull request reviews and AI agents.

## 0.1.0

The first date. 💐

- Opens `.md` and `.markdown` files in ReadMeMaybe automatically (toggle with **ReadMeMaybe: Toggle Auto-Open for Markdown Files**).
- Read mode with GitHub-flavored Markdown, alerts, task lists, footnotes, emoji, front matter, syntax highlighting and sanitized HTML.
- Mermaid diagrams, themed and lazy-loaded, with a view-larger lightbox and a friendly error card.
- Edit mode: click any block to edit its Markdown in place, with a format bar, shortcuts and list continuation.
- Find in document, outline drawer, copy buttons, and a collapsible toolbar.
- Themes: Auto, Light, Dark, Sepia, Ocean; sans/serif fonts; size and width controls.
- Live updates when the file changes on disk or in another editor.
