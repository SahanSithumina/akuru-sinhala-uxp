# Akuru website

GitHub Pages serves `main` from `/docs`. Open `docs/index.html` to preview locally. The site has no runtime dependencies or build step. For clipboard testing use localhost or HTTPS.

## Cloudflare

The primary address is [akuruapp.pages.dev](https://akuruapp.pages.dev/). The Cloudflare Pages project `akuruapp` uses Direct Upload with production branch `main`. GitHub Pages updates on push. Cloudflare Pages needs a separate deployment.

To publish an update, export the committed site with `git archive --format=zip --output=akuruapp.zip HEAD:docs`. In Cloudflare Workers & Pages, open the existing `akuruapp` project, create a production deployment and upload the ZIP. Verify the download count and Sinhala playground at the primary address after deployment.

### Previous Workers address

[The original Cloudflare site](https://akuru.akuru.workers.dev/) uses the static Worker named `akuru` on the account's `akuru.workers.dev` subdomain. It remains a separate deployment.

To update Cloudflare, export only the tracked site files with `git archive --format=zip --output=tmp/akuru-site.zip HEAD:docs`. Extract the ZIP into a fresh `akuru/public` staging folder outside the repository. From the lowercase `akuru` directory, run `cf deploy ./public --dry-run` with the Cloudflare CLI and check that the generated Worker name is `akuru`. Select the same account and run `cf deploy ./public` using a profile with Worker deployment permissions. Verify the homepage, download dialog and typing playground over HTTPS.

## Updating a release

The homepage and download dialog use GitHub's public release asset totals. The counter includes Akuru-Setup.exe, Akuru-Illustrator-Setup.exe and versioned Windows ZIP files across releases, including repeat downloads. When publishing a new release, refresh the dated fallback in `docs/site.js` and the matching HTML total. If package names change, update the file filter as well.

1. Check the published assets on GitHub. Update the version, links and compatibility copy in `docs/index.html` and `docs/site.js`. Only mark an app available after verifying its download and instructions.
2. Edit the installers map and app list at the top of `docs/site.js`. Keep each app ID stable so links such as `#guide/photoshop` still work. Missing status defaults to Planned.
3. When the plugin conversion engine changes, run the following from the repository root in PowerShell. These two copies let Pages serve the same local engine without exposing the entire repository as a website.

```powershell
node Akuru-Windows/tests/conversion.cjs
Copy-Item Akuru-Windows/panel/singlish.js,Akuru-Windows/panel/legacy.js docs/engine
```

Test the mobile menu, Sinhala output for `sinhala akuru`, copying all three formats, search, filters, guide links and download links before publishing.

## Artwork and fonts

The small footer logo is the supplied transparent Mr. Graphic artwork with its outer padding trimmed. The intro is visible from the initial HTML paint on every page load, including refreshes. The Akuru icon is the Photoshop panel artwork from Design UI/icon.webp. Visitors can replay it from the footer or disable decorative motion using their system preferences.

### Photoshop walkthrough

The canvas in `docs/preview.js` animates a simulated Photoshop document using snapshots of the Windows panel, with the real Singlish conversion and FM output. It runs in view and pauses offscreen. Click the canvas or focus it and press Space to pause or resume. With reduced motion, the still preview remains until activated.

To regenerate the workspace sprite sheet on Windows, install a licensed FM Malithi font locally, make Chrome available, and install Playwright and Sharp for Node. Run `node tools/walkthrough/render.cjs` from the project root. The script writes `docs/workspace.webp` and `docs/workspace.js`. Check pointer positions and update the still preview if the layout changes.

### Hero

The three web fonts are distributed under the OFL licenses in `docs/fonts`. These serve the site interface and Unicode preview only.

The hero image in `docs/akuru.webp` was generated with the built-in image tool using `Akuru-Windows/panel/assets/brand.png` as the shape reference. It was compressed to WebP for the site. The generation prompt follows.

> Create one spectacular premium typographic sculpture for the hero of a designer's website. Square image. Reproduce the exact shape and topology of the dark Sinhala letter "අ" in the provided small icon reference as a SINGLE floating large 3D glyph, REMOVE the blue square completely. Keep the same orientation as the reference, absolutely accurate stem, small loop on the upper right and big closed bowl on the lower left. Render as a thick, softly rounded, luxurious iridescent liquid chrome glass solid with sweeping polished silver mirror highlights, glowing lilac, deep ultramarine violet, small pastel peach and electric cyan iridescent reflections in dark studio lighting. Rich flowing optical caustics and crisp fine chromatic dispersion in the edges. Front view with just a slight perspective turn to reveal the extruded sides and a very subtle counterclockwise tilt. Elegantly floating in pure pitch BLACK void background extending to all corners, no ground, no border, no particles, no shadows on background. Center the single glyph, fills 78 percent of image height with generous black margins. No other letters, no text, no logo tile, no extra elements. Octane render macro photography, extremely high-end art direction.

The glass glyphs in `docs/ku.webp` and `docs/ru.webp` were generated with the built-in image tool using a shape reference typeset in Noto Sans Sinhala and the existing glass අ artwork. The generation prompt follows.

> Render a matched pair of luxurious iridescent glass chrome Sinhala glyphs on a pure black background in a landscape 2:1 composition. The FIRST image is a precise shape template. Trace the two white Sinhala glyphs කු and රු EXACTLY, with their precise stroke paths, curves, junctions, small hooks, holes, open ends and spacing. The second image of the single purple glass letter is ONLY a material, lighting and style reference. Do not show the glyph in that second image. Recreate the first image's white glyphs as thick rounded dimensional liquid glass chrome sculptures with the second image's rich violet, glowing lilac, dark indigo, mirror silver, peach, and cyan shimmering reflected light and optical dispersion. Highly polished curved edges. Front view. Keep both distinct and fully visible, occupying ~70% of frame height each, centered respectively in the left and right halves of a completely black canvas, with a wide gap of empty pure black in the center for separating them. No shadow, no base, no other text, no border.

### Illustrator walkthrough

The Illustrator example at #illustrator-demo shares the Photoshop canvas player. The workspace and travel poster are drawn in docs/illustrator.js. The panel frames and rendered greeting are captured locally from the Windows build. No FM font file is published.

To refresh docs/ai-panel.webp, build Akuru-Illustrator first. Use Windows with Edge, Playwright and a licensed FM Malithi installed. From the repository root run `node tools/walkthrough/illustrator.cjs`. Verify the input, preview and New text button positions after panel layout changes.
