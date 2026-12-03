# DREAM HOUSE — Fayoum Real Estate

## GitHub Pages deployment
All website files are located in the repository root. Upload the contents of this folder (not the enclosing ZIP folder) to the root of your GitHub repository.

1. Create/open your GitHub repository.
2. Choose **Add file → Upload files**.
3. Upload all files in this folder, preserving their names.
4. Commit the changes.
5. In **Settings → Pages**, select **Deploy from a branch**, choose `main` and `/ (root)`, then save.

Open `index.html` locally or use GitHub Pages after deployment.

## Project files
- `index.html` — application page
- `styles.css` — website styles and unified DREAM HOUSE visual identity
- `app.js` — application logic
- `pdf-engine.js` — PDF catalog generation
- `imported-data.js` — imported property records
- `supabase.sql` — database schema
- `excel-import.sql` — imported Excel records for Supabase

## Existing data
The original imported property data and SQL files are preserved from the supplied project. The website's existing local-browser data behavior is unchanged.

## Supabase
If using Supabase, run `supabase.sql` first, then `excel-import.sql` in the Supabase SQL editor. Do not run the import repeatedly unless you intend to re-import those records.

## Notes
- The login credentials and application behavior remain as defined in the supplied source files.
- This package contains the complete set of files present in the supplied project archive; no external asset folder was included in that archive.

## PDF catalog layout
Property exports use a clean white A4 layout with six listings per page (two columns × three rows), read right-to-left, with compact branding and lavender accents. The oversized promotional cover/title block has been removed. Client reports remain three records per page.


## PDF palette update

The PDF catalog uses the three requested DREAM HOUSE colors with clear roles: sage green `#B5B86E` for the main identity/header, light purple `#C8A6D0` for area labels and supporting chips, and burgundy `#9E1236` for prices and key accents. Neutral white/warm-gray surfaces and dark text preserve readability.
