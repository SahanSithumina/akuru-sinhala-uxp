# Privacy in Akuru 1.5.0

Akuru converts text locally. The panel has no account, analytics, cloud transcription or remote font service. It checks known font names on your computer for previews. Photoshop, Windows and WebView2 have their own privacy settings.

- The panel saves pinned characters and phrases in local storage. Remove a tile with its red ×. Avoid pinning confidential client text.
- During an active Type edit, Akuru exchanges the draft, selection and shortcuts with its embedded Windows input through local pipes. If the return message fails, an AES-GCM encrypted temporary file under `%LOCALAPPDATA%\MrGraphic\Akuru` can carry this state. The key stays in memory. Akuru removes the file after receipt or normal shutdown. A crash may leave temporary data behind.
- **Copy** and insertion at the Type cursor replace the clipboard contents. Windows clipboard history, synchronization or other apps may retain a copy. Review those settings before handling confidential work.
- Photoshop documents, font installations, WebView2 profile data and clipboard history are separate from the extension files. Removing Akuru does not guarantee erasure of those records.

Use fictional text in public bug reports. See [Security](SECURITY.md) for private reports.
