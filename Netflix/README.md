# Netflix browsing demo

Open `index.html` in a modern browser or serve this folder through XAMPP. The app runs in plain HTML, CSS and JavaScript with no build step, login, API key or database.

## Try it

- Select the smiling avatar at the top right and choose **Add Profile**. Enter a name, choose a colour and save. Use **Manage Profiles** to rename or delete profiles.
- Open a title to see its details and save it to **My List**. Each profile has its own list, preview history and notification status.
- Search across 350 movies and 108 TV shows by title, cast, genre or year.
- **Play** starts a local promotional preview on nine featured titles. Close it and use **Resume** to pick up where you left off. Other titles link to YouTube trailers or Netflix title pages that require internet access.

Profiles are stored using the browser's local storage under `netflix-demo-v1`. Use the same browser and URL to keep your data. Clearing site data removes the saved profiles.

## Project files

- `index.html` contains the page structure, header, menus and dialogs.
- `style.css` controls the responsive layout.
- `app.js` handles navigation, search, profile management and playback.
- `catalogue.js` contains the sample title records. Asset filenames use each record's ID.
- `assets/` holds local artwork, fonts, logos and preview clips.

## Demo content

The selection, rankings and notifications are illustrative. The app has no live connection to Netflix and contains no full films or episodes.

Catalogue metadata and trailer references come from [Cinemeta](https://v3-cinemeta.strem.io/manifest.json). Artwork comes from [MetaHub](https://images.metahub.space/) and [Netflix](https://www.netflix.com/gb/browse/genre/839338). Featured clips and fonts come from Netflix's public title pages, including [Stranger Things](https://www.netflix.com/gb/title/80057281). The wordmark comes from [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Netflix_2015_logo.svg). This is an unofficial local demo. Replace third-party assets with licensed alternatives before public distribution.
