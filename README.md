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

Create a new file in `_posts/` named `YYYY-MM-DD-short-title.md`, for example `2026-12-15-on-archives.md`, and start it with a header between two `---` lines. Write the post in Markdown below it.

### Post header template

Copy this and delete the lines you don't need:

```yaml
---
layout: post
title: Title of the post
date: 2026-12-15
categories: essays
thumbnail: /assets/img/still.jpg                            # optional
thumbnail_size: wide                                        # optional: wide, left or right
thumbnail_caption: "*Film Title* (1962), dir. Director Name"  # optional
# author: Guest Name                                        # only for guest posts
# published: false                                          # remove the # to hide a draft
---
```

### Settings per post

| Setting | Required | What it does |
| --- | --- | --- |
| `layout: post` | Yes | Always `post`. |
| `title:` | Yes | The post title, shown in bold Cardo. |
| `date:` | Yes | Publication date, `YYYY-MM-DD`. Shown in the byline as *2 Dec 2026*. |
| `categories:` | No | One word (`essays`) or a list (`[essays, cinema]`). Each gets its own page at `/blog/category/<name>/`, linked from the byline. |
| `thumbnail:` | No | Lead image shown under the byline, always uncropped. Upload it to `assets/img/` first. |
| `thumbnail_size:` | No | How the lead image sits. Leave out for **full** (text-column width). `wide` breaks out past the text for bold stills. `left` or `right` makes it about half width with the text wrapping around it (full width on phones). |
| `thumbnail_caption:` | No | A small italic caption under the lead image. Put film titles between asterisks (`*Vivre sa vie*`) and wrap the whole caption in quotation marks. Also used as the image description for screen readers. |
| `author:` | No | Only for guest posts. Without it the byline reads *by Adrian D. Mendizabal*. |
| `published: false` | No | Keeps the post off the site while you work on it. Delete the line to publish. |

### Images inside a post

Upload images to `assets/img/` and insert them with:

```markdown
![Description of the image](/assets/img/file.jpg)
```

Keep the leading slash. To change how an image sits, add a tag right after it:

```markdown
![A bold still](/assets/img/file.jpg){: .wide}
![A small frame](/assets/img/file.jpg){: .left}
![A small frame](/assets/img/file.jpg){: .right}
```

`.wide` breaks out past the text column; `.left` and `.right` make the image about half width with the text wrapping around it. If a tag has no effect, use the `thumbnail_size` setting for the lead image instead.

### Example

```yaml
---
layout: post
title: "First post: death to imperialism!"
date: 2026-12-02
categories: essays
thumbnail: /assets/img/vivresavie.png
thumbnail_caption: "*Vivre sa vie* (1962), dir. Jean-Luc Godard"
---
```

Put a title in quotation marks when it contains a colon, as above.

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
| Site name in the menu | Montserrat, spaced capitals |
| Tagline, byline, captions | Cardo italic |
| Post titles, headings | Cardo bold |
| Body text | Verdana |

Three colour modes, switched with the icon in the menu: **Blue** (default), **Dark** and **Light**. Categories in bylines use the accent colour: gold in Blue and Dark, blue in Light. Palettes live at the top of `_sass/_variables.scss`; layout and type rules are in `_sass/_themes.scss`.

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
