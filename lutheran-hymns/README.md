# Lutheran Hymns

Library page for Lutheran hymn accompaniments. Open `index.html`.

## Add a hymn

1. Drop `hymn-<N>.html` into this `lutheran-hymns/` folder.
2. Add one line to the `HYMNS` array at the top of `index.html`.

```js
{ number: 621, title: "Let All Mortal Flesh Keep Silence", file: "hymn-621.html", section: "" },

```

Also copy the page's `LOOP_STARTS` into a `loop: { piano: S, organ: S, brass: S }` field on that line (the seconds where stanza 1 starts; the brass loop equals the organ loop). Play All starts every track there so the intro is skipped. `hymn-N-brass.mp3` (trumpet, horn, trombone and tuba choir) is a third Play All choice only: there is no brass button on the hymn pages or the per-hymn index buttons. A hymn with no `loop.brass` plays its organ track when Brass is chosen. If a hymn has no `loop`, the index reads it from the hymn page in the background. Each hymn page also has a favorite toggle that shares the index's saved favorites (browser storage key `lutheranHymns.favorites`). Below the player, three tap-to-open sections start closed: Text (all stanzas), Scripture (ESV), and Church Year (the dates and church days, with no "Sung on" wording). A hash that points at a stanza (`#stanza-1`) or the dates (`#dates`, `#church-year`) opens the matching section.

Copy `title` from the player's heading (`Hymn 621` and the title beneath it). Use `line` when you have a first line that is separate from the title. Leave `section` as `""` to keep a single list, or set a section name to group hymns under that heading. Leave any field you do not have blank.

The page sorts by hymn number. The search box matches number and title.
