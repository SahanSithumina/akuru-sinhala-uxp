# Akuru Ai 0.2.0 for Windows

Close Illustrator, run Akuru-Illustrator-Setup.exe and choose Install Akuru. Restart Illustrator 2022 and open Window > Extensions > Akuru Ai. Run the same setup again to repair or remove it. The extension ID is lk.mrgraphic.akuru.illustrator.

Type Singlish or paste Sinhala, choose FM or ISI and click New text. Check that the editable text appears on the active artboard. Apply a matching installed font if needed. No fonts are bundled. Select one unthreaded text object and confirm Update text to replace it. With the Type tool, wait for Cursor synced or Text highlighted and click Insert at cursor or Replace selection. A selection in the preview sends just that part for inline edits. If Illustrator clears the cursor, click in the text again. Live sync tracks the target only. Typing in Akuru does not change the document until you click.

## Development

Run ./assets.ps1 after changing icon.png. Run ./build.ps1 with PowerShell on Windows using the same Adobe ZXPSignCmd dependency as Akuru-Windows. The build stages the shared conversion scripts and credit image from Akuru-Windows, signs the CEP package and tests the installer in an isolated folder. The Windows executable has no publisher signature.

Run node test.cjs after building and node ../Akuru-Windows/tests/conversion.cjs for conversion coverage. The host tests simulate Illustrator. For native tests use File > Scripts > Other Script and select illustrator-test.jsx after building. It creates a temporary document and writes build/illustrator-results.txt. Cursor tests supply native text ranges directly. Verify focus changes and undo separately with the installed panel.


