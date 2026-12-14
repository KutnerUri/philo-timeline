# Greek Philosophers Timeline

## Mission

A simple, readable timeline of philosophers: a companion for following the history of philosophy (for example, while listening to the *Philosophize This!* podcast).

Existing maps of the history of philosophy either show everything at once (huge static posters like Big Think's "Chart of Western Philosophy") or become tangled influence networks. This site shows **less by default**: people on a true-to-scale timeline, their teachers, and the school they belonged to. Everything else appears only when you ask for it.

It started from the Socrates → Plato → Aristotle line and the schools that branch off from it. The first scope is the Greeks up to the Roman era (c. 600 BCE – 270 CE). Later traditions, and the Indian and Chinese ones, may follow as parallel timelines on the same time axis.

## Design principles

- **People first.** Two columns: the branch graph (with its school tags), and the people.
- **Linear time.** The vertical axis is true to scale (7px per year). Rows are pushed down only when they would overlap, and a leader line runs back to the person's dot on the graph.
- **Floruit, not birth.** Each person is anchored where they were active: their school's founding year if they founded one, an explicit `active` year if known, otherwise birth + 40 (the ancient *akmē* convention). Lifespans appear only on select.
- **Branches.** A git-style graph on the same time scale. Every school is a branch; a person with no school is a single dot. A branch forks (a short 45° bevel, only ever rightwards) from the branch of its founder's first direct teacher, just before it starts; a school that starts where its parent school ended carries straight on in the same column. Long-lived lines take the leftmost columns.
- **Traditions.** Six great traditions (Platonism, Aristotelianism, Cynicism, Stoicism, Epicureanism, Pyrrhonism) each keep one line: a school that `continues` another carries on from it, whoever taught its founder (the Academy → Middle Platonists → Neoplatonism), and never takes over another tradition's line (the Stoa forks from the Cynics). Traditions claim columns before the smaller schools, and are drawn as wider lines, pillars (`--trad-stroke`, thinner on phones). A tradition's first school has a larger, bolder tag, with the tradition's name in quiet type under it (The Stoa, then Stoicism; not on phones, where the info card has it); the schools that continue it have tags without a border. Focusing any school in a tradition also shows the rest of it: the line and the other schools' spans more lightly, their tags, and their members at partial strength.
- **Influences as merges.** Teachers and influences on another branch flow in as merges, for anyone, not only founders (Pythagoras and Parmenides → Plato, Arcesilaus → Chrysippus): each starts at the influencer's own dot, rides their branch as a thin solid line, then leaves it as a dashed one, routed so it never passes through anyone's dot. People on the same line are not linked again; the line already says it.
- **Schools as tags.** Each school (a school of thought, with or without an institution) is a tag in one column just before the names, on its founder's row, like a branch name in a git graph; the founder's leader line runs through it. Later labels with no founder (Pluralists, Sophists, Middle Platonists) sit on their first member's row. People with no school (Heraclitus, Xenophanes, Socrates, Cicero) have none. Column widths are golden-ratio shares (φ⁻ⁿ of the timeline width), rounded to whole pixels, with a 12px gap after the minimap on desktop; phones keep them too (minimap φ⁻⁶ and years φ⁻⁵, together φ⁻⁴; graph φ⁻³; names from φ⁻²), with each year label on two lines (400 / BCE). On phones there is no room for the tag column, so each tag sits after its founder's name instead. Hovering or selecting anyone else with a school shows a passing tag on their row: their tradition (Stoicism beside Seneca), or their school when it belongs to no tradition; clicking it focuses their school. A row's hover area reaches back across the graph along its leader line, so the whole line counts.
- **Select a school.** Clicking a tag focuses the school: its whole branch (and, where it forked off, the parent's line from the founder's teacher down to the fork, with the teacher lit), its span (from its founding to its last member's death) as a band with the years, its members, and an info card with its description and members. A focused school has its own accent, an ochre yellow.
- **Select one.** Hovering or selecting someone shows their lifespan on their own branch (a green band, labelled with the birth and death years; rows show no dates, the info card does). It highlights the path that led to them (their branch down to their dot, then each parent branch down to its fork) and, more lightly, what came after: their own line continuing below them, the branches their disciples started, and the influences in and out. Everyone alive at the same time gets a full dot, everyone else an empty one; unrelated people fade.
- **Compare.** Shift+click (or the Select button, for touch) selects several people; up to 5 each get the path that led to them in their own colour. *Select all* is in Select mode. The info card shows only for a single selection.
- **Navigation.** A minimap on the left shows the eras and a dot per person, with a box for the current view; click or drag to jump. Clicking a person pins them and opens an info card (school, teachers, students, influences); clicking them again unpins them, and the card's × closes just the card, keeping them pinned. The address follows what is open, so it can be shared: `#plato` for a person, `#school:academy` for a school; opening such a link centres and opens it.
- **Performance.** All geometry, and each person's highlight, is computed at build time. The browser never measures or re-lays out; hovering only sets a few path outlines and toggles classes.
- **Main figures stand out.** People have a `priority`: `grand` (Socrates, Plato, Aristotle) is set larger, `high` (about two dozen people everyone should know) at full size in bold, and the rest at 0.85 in regular weight.
- **Colours carry meaning.** Blue is philosophers and philosophy (a person's lineage, pupils and influences); green is life (a person's lifespan); ochre yellow is establishments (a focused school, including its span). Everything else is neutral. Light and dark follow the system setting: only the base colours (text, background, surfaces and the three accents) have dark values, and everything else is mixed from them.
- **Colours by priority and accent.** Highlight parts are styled as a priority (faint … high … max, golden-ratio colour weights) and an accent (neutral; the accent, which a compare slot or a focused school can override; or lifespan for time alive), never as literal colours. Small profile functions pick them from a person's relation (self, teacher, pupil, influencer, influenced, lineage, successor, none) and lifespan (before, shared, after).
- **Minimal styling.**

## Structure

- `src/data/philosophers.ts`: traditions, schools (`name`, `philosophy`, `note`, optional `founder`, `founded`, `tradition` (for a tradition's first school) and `continues` (the school it carries on)) and people. To add someone, give them `born`, `died`, `school`, `note` (a short punchline, shown on their row), `about` (a short paragraph for the info card), plus optional `priority` (`grand` or `high`; omitted = low), `studentOf` (direct teachers), `influence` (main influences) and `active` (floruit year). Negative years are BCE. Most ancient dates are approximate; uncertain teacher relationships are recorded as influences.
- `src/lib/layout.ts`: build-time layout (time scale, row nudging, minimap packing, branches, school tags and spans, merges, and each person's highlight).
- `src/components/Timeline.astro`: the page, interaction script and styles, for one language; `src/pages/` has a route per language.

## Languages

English is the source, built from the data files. Each other language is `src/i18n/lang/<code>.ts`, holding the interface strings, era names, tradition names, schools (name, philosophy, description) and people (name, punchline, paragraph), keyed by the same ids; anything missing falls back to English. A language appears on the site, at `/<code>/`, as soon as its file exists, with `hreflang` links and a sitemap entry. The languages are listed in `src/i18n/core.ts`.

- `bun scripts/i18n.ts source` prints the English source as JSON.
- `bun scripts/i18n.ts check [code]` checks a translation: missing entries, broken `{placeholders}`, unknown ids.

Right-to-left languages (Hebrew, Arabic) read right to left in the header and info card; the timeline itself keeps its left-to-right layout for now (mirroring it is phase 2).

## Run

```sh
bun install
bun run dev
```

The earlier axis view (one shared time axis, lifespan lanes, compare lanes) is kept in git under the tag `axis-view`.

## Deploy

Every push to `main` builds the site and publishes it to GitHub Pages (`.github/workflows/deploy.yml`), served at [philo.nefzen.dev](https://philo.nefzen.dev). In the repository settings, Pages must use **GitHub Actions** as its source, with `philo.nefzen.dev` as the custom domain.

For search and sharing, the page has a title and description, a canonical URL, Open Graph and Twitter tags, and JSON-LD listing every philosopher (built from the data), plus a sitemap (`@astrojs/sitemap`, configured in `astro.config.mjs` with the language list for `hreflang` alternates, at `/sitemap-index.xml`) and `robots.txt` (`src/pages/robots.txt.ts`), both built from `SITE_URL` in `.env`. The share images (1200×630, one per language, at `/og/<code>.png`) are the page itself: with `?og` it hides the minimap and buttons, frames the timeline around Socrates and Plato, and draws the title beside it. `scripts/og.ts` screenshots each language's `?og` page from the built site in headless Chrome into `dist/og/`; the deploy runs it, and `bun run og` builds and makes them locally to look at.

## Ideas for later

- Extend past Plotinus (late antiquity, Islamic and medieval philosophy).
- Parallel Indian and Chinese timelines on the same axis, with the few real cross-links between them.
- Link people to the matching *Philosophize This!* episodes.
