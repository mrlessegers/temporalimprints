# Writing for temporal imprints with Obsidian

Dec 3, 2026 · @ADRIAN

## How it fits together

Obsidian becomes your writing desk for the blog: you open your copy of the GitHub repo as an Obsidian vault, write posts as notes in `_posts`, and send them to GitHub with one command. Vercel then rebuilds the site as it does now.

&#91;embedded content: publishing flow · 4 steps\]

GitHub stays the single source of truth: Obsidian pulls from it when it starts, so quick edits on github.com still work alongside writing in Obsidian.

## 1. One-time setup

You do this once per computer. It takes about 20 minutes.

1. **Install Obsidian** from [obsidian.md](https://obsidian.md).
2. **Install Git**, the program that actually talks to GitHub. On Windows, install [Git for Windows](https://git-scm.com/download/win) and accept the defaults. On a Mac, open Terminal, type `git --version` and accept the prompt to install the developer tools.
3. **Sign Git in to GitHub.** Install [GitHub CLI](https://cli.github.com), open a terminal (PowerShell on Windows, Terminal on Mac) and run `gh auth login`. Choose GitHub.com → HTTPS → Yes, authenticate Git → Login with a web browser, and approve in the browser. Then run `gh auth setup-git`. You do this once; it is what lets Obsidian push.
4. **Install GitHub Desktop** from [desktop.github.com](https://desktop.github.com) and sign in with your GitHub account (mrlessegers). Use it to make the first copy of the repo; after that it is optional. Its sign-in is its own and does not carry over to Git or Obsidian, which is why step 3 is needed.
5. **Clone the repo.** In GitHub Desktop: File → Clone repository → `mrlessegers/temporalimprints`. Pick a simple local path, for example `Documents/temporalimprints`.
6. **Open it as a vault.** In Obsidian: Open folder as vault → choose that `temporalimprints` folder. When Obsidian asks whether you trust the author of the vault, choose to trust it, since it is your own repo.
7. **Add the helper files to the repo** (sent with this guide), at exactly these paths:
   - `_templates/new-post.md` — the post template (section 3)
   - `_plugins/obsidian_images.rb` — makes Obsidian image links work on the site (section 4)
   - add the lines from `obsidian-gitignore-lines.txt` to the end of `.gitignore`

Folders that start with an underscore or a dot, such as `_templates` and `.obsidian`, are never published, so your templates and Obsidian settings stay out of the site.

## 2. Obsidian settings

These settings make Obsidian write files the way Jekyll expects. Open them with the gear icon at the bottom left.

| Where | Setting | Set it to |
| --- | --- | --- |
| Files and links | Default location for new notes | In the folder specified below → `_posts` |
| Files and links | New link format | Absolute path in vault |
| Files and links | Use \[\[Wikilinks\]\] | Off |
| Files and links | Default location for new attachments | In the folder specified below → `assets/img` |
| Files and links | Excluded files | `_site`, `_sass`, `_layouts`, `_plugins`, `_bibliography`, `assets/css`, `assets/js`, `vendor` |
| Editor | Properties in document | Visible |
| Core plugins | Templates | Off (Templater replaces it) |

**Community plugins.** Settings → Community plugins → Turn on community plugins → Browse, then install and enable these two:

- **Templater** — creates new posts from the template, with the right file name and header.
- **Obsidian Git** — commits, pulls and pushes from inside Obsidian. It is a plugin, not Git itself: it runs the Git program you installed in section 1, using the sign-in from step 3. Without Git installed and signed in, it can commit but not push.

**Templater settings.** Template folder location: `_templates`. Leave the rest as it is.

**Obsidian Git settings.** Turn on *Pull on startup*, so Obsidian always starts from the newest version on GitHub. Set Auto commit-and-sync interval to 0 (off): with it on, Obsidian Git pushes every few minutes as “vault backup”, so any post without the published: false line goes live mid-sentence.

## 3. Starting a post from the template

The template asks for a title, names the file `YYYY-MM-DD-your-title.md`, moves it into `_posts`, and fills in the header. You only write.

1. Press **Ctrl+P** (Cmd+P on a Mac) and run **Templater: Create new note from template**.
2. Pick **new-post**.
3. Type the title, for example `On archives and forgetting`, and press Enter.
4. The note opens as `_posts/2026-12-15-on-archives-and-forgetting.md`, with the header filled in. Click below the header and start writing.

This is what the template file `_templates/new-post.md` contains:

```markdown
<%*
const title = (await tp.system.prompt("Post title")) || "Untitled";
const date = tp.date.now("YYYY-MM-DD");
const slug = title.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
await tp.file.move("_posts/" + date + "-" + slug);
const safeTitle = title.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
-%>
---
layout: post
title: "<% safeTitle %>"
date: <% date %>
categories: essays
thumbnail:
thumbnail_size:
thumbnail_caption:
published: false
---

```

Two things to know:

- **Every new post starts as a draft** (`published: false`). It stays off the site until you delete that line, so a half-finished post never goes live by accident.
- **Fill in or leave empty.** Empty `thumbnail`, `thumbnail_size` and `thumbnail_caption` lines are fine; the site simply shows no image. Change `categories` per post.

To edit the header later, use the Properties panel at the top of the note, or switch to Source mode with Ctrl+E.

## 4. Adding photos

Paste or drag an image into a note and Obsidian saves it in `assets/img/` and inserts a link. The helper file `_plugins/obsidian_images.rb` rewrites Obsidian-style links into the form the site needs when it builds, so what you see in Obsidian is what gets published.

**Before pasting, give the file a real name.** Obsidian names pasted images `Pasted image 20261215093000.png`. Rename the file in the sidebar (right-click → Rename) to something like `vivre-sa-vie-reading.png`; Obsidian updates the link for you. Short, lowercase names with dashes are easiest to find later. Keep images under about 500 KB; a still saved as JPG at 2000 pixels wide is plenty.

### Images inside the text

Any of these work, in the note and on the site:

| You write | Result |
| --- | --- |
| `![](assets/img/still.jpg)` | Full-width image (what Obsidian inserts when you paste) |
| `![[still.jpg]]` | The same, Obsidian embed style |
| `![[still.jpg\|A short description]]` | Image with a description for screen readers |
| `![](assets/img/still.jpg){: .wide}` | Image wider than the text column |
| `![](assets/img/still.jpg){: .left}` | Half width, text wraps on its right |
| `![](assets/img/still.jpg){: .right}` | Half width, text wraps on its left |

The `{: .wide}` style tags show as plain text in Obsidian's reading view; that is expected, the site reads them.

### The lead image (thumbnail)

The image under the title is set in the header, not in the text:

```yaml
thumbnail: "[[vivre-sa-vie-reading.png]]"
thumbnail_size: wide
thumbnail_caption: "*Vivre sa vie* (1962), dir. Jean-Luc Godard"
```

- `thumbnail` takes the file name in `[[ ]]` (Obsidian suggests names as you type) or a path such as `/assets/img/vivre-sa-vie-reading.png`. Keep the quotation marks around `[[ ]]`.
- `thumbnail_size` is empty for full width, or `wide`, `left`, `right`.
- `thumbnail_caption` is optional; put film titles between asterisks and keep the quotation marks.
- Don't also paste the same image into the text, or it shows twice.

## 5. Publishing

Nothing reaches the site until you commit and sync. A post goes live only when both are true: its `published: false` line is gone, and the change has been synced to GitHub.

1. Delete the `published: false` line in the post's header.
2. Press **Ctrl+P** (Cmd+P on a Mac) and run **Obsidian Git: Commit all changes and sync**. Type a short message such as `new post: on archives`.
3. Watch the notice in the corner: it should say it pushed. If it shows an error, see the table in section 6.
4. Vercel starts building about a minute later. The post is live when the newest deployment shows **Ready**, usually after 3 to 5 minutes.

Obsidian Git has several commands with similar names. Only one of them publishes in one step:

| Command | What it does |
| --- | --- |
| Commit all changes and sync | Commits, pulls, then pushes to GitHub. Use this one. |
| Commit all changes | Commits on your computer only; nothing reaches GitHub. |
| Push | Sends commits you already made. |
| Pull | Brings in changes made on github.com. |

**Drafts.** Commit and sync drafts as often as you like. They are saved to GitHub, which works as a backup, but they never appear on the site while `published: false` is in the header.

**Editing on github.com still works.** If you change something on the website, Obsidian picks it up the next time it starts (Pull on startup), or run **Obsidian Git: Pull** by hand. Pull before you start writing if you edited on github.com the same day.

**Without Obsidian Git.** GitHub Desktop does the same job: it lists your changed files, you write a message, click **Commit to main**, then **Push origin**.

## 6. Each new post, and when something goes wrong

**Checklist for a new post**

1. Open Obsidian (it pulls the latest version).
2. Ctrl+P → Templater: Create new note from template → new-post → type the title.
3. Write. Paste images, then rename them.
4. Set `thumbnail`, `thumbnail_size`, `thumbnail_caption` and `categories` in Properties.
5. When it is ready, delete `published: false`.
6. Ctrl+P → Obsidian Git: Commit all changes and sync.
7. Check the site once Vercel shows Ready.

**Troubleshooting**

| What you see | Likely cause | Fix |
| --- | --- | --- |
| Post is not on the site | `published: false` is still in the header, or you haven't synced | Delete the line, then commit and sync |
| Post went live before it was ready | Auto commit-and-sync is on, and the post has no `published: false` | Set the interval to 0 in Obsidian Git settings; keep `published: false` until ready |
| Commits stay on your computer; GitHub Desktop shows them waiting to push | You ran Commit all changes, or Disable push is on | Use Commit all changes and sync; turn Disable push off |
| Push error: Authentication failed, could not read Username, or Permission denied | Git is not signed in to GitHub (GitHub Desktop's sign-in doesn't count) | Do section 1, step 3 (`gh auth login`, then `gh auth setup-git`) |
| Push error: rejected or non-fast-forward | Something changed on github.com since your last pull | Run Obsidian Git: Pull, then sync again |
| Post shows the wrong date or doesn't appear | File name doesn't start with `YYYY-MM-DD-` | Rename it, e.g. `2026-12-15-on-archives.md` |
| Vercel build fails after a new post | A title with a colon or quotation mark is not in quotation marks | Wrap the title in `" "` (the template does this for you) |
| Image missing on the site | The image file was never synced, or its name changed | Check it is in `assets/img/` and sync again |
| Obsidian lists thousands of files | Excluded files not set | Add the folders from section 2 to Excluded files |

If a build fails, send me the line from the Vercel log that starts with `Error` or `Liquid Exception` and I'll tell you what to change.
