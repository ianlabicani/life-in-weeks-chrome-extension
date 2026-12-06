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

## Install without the Chrome Web Store

You can load the extension straight from this repository, no store needed. It works in Chrome and in other Chromium browsers such as Brave and Edge.

### 1. Get the files

Pick one:

- **Download ZIP (no git needed):** at the top of this page click **Code → Download ZIP**, then unzip it. You'll get a folder named `life-in-weeks-chrome-extension-main`.
- **Clone with git:**

  ```bash
  git clone https://github.com/ianlabicani/life-in-weeks-chrome-extension.git
  ```

Move the folder somewhere permanent (for example your Documents folder) **before** loading it. The browser runs the extension from that folder, so if you delete or move it later, the extension stops working.

### 2. Load it into the browser

1. Open the extensions page:
   - Chrome: `chrome://extensions`
   - Brave: `brave://extensions`
   - Edge: `edge://extensions`
2. Turn on **Developer mode** (a toggle in the top-right corner; in Edge it's in the left sidebar).
3. Click **Load unpacked**.
4. Select the folder that contains `manifest.json` (the one from step 1, not a folder above or inside it).
5. Open a new tab. If the browser asks whether to keep the extension's new tab page, choose **Keep it**.
6. Click the ⚙ button in the bottom-right corner and enter your birth date.

### What to expect

- The extension stays installed after you restart the browser.
- Because it wasn't installed from the store, Chrome may occasionally show a notice about developer-mode extensions. That's normal for anything loaded this way.
- Chrome and Brave show a small bar at the bottom of the new tab naming the extension that changed it. The extension can't remove it. In Chrome you can right-click the bar and choose **Hide footer on New Tab page**.

### Update to a newer version

1. Get the new files: run `git pull` in the folder, or download the ZIP again and replace the old folder's contents (same location).
2. Go back to the extensions page and click the **reload** icon (↻) on the Life in Weeks card.

Your settings are kept as long as the folder stays in the same location. The browser identifies an unpacked extension by its folder path, so loading a copy from a different folder counts as a new extension with fresh settings.

### Uninstall

On the extensions page, click **Remove** on the Life in Weeks card. Then you can delete the folder.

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
