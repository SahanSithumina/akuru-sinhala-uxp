# Changelog

## [1.5.1](https://github.com/SahanSithumina/akuru-sinhala-uxp/releases/tag/v1.5.1) · 2026-12-20

- Move draft writes to a background thread and keep only the latest pending draft when Photoshop pauses reads. This prevents a blocked write from freezing the editor.
- Keep the Type session active while a temporary tool such as Hand takes and releases Space.
- Add regression tests for a stalled reader, nested tool events and repeated spaces across focus changes.

The hotfix passed isolated tests. The original freeze and partial text replacement after changing apps still need verification in a live Photoshop session.

## [1.5.0](https://github.com/SahanSithumina/akuru-sinhala-uxp/releases/tag/v1.5.0) · 2026-12-18

First open-source Windows release.

- Detect installed FM and ISI preview fonts independently. Fall back to Sinhala Unicode for either missing family.
- Keep the selected legacy encoding when copying a selection, inserting at the Type cursor, replacing text or creating a layer.
- Package an explicit list of extension files. Remove legacy preview font copies from the installed panel during upgrade.
- Publish MIT-licensed source, tests, the illustrated user guide and SHA-256 hashes for the downloads.

## 1.4.1

Earlier Windows build with docked Type cursor editing, Singlish and Unicode input, FM and ISI output, saved glyph shortcuts and a short reconnect window.
