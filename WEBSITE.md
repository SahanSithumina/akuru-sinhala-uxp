# Akuru website

GitHub Pages serves `main` from `/docs`. Open `docs/index.html` to preview locally. The site has no runtime dependencies or build step. For clipboard testing use localhost or HTTPS.

## Updating a release

1. Check the published assets on GitHub. Update the version, links and compatibility copy in `docs/index.html` and `docs/site.js`. Only mark an app available after verifying its download and instructions.
2. Edit the app list at the top of `docs/site.js`. Keep each app ID stable so links such as `#guide/photoshop` still work. Missing status defaults to Planned.
3. When the plugin conversion engine changes, run the following from the repository root in PowerShell. These two copies let Pages serve the same local engine without exposing the entire repository as a website.

```powershell
node Akuru-Windows/tests/conversion.cjs
Copy-Item Akuru-Windows/panel/singlish.js,Akuru-Windows/panel/legacy.js docs/engine
```

Test the mobile menu, Sinhala output for `sinhala akuru`, copying all three formats, search, filters, guide links and download links before publishing.

## Artwork and fonts

The small footer logo is the supplied transparent Mr. Graphic artwork with its outer padding trimmed. The intro plays once per tab on a fresh home page visit. Visitors can replay it from the footer or disable decorative motion using their system preferences.

### Photoshop walkthrough

The silent 14-second MP4 combines the Windows plugin UI and real Singlish conversion with a simulated Photoshop workspace. The renderer intercepts the new layer request and places its FM output on an original illustrated poster. No fonts are embedded in the video file.

To regenerate the video on Windows, install a licensed FM Malithi font locally, make Chrome and FFmpeg with libx264 available, and install Playwright for Node. Run `node tools/walkthrough/render.cjs` from the project root. The script writes the MP4 and WebP poster to `docs`. Set `FFMPEG` to the encoder path if needed. Check the pointer positions and chapter times after panel layout changes.

### Hero

The three web fonts are distributed under the OFL licenses in `docs/fonts`. These serve the site interface and Unicode preview only.

The hero image in `docs/akuru.webp` was generated with the built-in image tool using `Akuru-Windows/panel/assets/brand.png` as the shape reference. It was compressed to WebP for the site. The generation prompt follows.

> Create one spectacular premium typographic sculpture for the hero of a designer's website. Square image. Reproduce the exact shape and topology of the dark Sinhala letter "අ" in the provided small icon reference as a SINGLE floating large 3D glyph, REMOVE the blue square completely. Keep the same orientation as the reference, absolutely accurate stem, small loop on the upper right and big closed bowl on the lower left. Render as a thick, softly rounded, luxurious iridescent liquid chrome glass solid with sweeping polished silver mirror highlights, glowing lilac, deep ultramarine violet, small pastel peach and electric cyan iridescent reflections in dark studio lighting. Rich flowing optical caustics and crisp fine chromatic dispersion in the edges. Front view with just a slight perspective turn to reveal the extruded sides and a very subtle counterclockwise tilt. Elegantly floating in pure pitch BLACK void background extending to all corners, no ground, no border, no particles, no shadows on background. Center the single glyph, fills 78 percent of image height with generous black margins. No other letters, no text, no logo tile, no extra elements. Octane render macro photography, extremely high-end art direction.
