# temporal imprints

*working against time*

A secondment blog by Adrian Dollente Mendizabal: an unstructured, exploratory online diary of books, games, theories and practices, archives, and cinema, kept while [Omnitudo](https://omnitudo.wordpress.com/) is on pause.

**Live site:** [temporalimprints.vercel.app](https://temporalimprints.vercel.app)

---

## How the site works

- Built with [Jekyll](https://jekyllrb.com/) on the [al-folio](https://github.com/alshedivat/al-folio) theme, restyled for a minimal, cinema-like reading experience.
- Hosted on [Vercel](https://vercel.com/). Every commit to `main` rebuilds and publishes the site automatically, usually within a few minutes.
- Everything is edited directly on GitHub; no local setup is needed.

## Writing a post

Create a new file in `_posts/` named `YYYY-MM-DD-short-title.md`, for example `2026-12-15-on-archives.md`, and start it with:

```yaml
---
layout: post
title: Title of the post
date: 2026-12-15
thumbnail: /assets/img/still.jpg   # optional: lead image under the title
categories: essays                 # one word, or a list: [essays, cinema]
---
```

Then write the post in Markdown below the second `---`.

- **Images:** upload them to `assets/img/` and insert them with `![caption](/assets/img/file.jpg)`. Keep the leading slash.
- **Categories:** any word works; each one gets its own page at `/blog/category/<name>/`.
- **Author:** posts are credited to Adrian D. Mendizabal. For a guest post, add `author: Name` to the header.
- **Drafts:** add `published: false` to the header to keep a post off the site.

## The home page banner

The still under the header is set in `_config.yml`:

```yaml
home_banner: /assets/img/banner2.jpg
home_banner_caption: from Battling Butler (1926), dir. Buster Keaton
home_banner_position: 50% 34%
```

To frame it, open [`/tools/banner/`](https://temporalimprints.vercel.app/tools/banner/), pick the image, drag it into place and copy the lines it gives you. Delete `home_banner:` to remove the banner.

## Design

| Element | Font |
| --- | --- |
| Site name, titles, bylines | Montserrat |
| Tagline, captions | Cardo italic |
| Body text | Verdana |

Three colour modes, switched with the icon in the menu: **Blue** (default), **Dark** and **Light**. Palettes live at the top of `_sass/_variables.scss`; layout and type rules are in `_sass/_themes.scss`.

## Where things are

| Path | What it holds |
| --- | --- |
| `_posts/` | Blog posts |
| `_pages/blog.md` | Home page (the list of posts) |
| `_pages/about.md` | About page |
| `_pages/banner-framer.html` | Banner framing tool at `/tools/banner/` |
| `_config.yml` | Site title, banner, footer and other settings |
| `_data/socials.yml` | Contact and social icons on the About page |
| `_sass/` | Colours, fonts and layout |
| `assets/img/` | Images and film stills |

## Credits

Theme: [al-folio](https://github.com/alshedivat/al-folio), MIT License (see `LICENSE`).
Writing © Adrian Dollente Mendizabal unless otherwise stated or cited. Film stills belong to their respective rights holders.
Contact: [admendizabal@up.edu.ph](mailto:admendizabal@up.edu.ph)
