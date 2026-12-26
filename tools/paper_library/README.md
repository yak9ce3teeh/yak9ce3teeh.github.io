# Paper Library development

[Paper Library](https://yak9ce3teeh.github.io/papers/) is the signed-in library under the personal homepage. GitHub Pages serves the website. A TypeScript Worker provides accounts, spaces, the catalogue, file upload, reading capture, and DeepSeek translation. D1 stores records and R2 stores uploaded documents. The browser reader uses PDF.js for PDFs and the Zotero add-on supports optional local synchronization.

## Source map

| Task | Start here |
| --- | --- |
| Account screens and library layout | [`frontend/index.tsx`](frontend/index.tsx), [`frontend/library.tsx`](frontend/library.tsx), [`frontend/style.css`](frontend/style.css) |
| Catalogue filters and Add Readings | [`frontend/catalogue.tsx`](frontend/catalogue.tsx), [`frontend/reading-dialog.tsx`](frontend/reading-dialog.tsx), [`frontend/reading-source.ts`](frontend/reading-source.ts) |
| PDF, DOCX, web views, notes, and translation UI | [`papers/reader/`](../../papers/reader) |
| API, D1 schema, and R2 integration | [`service/worker.ts`](service/worker.ts), [`service/app/api/`](service/app/api), [`service/lib/`](service/lib), [`service/migrations/`](service/migrations) |
| Zotero add-on and browser integration | [`zotero/zotero-addon/`](zotero/zotero-addon), [`papers/add/integrations/zotero.mjs`](../../papers/add/integrations/zotero.mjs) |
| Pages build and staging | [`package_site.py`](../paper_add/package_site.py), [Pages workflow](../../.github/workflows/pages.yml) |

Edit the React source in `frontend/` and regenerate its published assets with `npm run release`. The reader under `papers/reader/` is edited directly. For changes to keyword suggestions, keep [`frontend/public/keywords.mjs`](frontend/public/keywords.mjs) and [`service/public/keywords.mjs`](service/public/keywords.mjs) in sync. Live keyword vocabulary comes from the signed-in account's selected space. The scripts under [`tools/paper_add/`](../paper_add) support the earlier offline ingestion workflow.

## Build and test from a fresh clone

Use Git, Node.js 24, and Python 3.12. Run these commands from the repository root after cloning. Windows PowerShell users can use `npm.cmd` in place of `npm`.

```sh
git clone https://github.com/yak9ce3teeh/yak9ce3teeh.github.io.git
cd yak9ce3teeh.github.io
npm --prefix tools/paper_library/frontend ci
npm --prefix tools/paper_library/service ci
npm --prefix tools/paper_library/frontend test
npm --prefix tools/paper_library/service test
node tools/paper_library/zotero/test_addon.cjs
npm --prefix tools/paper_library/frontend run build
python tools/paper_library/zotero/package_addon.py
```

The frontend build writes to `frontend/dist/`. The add-on packager writes an XPI and matching update manifest to `zotero/dist/`. The test suites use synthetic data and service fixtures. A Cloudflare account, DeepSeek key, production library, and Zotero installation are optional for these checks. Test native Zotero behavior with a Zotero 10 profile when changing the add-on.

## Run the local website and API

From the repository root, build the frontend as above. In a terminal, apply the local D1 schema and start the Worker.

```sh
cd tools/paper_library/service
npm exec -- wrangler d1 migrations apply paper-library-local --local --config wrangler.dev.toml
npm exec -- wrangler dev --local --config wrangler.dev.toml
```

In another terminal at the repository root, run `python tools/paper_library/preview.py` and open [the local library](http://127.0.0.1:8000/papers/). The preview uses a fresh copy of the Pages files with the current frontend build and local Worker. Rebuild and restart the preview after frontend or reader edits.

To test uploads and the catalogue, sign up as `reader-dev` with a test password. Then run the following command from `tools/paper_library/service` and reload the library. The SQL attaches the local R2-backed test space to that account.

```sh
npm exec -- wrangler d1 execute paper-library-local --local --config wrangler.dev.toml --file test/attach-local-space.sql
```

Use disposable files and the local account when testing. Live DeepSeek translation is owner-only. The route tests cover translation with a mock provider.

## Check the library and reader

- Sign up in a clean browser profile. Check that private reader links return to the requested material after login and that logging out clears the view. Test with two different accounts and spaces.
- Try an arXiv ID, a local paper, a linked blog, a DOCX and a technical report. Include a multi-page PDF over 25 MiB. Check the title, date policy, keywords, duplicate response, storage usage and downloaded file checksum.
- Exercise search, all material tabs, filters and sorting. Open a result, add a local draft, reload, and verify that returning to the library keeps the selected filters. Check wide and narrow viewports. Web projections only support selection and translation.
- The browser requests catalogue pages with `limit` and `before`. Filters apply to the entire selected space. Browser note counts include local edits after opening the material in this reader.
- File uploads accept PDFs up to 90 MiB and DOCX files up to 25 MiB. PDF downloads from remote links during import retain the 25 MiB limit. For larger reports use the file picker. The upload helper in [pdf-upload.ts](frontend/pdf-upload.ts) streams large PDFs as raw request bodies. [material-store.ts](service/lib/material-store.ts) checks the PDF signature, length and digest before creating a record. Deploy the Worker before releasing a client that uses this path.
- The sign-in page uses the original lakeside illustration. The library offers three scenes in [landscape.tsx](frontend/landscape.tsx) and remembers the choice in this browser. The two upload dialogs use distinct panoramas. Keep each WebP in the Pages allowlist.
- [intake.mjs](frontend/intake.mjs) detects PDF and DOCX signatures, extracts Word headings, proposes categories and canonicalizes keywords. [pdf-upload.ts](frontend/pdf-upload.ts) checks for an identical PDF in the selected space before transferring it. The service remains authoritative for duplicate detection. A link preview fetches the source without adding a record. Check manual overrides and stale responses when testing new inputs.
- Run `npm --prefix tools/paper_library/frontend test` to check the intake helpers. For browser testing, use the local Worker and a test space. Verify a renamed file, a malformed file, a large PDF, a Word file, a web address and a repeated PDF. Repeat at phone width and verify that the save action stays visible.

## Classification and search

The shared category list lives in `service/lib/categories.json`. Custom areas and topics are stored on the material and offered again in the same space while they are in use. The public categories route only returns the defaults. Both the intake and editing forms accept an **Add area** or **Add topic** choice. Edits use the original category and keyword array as optimistic concurrency checks. Never put a user's metadata in a public test fixture.

Canonical labels and aliases are in both copies of `public/keywords.mjs`. Run the frontend tests to enforce parity. Search supports acronyms, full names and Chinese aliases. Dated archive copies with matching titles and material types appear together. Their PDF, draft and Zotero identities stay independent.

## Working with notes

The reader's [note tools](../../papers/reader/note-tools.js) sync each signed-in user's notes to the document's space. Apply `service/migrations/0005_reader_notes.sql` before deploying the Worker. D1 tracks the revision and R2 holds private HTML and images. Each note can hold 6 MiB. The browser queues edits offline, saves automatically after typing and checks for updates on focus and every 30 seconds while visible. **Save** or Ctrl+S flushes changes. A simultaneous edit creates a conflict copy.

Use **New note** to keep several named notes per document. **+ Insert** adds a heading-based table of contents, tables, code and other blocks. Tab and Shift+Tab change first-line indentation, list nesting or the active table cell. Ctrl+Enter exits a table or block. Paste supports structured HTML, tab-separated rows and common Markdown blocks.

Select text in a PDF or Word reading and use **Add to note** to append an excerpt. **Clip PDF** draws a rectangle on a single rendered PDF canvas. This needs no screen capture access. Press Esc to cancel. Images can also be pasted, dropped or added with **Image**. Web projections remain read-only.

Images are re-encoded locally, with a 16 MiB input limit and a combined encoded budget of about 2.8 MB per document. The Zotero bridge cannot create embedded image attachments. A note containing a new inline bitmap syncs to the private cloud space and is excluded from the Zotero batch. **Export HTML** saves the active note with embedded images. The JSON draft transfer still supports moving drafts to another browser. Do not publish these exports.

Test in a development space by copying selected PDF text, appending an excerpt, clipping a figure, pasting an image, switching notes and reloading. Verify that the image decodes, the page link navigates, HTML export contains the images and local changes are isolated from other accounts.

## Submit and publish changes

1. Open a feature branch. Run the relevant tests and use the local preview for UI changes.
2. For React changes, run `npm --prefix tools/paper_library/frontend run release` to refresh `papers/index.html` and the corresponding `papers/add/` assets. Commit the source and its generated files together.
3. For Zotero add-on changes, bump the manifest version and run `python tools/paper_library/zotero/package_addon.py --release`. Commit the source, XPI, and update manifest together.
4. Open a pull request and describe the tests you ran. On merge to `main`, [GitHub Actions](../../.github/workflows/pages.yml) publishes the static files using the Pages allowlist. Verify the deployment in [Actions](https://github.com/yak9ce3teeh/yak9ce3teeh.github.io/actions).

Cloudflare deployment is a separate owner operation. From `service/`, use an owner-provided `wrangler.toml` based on [`wrangler.template.toml`](service/wrangler.template.toml). Confirm the Worker and D1/R2 targets. For a schema change, have the owner review and apply the new migration to the intended database, then deploy the Worker with `npm exec -- wrangler deploy --config wrangler.toml`. [Cloudflare D1 commands](https://developers.cloudflare.com/d1/wrangler-commands/)

The Worker reads production secrets from Cloudflare. `DEEPSEEK_API_KEY` enables translation, `SPACE_ENCRYPTION_KEY` protects external R2 credentials, and `LIBRARY_ACCESS_KEY` is for legacy owner access. Keep credentials, local state, production Wrangler bindings, account exports, PDF collections, and reading notes out of this public Git repository. [Cloudflare Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/)

The hosted browser client pins the production Worker origin and the Worker allows the production site origin. A separately hosted fork needs its own pair of origins and Cloudflare bindings. The Zotero add-on also pins the hosted site origin and update URL.

### Following references in the reader

Click an underlined reference, figure or table in the PDF to jump to it. Use **Back to p. …** to return to the same reading position. Alt+Left and Alt+Right move through the reader's jump history. Dragging across a link still selects text for annotations and translation.

The reader resolves internal PDF link destinations first. When links are missing, it matches printed labels and author–year citations against text in the same PDF. Scanned pages need a text layer for this fallback. The in-memory index is built on demand and discarded when the paper closes. No paper text is sent to a search service.

To check a release, try both a PDF with embedded links and one without them. Follow a grouped citation in a two-column paper and a figure on a different page, then check Back, zoom, rotation and drag selection. The Pages allowlist must include all three reference modules.

### Figures, formulas and formatting

- **Pick image** detects PDF image placements. Hover, then click. Hold Shift for a surrounding panel or layout where detected. **Clip PDF** handles arbitrary crops. **Quote layout** preserves a single-page selection as a local image.
- **Formula** accepts display and inline TeX. **Pipeline** preserves whitespace. Double-click to edit. Zotero note HTML stores formulas as `pre.math` or `span.math` with delimiters. KaTeX is built locally by `npm run release`. The editor renders MathML without writing renderer markup into saved notes. HTML exports include MathML and embedded bitmaps.
- Select text inside an editable note and right-click the selection (or press Shift+F10) to change the font, size (8–48 pt), color, highlighting and character styles. **Clear** removes character formatting. **More formatting…** keeps the selection and opens the full toolbar. Esc dismisses the popup. Shift+right-click leaves the browser menu available.
- **Format** controls fonts, paragraph alignment, spacing, indentation, page breaks and printing. The reader allows only a narrow set of text styles. When testing, reload a mixed note, check source links, and inspect the HTML export. Test both a single embedded image and a composite figure while zoomed.
