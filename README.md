![Akuru Sinhala Type Tool for Windows and Mr.Graphic](docs/akuru-mrgraphic.png)

# Akuru for Photoshop and Illustrator

[Windows downloads and setup guides](https://akuruapp.pages.dev/#download)

## Illustrator for Windows

[Download Akuru for Illustrator 0.2.0](https://github.com/SahanSithumina/akuru-sinhala-uxp/releases/download/illustrator-v0.2.0/Akuru-Illustrator-Setup.exe) · [Release notes and SHA-256](https://github.com/SahanSithumina/akuru-sinhala-uxp/releases/tag/illustrator-v0.2.0) · [Source and installation](Akuru-Illustrator/README.md)

Tested with Illustrator 2022. Close Illustrator, run the installer and reopen **Window → Extensions → Akuru Ai**. Create editable text, insert at the Type cursor or replace a selection. Install a compatible FM or ISI font separately. Windows may show an unknown publisher. Both panels can be installed together.

## Photoshop for Windows

Type **Singlish** or paste **Sinhala Unicode** directly into a dockable Photoshop panel. Preview the result, choose **FM Fonts** or **ISI Fonts** and insert it at the Type cursor. Conversion works offline.

**[Download Akuru 1.5.1 for Windows x64](https://github.com/SahanSithumina/akuru-sinhala-uxp/releases/download/v1.5.1/Akuru-Setup.exe)** · [ZIP with guide](https://github.com/SahanSithumina/akuru-sinhala-uxp/releases/download/v1.5.1/Akuru-1.5.1-Windows.zip) · [Checksums](https://github.com/SahanSithumina/akuru-sinhala-uxp/releases/download/v1.5.1/SHA256SUMS.txt) · [Release notes](https://github.com/SahanSithumina/akuru-sinhala-uxp/releases/tag/v1.5.1)

[PDF guide](output/pdf/Akuru-Guide.pdf) · [Typing reference and troubleshooting](Akuru-Windows/README.md) · [Build from source](CONTRIBUTING.md)

**Version 1.5.1** moves draft updates off the input thread to prevent a freeze when Photoshop pauses reading them. The fix passed isolated tests. Live verification in Photoshop is pending.

## Get started

1. Save your work and close Photoshop. Run **Akuru-Setup.exe** and choose **Install Akuru** or **Repair / Update**. Windows may show an unknown publisher. You can verify the installer with `Get-FileHash .\Akuru-Setup.exe -Algorithm SHA256` in PowerShell and compare it with the checksums above.
2. Start Photoshop and open **Window → Extensions (Legacy) → Akuru**. In Photoshop 2020, look under **Extensions**. Dock the **අ** icon beside Character or Glyphs.
3. Type `sinhala akuru` to preview **සිංහල අකුරු**. Choose **FM Fonts** or **ISI Fonts**. Click **New text layer** and apply a matching installed font to the layer.

For an active Type edit, place the cursor between words or highlight text on the canvas. Wait for **Type cursor active · Synced**, then choose **Update current**. Selecting part of the preview lets you insert just that part. Live insertion uses the Windows clipboard.

## Which font do I need?

<p>
  <img src="docs/fm-preview.png" width="31%" alt="FM output with installed FM Malithi">
  <img src="docs/isi-preview.png" width="31%" alt="ISI output with installed Isi Agni">
  <img src="docs/unicode-preview.png" width="31%" alt="ISI output with a Unicode preview when the ISI font is missing">
</p>

| Output | Preview in Akuru | Font to apply in Photoshop |
| --- | --- | --- |
| FM Fonts (default) | FM Malithi, another recognized FM font or Unicode | A compatible FM font, such as FM Malithi or FM Abhaya |
| ISI Fonts | Isi Agni, another recognized ISI font or Unicode | A compatible ISI font, such as Isi Agni |

**Unicode preview** keeps the words readable if Akuru cannot load a matching local font. Copy, Update current and New text layer still send the selected FM or ISI codes. If the canvas shows Latin letters or symbols, check the layer font. The preview face can differ from the final design.

Install fonts you have permission to use in Windows, then restart Photoshop. Akuru never installs, downloads or bundles fonts. Upgrading removes older bundled previews from the extension folder and leaves Windows fonts alone.

## Compatibility

- Windows x64, Photoshop 2020 (21.0) or later with classic CEP extensions enabled and [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/) for live cursor editing. This Windows edition uses CEP despite the historical repository name.
- The dock has been used with Photoshop 24.2 on a single display at 125% scaling. Other versions and mixed display scales remain unverified.
- Singlish uses local rules and a word list. Proofread before printing, especially when using unusual characters or fonts. Keep English on a separate text layer.

## Project

[Contribute and run tests](CONTRIBUTING.md) · [Changes](CHANGELOG.md) · [Roadmap](ROADMAP.md) · [Privacy](PRIVACY.md) · [Security](SECURITY.md)

Akuru is available under the [MIT license](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) for Microsoft components and font information.

**Developed by M. Sahan Sithumina** · [GitHub](https://github.com/SahanSithumina) · [LinkedIn](https://www.linkedin.com/in/sahan-sithumina-6202903a8/)
