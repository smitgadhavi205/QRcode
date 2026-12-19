# Editable QR poster templates

## User experience
- Make every existing QR theme open as a complete poster template rather than only a QR color preset.
- Provide editable offer title, subtitle, poster background, QR design/content, logo, and call-to-action.
- Show a live poster preview and let visitors download the composed poster as an image, while retaining QR-only exports.
- Keep poster state in the shared studio so it remains available across the app's routes.

## Technical details
- Add typed poster content/defaults for every theme and keep user-edited poster settings in `StudioProvider`.
- Add focused poster controls and render the poster preview beside existing QR controls.
- Compose poster PNGs in the browser from the current QR render and poster settings; do not add server services or dependencies.
- Add tests proving every theme receives complete poster defaults, then verify the generator and download flow in the browser.
- Record the shared poster-state architecture rule in `AGENTS.md`.
