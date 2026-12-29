# SulavS logo assets

This folder is the source of truth for the SulavS master identity. The matching
files under `public/brand/01_Logo/` are the web-served copies.

## Approved master artwork

- `sulavs-horizontal-uploaded.svg` / `.png` — primary horizontal lockup.
- `sulavs-stacked-uploaded.svg` / `.png` — stacked lockup for narrow spaces.
- `sulavs-logo-horizontal.svg` / `.png` and `sulavs-logo-stacked.svg` / `.png` —
  compatibility aliases of the approved uploaded lockups.
- `sulavs-app-icon.svg` / `sulavs-app-icon-512.png` — square app/favicon mark.
- `sulavs-knockout-mark.svg` — white mark for dark backgrounds.
- `SubBrands/` — approved Learn With Sulav, Agent Hub, Client Portal and Store marks.

Monochrome horizontal and stacked SVG exports are provided in `navy`, `blue`,
`white` and `black` variants. The full-color lockups remain the defaults.

## Web exports

- `sulavs-icon-16.png` and `sulavs-icon-32.png` — browser favicon fallbacks.
- `sulavs-icon-180.png` — Apple touch icon.
- `sulavs-icon-192.png` and `sulavs-icon-512.png` — PWA install icons.
- `sulavs-icon.svg` — compatibility alias for the app icon.
- `sulavs-mark-navy.svg`, `sulavs-mark-blue.svg` and `sulavs-mark-black.svg` —
  monochrome icon marks for approved colorway previews.

The PNG icon exports are generated from `sulavs-app-icon-512.png`; do not
recreate or recolor the master artwork. Keep source and `public/brand/01_Logo/`
exports in sync when replacing approved files.

## Usage

- Use the horizontal lockup for site headers and wide layouts.
- Use the stacked lockup when the available space is narrow or square.
- Use the app icon for browser tabs, home-screen installation and compact app marks.
- Use the knockout mark only on a dark, sufficiently contrasting background.
- Preserve the artwork's aspect ratio and transparent margins; do not stretch,
  add effects, or place the full-color lockups on a busy background.
