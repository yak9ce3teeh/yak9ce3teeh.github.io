# Anime log playback

The public homepage uses one audio element for the selected track. The player requests audio only after a visitor opens a music entry. The season picker uses a year and season together, such as `2025-fall`.

## Files and hosting

- `index.html` contains the catalogue, artwork references, player controls and styles.
- `assets/home/anime.js` handles playback, switching, seeking and error recovery.
- `worker.mjs` streams allowlisted tracks from a dedicated private R2 bucket. This Worker deploys separately from GitHub Pages and the Paper Library service.

Use `data-song` on each track and match the values in the dropdown for shows with several songs. The Worker maps each approved identifier to an MP3 in the `tracks/v1/` prefix. Keep audio files outside Git and the Pages build. The browser has no download control. Direct address-bar navigation and explicit third-party origins are rejected, but listeners can still retain audio they receive. Only include recordings cleared for public playback.

## Verification

Run `node --test tools/home_music/test.mjs tools/home_music/library.test.mjs` from the repository root. Check a clean page load, click the note icon, play and seek, change the season, then try both tracks on the same show. Check for decoded audio and advancing playback time.

Deploy this Worker from this directory with `wrangler deploy --config wrangler.toml` after checking the target account and R2 binding. Keep the R2 bucket private. Publish the homepage after the new tracks are available.
