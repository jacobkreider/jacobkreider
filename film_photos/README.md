# film_photos

Images for the Film Photography gallery (`film.html`, `film/roll-NN.html` and
`film/favorites.html`).

Favorites live in one place: the Favorites grid on `film.html`. `film/favorites.html` has no
cards of its own; `js/film-favorites.js` copies them from `film.html` when the page loads, so
adding or removing a favorite on `film.html` updates both.

## Layout

```
film_photos/
├── full/           full-size JPEGs (~1800 px on the long side, quality 82), loaded only in the lightbox
├── thumbs/         thumbnails (440 px wide, quality 80), loaded by the grids
├── manifest.json   record of what tools/add-photos.py has imported (don't edit by hand)
├── import-options.json   per-zip settings: entries to skip, roll prefix (edit by hand)
├── crosswalks/     one CSV per roll: site filename ↔ zip entry ↔ frame (edit by hand)
└── README.md       this file
```

Only these resized copies go in git. Never commit original scans or camera files.

`placeholder-01.jpg` (in both `full/` and `thumbs/`) is the charcoal "PLACEHOLDER" frame
used by the sample card in `film/roll-template.html`. Keep it while the template uses it.

## manifest.json

`tools/add-photos.py` writes this file so it never processes the same photo twice. For
each zip it imports from, it maps every zip entry name to:

- `name`: the output filename (without `.jpg`) in `full/` and `thumbs/`
- `crc32` and `size`: taken from the zip's index, used to spot edited photos

It is committed to git. **Don't edit it by hand.** To re-import a photo from scratch, delete
its two JPEGs; the script regenerates missing files on the next run.

## import-options.json

Hand-edited, per zip. `skip` lists zip entries never to import, for example a raw scan that
already has an edited copy (`~2`) in the zip:

```json
{
  "2026_Favorite_Film.zip": {
    "skip": ["2026 Favorite Film/009377470028.jpg"]
  }
}
```

A zip can also set `prefix`, which names its new photos by roll and frame instead of by
scan filename. The last two digits of a lab scan number are the frame, and the `~2` edit
suffix is dropped:

```json
{
  "2026_Film_-_November_Ektapan_400.zip": { "prefix": "roll-08" }
}
```

`005154420025~2.jpg` becomes `roll-08-25.jpg`. If two versions of one frame are both
imported, the second gets `-2` (`roll-08-25-2.jpg`); add the one you don't want to `skip`.
The prefix only affects photos imported after it's set; names already in the manifest stay.

Adding an already-imported entry to `skip` leaves its files in place; delete them by hand.
Removing an entry from `skip` imports it on the next run. Photos are turned upright from
their EXIF orientation automatically, so a scan that looks sideways in some viewers is
usually fine.

## Adding photos

1. Add the photos to `~/Downloads/2026_Favorite_Film.zip`. Don't rename entries that are
   already in the zip: the manifest keys on the entry name.
2. From the repo root, run:

   ```
   python3 tools/add-photos.py
   ```

   Add `--dry-run` to see what would happen without writing anything, or
   `--zip ~/Downloads/2027_Favorite_Film.zip` to import a different zip.
   Resizing needs ImageMagick (`sudo apt install imagemagick`; the script tells you if it's
   missing).
3. The script prints the new filenames. For each one, copy a
   `<figure class="photo-card">…</figure>` block into the roll's page (and into the
   Favorites grid on `film.html` if it's a favorite), then set the filename, frame label and
   the film-and-year-month caption (for example `Kodak Portra 400 · 2026-10`).
4. Commit `film_photos/` (including `manifest.json`) along with the HTML changes, then push.

What the script does on each run:

- entries already in the manifest with the same CRC-32 and size are **skipped**
- an entry whose CRC-32 or size changed (you replaced a photo with an edited version) is
  **reprocessed** under the same name, and reported as changed
- an entry that has gone from the zip is **only reported**; its files stay here until you
  delete them by hand (and remove its card from the page)
- if a known entry's output files are missing, they are **regenerated**
- two entries that would get the same name get `-2`, `-3`, … appended
- entries in `import-options.json`'s `skip` list are left out

It never modifies the zip or anything else in `~/Downloads`, and never edits HTML.

### Worked example

You've already imported 50 photos and add three more to the zip:

```
$ python3 tools/add-photos.py
3 new, 50 skipped, 0 changed, 0 missing from zip

New photos:
  img-0101.jpg
  img-0102.jpg
  img-0103.jpg

Next: add a <figure class="photo-card"> block for each new photo ...
```

`full/` and `thumbs/` now each contain `img-0101.jpg`, `img-0102.jpg` and `img-0103.jpg`,
and `manifest.json` has three new entries. Running the script again prints
`0 new, 53 skipped, 0 changed, 0 missing from zip`.

Names come from the zip filename, lowercased, with the extension dropped and spaces and
punctuation replaced by `-`: `IMG 0042.JPG` becomes `img-0042.jpg`. Which roll a photo
belongs to, its film stock and the month are set in the card's caption on the page, never in
the filename.

## Whole rolls (one zip per roll)

Roll pages from Roll 08 on are imported from one zip per roll, with a `prefix` in
`import-options.json` and a crosswalk CSV in `crosswalks/`.

| Roll | Zip (name it exactly this) | Prefix | Crosswalk |
|---|---|---|---|
| 08 | `2026_Film_-_November_Ektapan_400.zip` | `roll-08` | `crosswalks/roll-08.csv` |
| 09 | `2026_Film_-_November_Ektapan_400_Push_1.zip` | `roll-09` | `crosswalks/roll-09.csv` |

Roll 09 (lab order 00515279) was scanned before Roll 08 but built into a page after it, so
its tile sits above Roll 08's on `film.html` even though its number is higher. Its zip held
already-edited, individually renamed exports rather than numbered scans, so the frame
numbers on its page and in its crosswalk are sequential (edit order), not true scan frame
numbers.

The manifest keys on the zip's **filename**, so a re-downloaded zip has to keep that name.
Browsers often add a suffix such as `-1-001`; rename it back first, or the script treats it
as a new zip and imports every photo again under `-2` names.

### Adding more photos to a roll that's already up

1. Add the photos to the roll's zip (keep the existing entries and their names), and
   save it under the name in the table above.
2. Run `python3 tools/add-photos.py --zip PATH/TO/THAT.zip`. Existing photos are skipped;
   new ones print as `zip entry -> roll-NN-FF.jpg`.
3. Add a card for each new photo to `film/roll-NN.html`, in frame order, and update the
   frame count on the roll's tile in `film.html`.
4. Add a row per new photo to the roll's crosswalk CSV.
5. Commit `film_photos/` (manifest, crosswalk, JPEGs) with the HTML.

### Starting a new roll

Add the zip to `import-options.json` with the next `roll-NN` prefix, run the script, copy
`film/roll-template.html` to `film/roll-NN.html`, add a tile at the top of the Rolls list in
`film.html` (titled `YYYY Month - Film Stock`, e.g. `2026 November - Ektapan 400`), start `crosswalks/roll-NN.csv` with the same columns as `roll-08.csv`, and add
a line to the table above.
