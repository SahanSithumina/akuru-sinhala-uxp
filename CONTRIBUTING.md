# Contributing to Akuru

## Report a typing problem

Open a [bug report](https://github.com/SahanSithumina/akuru-sinhala-uxp/issues/new/choose) with the smallest sample that reproduces it. Include your input mode, exact input, expected Sinhala, selected output, panel preview label and the full name of the font applied in Photoshop. Distinguish a wrong Singlish spelling from a wrong glyph in an otherwise correct word. Use fictional text and crop private details from screenshots.

Please keep font binaries, client artwork, personal settings, credentials, signing keys and build outputs out of pull requests. See [Security](SECURITY.md) for sensitive reports.

## Run the tests

Use Windows x64, Git, PowerShell 7, Node.js 20 or newer with npm, and Microsoft Edge. Start in the root of a checkout.

```powershell
Set-Location Akuru-Windows
npm ci
npm test
```

The conversion suite checks Singlish, legacy mappings and vowel combinations. The UI and font tests use installed Edge through Playwright and simulate the Photoshop bridge. They test missing and installed font paths without installing any fonts. Screenshots go under `build`. Use fonts you have permission to use for visual checks.

## Build the Windows installer

From `Akuru-Windows`, create `build` if necessary. Use a Windows installation with the .NET Framework 4.x 64-bit compiler at `%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe`.

1. Obtain [Adobe ZXPSignCmd 4.1.3 x64](https://github.com/Adobe-CEP/CEP-Resources/tree/master/ZXPSignCMD) and place the executable at `build\ZXPSignCmd.exe`. The script checks the Git blob ID against the pinned version.
2. Extract [Microsoft.Web.WebView2 1.0.2903.40](https://www.nuget.org/packages/Microsoft.Web.WebView2/1.0.2903.40) into `build\webview2`. A NuGet package is a ZIP archive. Keep the original layout, with `LICENSE.txt`, `lib\net462` and `runtimes\win-x64\native` directly under that folder.
3. Run the following commands from the same directory.

```powershell
.\build.ps1
npm run perf
```

The script checks Microsoft signatures, compiles the docked input, signs and verifies a CEP archive with a temporary self-signed certificate, and tests setup in an isolated directory. It creates `Akuru-Setup.exe` without installing the panel. A new certificate per build means hashes will differ. The optional performance test uses a hidden WebView2 host and needs the [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/). It measures reconnects and simulated memory pressure independently of Photoshop.

## Where to make changes

- `panel/singlish.js` handles phonetic input. Add phrase tests in `tests/conversion.cjs`.
- `panel/legacy.js` maps Sinhala to FM and ISI codes. The first cell is the base, followed by optional forms for ් ි ී ු ූ ා. A dash uses the shared rule. Check the result in a matching font.
- `panel/panel.js` handles preview detection and output selection. Keep the Unicode fallback independent of the legacy output. Add full and partial selection tests in `tests/fonts.cjs`.
- `panel/host.jsx` edits layers. The CEP event listener and `installer/PanelInput.cs` support the active Type cursor.
- `installer/Setup.cs` handles installation, repair and removal. Keep the package allowlist in `build.ps1` up to date.

## Before submitting

Run the relevant tests. For Photoshop changes, test a disposable document and record the Photoshop version and display scale. Try opening the dock during a Type edit, inserting between two words, replacing a selection, creating a layer and reopening the dock. Mention what you could verify. Submit only work you can contribute under the [MIT license](LICENSE).
