![Akuru Sinhala Type Tool for Windows and Mr.Graphic](docs/akuru-mrgraphic.png)

# Akuru for Photoshop and Illustrator

Type `sinhala akuru` to preview **සිංහල අකුරු**, or paste Sinhala Unicode directly into your Adobe workspace. Both Akuru panels convert text offline, support FM and ISI fonts, and let you edit text at the Type cursor.

## Choose your Windows installer

| Adobe app | Download for Windows x64 | Watch | Verify |
| --- | --- | --- | --- |
| <img src="docs/akuru-illustrator.png" width="28" alt=""> **Illustrator** | [Akuru for Illustrator v0.2.0](https://github.com/SahanSithumina/akuru-sinhala-uxp/releases/download/illustrator-v0.2.0/Akuru-Illustrator-Setup.exe) | [Illustrator demo](https://akuruapp.pages.dev/#illustrator-demo) | [Release notes and SHA-256](https://github.com/SahanSithumina/akuru-sinhala-uxp/releases/tag/illustrator-v0.2.0) |
| <img src="docs/akuru-icon.webp" width="28" alt=""> **Photoshop** | [Akuru for Photoshop v1.5.1](https://github.com/SahanSithumina/akuru-sinhala-uxp/releases/download/v1.5.1/Akuru-Setup.exe) | [Photoshop demo](https://akuruapp.pages.dev/#demo) | [Release notes](https://github.com/SahanSithumina/akuru-sinhala-uxp/releases/tag/v1.5.1) · [SHA-256](https://github.com/SahanSithumina/akuru-sinhala-uxp/releases/download/v1.5.1/SHA256SUMS.txt) |

You can install both panels. Each has its own version number and installer. For browser-only conversion, [try the Sinhala playground](https://akuruapp.pages.dev/#playground).

Save your work, close the Adobe app and run its installer. Choose **Install Akuru** for a new installation or **Repair / Update** for an existing one. Windows may show an unknown publisher. To verify the file, run `Get-FileHash .\Akuru-Illustrator-Setup.exe -Algorithm SHA256` in PowerShell from the download folder and compare the result with the matching checksum above. For Photoshop, use `Akuru-Setup.exe`.

## Illustrator

Requires Illustrator 2022 or later with classic CEP extensions. Tested in Illustrator 2022.

1. Restart Illustrator and open **Window → Extensions → Akuru Ai**. Dock the orange **අ** icon beside your other panels.
2. Open a document. Type `aayuboowan` in Singlish mode and check the preview for **ආයුබෝවන්**.
3. Choose **FM Fonts** or **ISI Fonts**, then click **New text** to create editable text on the active artboard.

To insert text, click inside a word or line with the Type tool. Wait for **Cursor synced** and click **Insert at cursor**. To replace a few words, highlight them and click **Replace selection**. To replace an entire unlinked text object, select it with the Selection tool and confirm **Update text**.

If the cursor clears, click inside the text again. Typing in Akuru changes the preview until you choose an action.

[Illustrator setup and build instructions](Akuru-Illustrator/README.md) · [Illustrator source](Akuru-Illustrator/)

## Photoshop

Requires Photoshop 2020 or later with classic CEP extensions. Live cursor editing also requires [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/).

1. Restart Photoshop and open **Window → Extensions (Legacy) → Akuru**. In Photoshop 2020, look under **Extensions**.
2. Open a document. Type `aayuboowan` in Singlish mode and check the preview for **ආයුබෝවන්**.
3. Choose **FM Fonts** or **ISI Fonts**, then click **New text layer**. Apply a matching font to the layer.

To insert or replace text, place the Type cursor between words or highlight text on the canvas. Wait for **Type cursor active · Synced** and click **Update current**. This action uses the Windows clipboard.

[Photoshop typing reference and troubleshooting](Akuru-Windows/README.md) · [PDF guide](output/pdf/Akuru-Guide.pdf) · [ZIP with guide](https://github.com/SahanSithumina/akuru-sinhala-uxp/releases/download/v1.5.1/Akuru-1.5.1-Windows.zip) · [Photoshop source](Akuru-Windows/)

## Fonts and previews in both apps

**Neither installer includes or downloads fonts.** Install a compatible font you have permission to use, then restart the Adobe app.

<p>
  <img src="docs/fm-preview.png" width="31%" alt="FM output with installed FM Malithi">
  <img src="docs/isi-preview.png" width="31%" alt="ISI output with installed Isi Agni">
  <img src="docs/unicode-preview.png" width="31%" alt="ISI output with a Unicode preview when the ISI font is missing">
</p>

| Output | Preview in Akuru | Font to apply in either app |
| --- | --- | --- |
| FM Fonts (default) | FM Malithi, another recognized FM font or Unicode | A compatible FM font, such as FM Malithi or FM Abhaya |
| ISI Fonts | Isi Agni, another recognized ISI font or Unicode | A compatible ISI font, such as Isi Agni |

If Akuru cannot find a compatible local font, **Unicode preview** keeps the text readable. Copy and text actions still send the selected FM or ISI codes. If your document shows Latin letters or symbols, select the text and apply a font from the matching family.

Both panels let you select just part of the preview for inline insertion. Keep English in a separate text object or layer, and proofread Singlish conversions before printing.

## Project

[Contribute and run tests](CONTRIBUTING.md) · [Changes](CHANGELOG.md) · [Roadmap](ROADMAP.md) · [Privacy](PRIVACY.md) · [Security](SECURITY.md)

Akuru is available under the [MIT license](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) for Microsoft components and font information.

**Developed by M. Sahan Sithumina** · [GitHub](https://github.com/SahanSithumina) · [LinkedIn](https://www.linkedin.com/in/sahan-sithumina-6202903a8/)
