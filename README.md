# Life in Weeks — Memento Mori New Tab

A Chrome extension that replaces your new tab page with your life in weeks: every week you've lived, every week you probably have left, and a quote to make the point land. *Memento mori* — remember that you will die, so you remember to live.

| Dark | Light |
| --- | --- |
| ![Life in Weeks new tab in dark mode](screenshots/dark.png) | ![Life in Weeks new tab in light mode](screenshots/light.png) |

*Shown for the default birth date (1 Jan 1995) and an 80-year lifespan. Light or dark follows your device.*

## What you see

- **The reminder:** "You have 2,952 weeks left." with a progress bar of how much of your life has passed.
- **Four numbers:** weeks lived, weeks left, age, and summers left.
- **A quote of the day:** 365 memento mori quotes, one per day of the year, cycling every year.
- **The grid:** one box per week of an 80-year life (adjustable), split into decades — Childhood, Youth, Prime, Building, Midlife, Maturity, Wisdom, Elder. Weeks fill left to right, top to bottom.
  - **Done** weeks are grey.
  - **Weeks left** are green, brighter for decades when you'll likely have the most energy and fading toward old age.
  - **This week** pulses orange.
- **Light and dark mode** follow your device's appearance setting.

Hover any box to see its age, week, and date.

## Install (from source)

1. Clone or download this repository.
2. Open `chrome://extensions` (or `brave://extensions` in Brave).
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select the project folder.
5. Open a new tab. If the browser asks whether to keep the new tab page, choose **Keep it**.

## Customize

Click the ⚙ button in the bottom-right corner:

- birth date and life expectancy
- headline text (placeholders: `{left}`, `{lived}`, `{age}`, `{pct}`)
- quote: quote of the day, random each new tab, or your own text
- cell shape (square, rounded, circle)
- show or hide the stats, decade labels, and legend

Click outside the panel or press Esc to close it.

## Privacy

Your settings, including your birth date, are saved with `chrome.storage.sync`, which keeps them in your browser and syncs them through your browser account if sync is on. The extension makes no network requests and sends nothing anywhere. The only permission it asks for is `storage`.

## Build the store package

To package it for the Chrome Web Store, zip the extension files (with `manifest.json` at the top level):

```bash
mkdir -p dist && zip -r -X dist/life-in-weeks-1.0.0.zip manifest.json newtab.html newtab.css newtab.js quotes.js icons -x '*.DS_Store'
```

## Files

| File | Purpose |
| --- | --- |
| `manifest.json` | Manifest V3; overrides the new tab page |
| `newtab.html` / `newtab.css` / `newtab.js` | The page, its styles, and its logic |
| `quotes.js` | The 365 quotes |
| `icons/` | Extension icons (16, 32, 48, 128 px) |

## About the quotes

The quotes come from public-domain authors and translations: Marcus Aurelius, Seneca, Epictetus, Montaigne, the Bible (KJV), the Dhammapada, Shakespeare, Horace, Thoreau, Latin mottos, and others. Some lines are lightly modernized or condensed rather than quoted word for word from a specific translation. Corrections are welcome.

## License

[MIT](LICENSE)
