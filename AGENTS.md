# AGENTS.md

This file provides guidance to coding agents (Claude Code and others) when working with code in this repository.

## What this is

A TRMNL e-ink display plugin that turns a school's Nutrislice menu into a small JSON payload, rendered by Liquid/HTML templates. There is no build step, linter, or test suite (`npm test` is a stub that exits 1).

## Commands

```bash
npm install
cp .env.example .env         # set NUTRISLICE_DISTRICT, NUTRISLICE_SCHOOL_ID, optional MEAL_TYPE
node scratch/test_runner.js  # call api/menu.js with a mock req/res against the live Nutrislice API
```

The runner loads `.env`, calls the exported `(req, res)` handler with an empty query, and prints the status and payload. It makes no assertions, so check the output by eye.

## Architecture

Two independent producers emit the same JSON, and four templates consume it:

- **Dynamic:** `api/menu.js`, a Vercel function. Config comes from query params (`district`, `school`, `meal_type`), then env vars.
- **Static:** `.github/workflows/update_menu.yml`, daily at 07:00 UTC. Config comes from GitHub repository variables. It commits `menu.json`, which TRMNL reads by raw URL. Treat `menu.json` as generated output.

**The parsing logic is duplicated** in `api/menu.js` and in an inline `node -e` script in the workflow. Any change to parsing or to the JSON shape must be made in both, and then in all four `trmnl_markup*.html` files. The inline script sits inside a double-quoted shell string, so it must use single quotes only, with no double quotes, backticks, or unescaped `$`. The workflow does not run `npm install`, so it cannot use axios.

### JSON shape

`{ school_name, days: [{ date, main_1, sides_1, main_2, sides_2, sides }] }`. Every day field is a string, and absent values are `""`, which the templates test with `!= ""`.

### Parsing rules

- Nutrislice `menu_items` is a flat list. An item with `food: null` and text is a section header for the foods after it; foods before any header go in `General`.
- Sections whose name contains `side`, `general`, `milk`, or `beverage` are pooled into `sides`. The first two remaining sections become options 1 and 2: the first food is `main_N`, the rest are `sides_N`. Further options are dropped.
- With no option sections, option 1 falls back to the first section of any kind. An empty `main_1` becomes `No Lunch`.
- Days with no menu items are omitted. On weekends both producers request the upcoming Monday's week.

### Templates

- One file per TRMNL view size: full, half horizontal, half vertical, quadrant. They are pasted by hand into the TRMNL dashboard, so committing a change does not deploy it.
- `trmnl_form_fields.txt` holds the TRMNL form definition; its `district`, `school`, and `meal_type` keynames match the API's query params.
- Styling uses TRMNL Framework classes. `lg:` variants target the larger TRMNL X screen, with unprefixed classes for the original device. See `documentation/trmnl-x.md` for the framework reference.
- The design goal is maximum legibility on e-ink: no food images, clear dividers, bold mains.

## Conventions

Don't hardcode the owner's school or district in source or docs; keep them in env vars or repository variables.
