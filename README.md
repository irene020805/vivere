# VIVERE — discover Cyprus through local experiences

A static website prototype for finding hobbies, workshops, hidden gems, cafés with a story,
waterfalls, forests and picnic spots across Cyprus, hosted by locals.

It is plain HTML, CSS and JavaScript with no framework and no build step to run it.
Accounts, bookings and reviews are a prototype: they are kept in the visitor's own browser
(localStorage) and never sent anywhere.

## Run it locally

```
node serve.js
```

Then open http://localhost:5173.

## Editing the shared parts

The icon sprite, navigation and footer live in `partials/`. After changing any of them, run

```
node build.js
```

to stamp them into every page.

## What's where

| Folder / file | What it holds |
| --- | --- |
| `*.html` | One file per page |
| `css/styles.css` | Design system, home page and shared components |
| `css/pages.css` | Styles for the inner pages |
| `js/data.js`, `js/data-extra.js` | Experiences, hosts and categories |
| `js/places.js` | Waterfalls, forests and picnic sites for the Nature map |
| `js/stories.js` | Hidden-gem and café stories with their sources |
| `js/store.js` | The localStorage prototype back end (accounts, bookings, reviews) |
| `js/common.js` | Shared helpers: navigation, search, cards |

## Photos and sources

Photos are from Wikimedia Commons; every one is credited with its author and licence on
`credits.html`. Map locations are from OpenStreetMap contributors. Each story and place
lists the sources it was written from.
