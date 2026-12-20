![Akuru Sinhala Type Tool for Windows and Mr.Graphic](../docs/akuru-mrgraphic.png)

# Akuru 1.5.1 for Windows

**Developed by M. Sahan Sithumina** · [GitHub](https://github.com/SahanSithumina) · [LinkedIn](https://www.linkedin.com/in/sahan-sithumina-6202903a8/)

[Download the PDF guide](../output/pdf/Akuru-Guide.pdf)

## Sinhala typing in Photoshop

Type Singlish or paste Sinhala Unicode, choose FM or ISI output, and insert the result into a Photoshop text layer. Conversion works offline. No fonts are bundled.

### Install and open Akuru

1. Save your work and close Photoshop and any older Akuru editor. Download and run **[Akuru-Setup.exe](https://github.com/SahanSithumina/akuru-sinhala-uxp/releases/download/v1.5.1/Akuru-Setup.exe)** and choose **Install Akuru**. Setup installs the panel for your Windows account.
2. Start Photoshop. Click the **අ** icon or choose **Window → Extensions (Legacy) → Akuru**. In Photoshop 2020, look under **Extensions**.
3. Dock Akuru beside Character or Glyphs. Drag the edge to resize it. Collapse it to keep only the icon visible.

### Set up your workspace

Photoshop can restore expanded panels at startup. To keep the canvas clear, collapse Akuru before saving your layout with **Window → Workspace → New Workspace**.

To update or remove Akuru, run setup again and choose **Repair / Update** or **Remove**. Restart Photoshop to apply changes. Upgrading removes old preview fonts from the plugin folder. Your Windows fonts stay unchanged.

### Compatibility and signing

For Windows x64 and Photoshop 2020 (21.0) or later with classic CEP extensions. Live cursor editing requires Microsoft Edge WebView2 Runtime. Install a licensed FM or ISI font in Windows for the canvas, then restart Photoshop.

Adobe’s ZXPSignCmd verifies the self-signed extension package. Windows may show an unknown publisher because the installer has no commercial Authenticode signature.

## Edit text on the canvas

Choose **Singlish** for phonetic typing or **Iskoola Pota** for Sinhala Unicode input. Choose **FM Fonts** or **ISI Fonts**. A Unicode preview still sends your chosen FM or ISI codes to Photoshop.

### Insert or replace a selection

1. With Photoshop’s Type tool, click between words or select text to replace. If the panel collapses, reopen it with the **අ** icon.
2. Wait for **Type cursor active · Synced**. This confirms Akuru received your draft. If you see **Keep a copy**, copy the input before ending the edit.
3. Enter the new words. To use only part of the output, highlight it in the preview. Click **Update current** and check the canvas before committing the edit.

> **Try it in an FM layer**<br>
> Put the cursor between සිංහල and අකුරු. Type `ganithaya` and click **Update current**. Leave a space on each side of ගණිතය.

### Replace a layer or add a new one

Finish the active Type edit first. Select one editable text layer and choose **Update current → Replace entire layer** to use the full conversion. Back up richly formatted text first.

**New text layer** creates an editable layer from the full output. It reuses the selected text layer’s font when possible. Otherwise Photoshop supplies the font.

### If the text does not appear

After switching apps, check that the intended words are still highlighted before replacing them. **Update current** uses the Windows clipboard and replaces its contents. If only the copy succeeded, check the canvas before pressing **Ctrl+V** at the intended cursor. If the green status is missing, finish the edit, open Akuru and click back into the text with the Type tool.

## Singlish reference

Capital letters can change the result. For example, `nda` gives ඳ while `nDa` gives ඬ. Use **?** in the panel for the typing guide.

| Type in Singlish | Sinhala result |
| --- | --- |
| sinhala akuru | සිංහල අකුරු |
| 2026 usas peLa | 2026 උසස් පෙළ |
| sanyuktha ganithaya | සංයුක්ත ගණිතය |
| vidhyaawa | විද්‍යාව |
| shreeNiya | ශ්‍රේණිය |
| prashna pathraya | ප්‍රශ්න පත්‍රය |
| aa · ae · ee · E | ආ · ඇ · ඊ · ඒ |
| nda · ndja · nga · nDa · mba | ඳ · ඦ · ඟ · ඬ · ඹ |

### Preview and copy

The preview updates as you type. **Convert** refreshes it. Scroll over the preview or drag the scrollbar. **Copy** uses the highlighted text or the whole preview if nothing is selected. Keep joined characters together.

### Save your own shortcuts

Click **+** to pin a glyph or short phrase. Click its tile to insert it at the input cursor. The red **×** removes a tile. The picker can restore the five defaults. Akuru saves shortcuts locally.

### Check the font before printing

Akuru looks for FM Malithi or Isi Agni first, then tries other known installed faces in the same family. If none loads, **Unicode preview** keeps the words readable. Copy and layer actions still use FM or ISI codes. If you see Roman letters or symbols on the canvas, select a matching font in Photoshop.

If a character such as ඞ is unavailable in ISI, try a compatible output and font, or place the original Unicode on a separate layer. Keep English on a separate layer when using legacy fonts. Akuru uses local rules and a small word list, so proofread the result. Use fonts you have permission to use.

## How the panel works

The green dot indicates local conversion. Keep one Photoshop version running at a time. An invisible listener tracks edits that begin before you open Akuru. The panel asks it to close once Photoshop sends the panel a direct event ending an edit.

### Inside the dock

Photoshop 2023 disables clicks in a standard CEP panel during a Type edit. Akuru listens for Type tool events. Its bundled **AkuruInput.exe** displays the same controls inside the dock using Microsoft Edge WebView2. Windows treats the input as a child of the dock. **Update current** returns focus to the canvas. The input hides when the dock collapses and has no separate launcher, title bar or taskbar entry.

Local process pipes synchronize drafts, selections and shortcuts. If Photoshop drops return messages, Akuru uses an AES-GCM encrypted temporary file under `%LOCALAPPDATA%\MrGraphic\Akuru`. The session key stays in memory. Akuru removes the file on receipt or normal close.

### Connection speed and memory

- The first connection can take a moment. The engine starts when a Type edit is active and the dock is visible. After 1.2 seconds with the dock collapsed, Akuru requests suspension.
- When you finish an edit, Akuru hides the controls and pauses the engine for up to 10 seconds. Another edit can reuse the draft, font and selection. The engine then exits if unused.
- At 80% physical memory use or higher, or below 1.5 GiB available, Akuru skips or ends the pause. The next edit starts a fresh engine. The regular dock remains available.

### Verification and source

Version 1.5.1 sends drafts in the background so a pause in Photoshop’s reads cannot block Akuru’s input thread. It keeps the editor active during nested tool changes. Isolated tests covered a stalled reader, repeated spaces, focus changes, font previews, reconnects, installation and 1,377 consonant and mark combinations. Earlier builds ran in Photoshop 24.2. Live verification of this fix is pending.

The installer targets `%APPDATA%\Adobe\CEP\extensions\lk.mrgraphic.akuru`. In the [MIT source](https://github.com/SahanSithumina/akuru-sinhala-uxp), open `Akuru-Windows`. Run `npm ci` and `npm test` with Node.js and Edge. After building, run `npm run perf` for three hidden input connections and one simulated memory-pressure run. Timings exclude Photoshop events and screen drawing.

**build.ps1** uses Git, the .NET Framework C# compiler, [Adobe ZXPSignCmd 4.1.3 x64](https://github.com/Adobe-CEP/CEP-Resources/tree/master/ZXPSignCMD) in `build` and Microsoft.Web.WebView2 1.0.2903.40 in `build/webview2`. It checks the Adobe tool and Microsoft DLL signatures, compiles the input component, signs and verifies the ZXP, and tests the installer before packaging.

[Adobe CEP](https://github.com/Adobe-CEP/CEP-Resources/blob/master/CEP_12.x/Documentation/CEP%2012%20HTML%20Extension%20Cookbook.md) · [Extension menus](https://helpx.adobe.com/photoshop/desktop/app-integrations/supported-plugins-and-extensions.html) · [Workspaces](https://helpx.adobe.com/photoshop/desktop/get-started/learn-the-basics/save-custom-workspaces.html) · [FM reference](https://www.gurulk.com/sinhala-unicode-converter/) · [ISI reference](https://isi.akasa.lk/)
