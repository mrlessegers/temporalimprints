// temporal imprints: the write end of /new-post/.
//
// The site is static, so creating a draft means committing a file to GitHub.
// This runs as a Vercel serverless function because it is the only place that
// can hold the token; nothing secret ever reaches the browser.
//
// Actions (POST, JSON body): list, read, create, save, publish, archive.
// Publishing and archiving are the same file moves you would do in Obsidian:
//   _drafts/x.md -> _posts/x.md      (publish)
//   _drafts/x.md -> _archive/x.md    (archive)
//
// Required environment variables in Vercel:
//   GITHUB_TOKEN        fine-grained PAT, Contents: read and write, this repo only
//   EDITOR_PASSPHRASE   the passphrase /new-post/ asks for
// Optional:
//   GITHUB_REPO         defaults to mrlessegers/temporalimprints
//   GITHUB_BRANCH       defaults to main

"use strict";

const crypto = require("crypto");

const API = "https://api.github.com";
const REPO = process.env.GITHUB_REPO || "mrlessegers/temporalimprints";
const BRANCH = process.env.GITHUB_BRANCH || "main";
const TOKEN = process.env.GITHUB_TOKEN;
const PASSPHRASE = process.env.EDITOR_PASSPHRASE;

const DRAFTS = "_drafts";
const POSTS = "_posts";
const ARCHIVE = "_archive";
const IMAGES = "assets/img";

// Raster formats only. An SVG is a script-carrying document, and one served
// from the site's own origin could run against the site.
const IMAGE_TYPES = ["jpg", "jpeg", "png", "gif", "webp", "avif"];

// Vercel caps a function's request body at 4.5 MB and base64 adds a third, so
// 3 MB of image is the real ceiling. Posts here want well under that anyway.
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

// Draft saves carry [skip ci] so Vercel does not rebuild the site for work in
// progress. Publishing deliberately omits it, which is what triggers the deploy.
const SKIP = " [skip ci]";

/* ---------------------------------------------------------------- helpers */

function compare(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  if (x.length !== y.length) return false;
  return crypto.timingSafeEqual(x, y);
}

async function gh(path, options) {
  const res = await fetch(API + path, {
    ...options,
    headers: {
      Authorization: "Bearer " + TOKEN,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "temporalimprints-editor",
      ...(options && options.body ? { "Content-Type": "application/json" } : {}),
      ...((options && options.headers) || {}),
    },
  });

  const text = await res.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch (e) {
    body = text;
  }

  if (!res.ok) {
    const message = (body && body.message) || res.statusText;
    const err = new Error("GitHub: " + message);
    err.status = res.status;
    throw err;
  }
  return body;
}

// Today in Manila, matching the site's timezone rather than the server's UTC.
function manilaDate() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

// Same shape of slug the Obsidian template produces.
function slugify(title) {
  return String(title)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function frontMatter(fields) {
  const title = String(fields.title || "Untitled").replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  return [
    "---",
    "layout: post",
    'title: "' + title + '"',
    "date: " + fields.date,
    "categories: " + (fields.categories || "essays"),
    "thumbnail: " + (fields.thumbnail || ""),
    "thumbnail_size: " + (fields.thumbnail_size || ""),
    "thumbnail_caption: " + (fields.thumbnail_caption || ""),
    "---",
    "",
    String(fields.body || ""),
    "",
  ].join("\n");
}

// Front matter is only read for the list view, so a light parse is enough.
function peek(text) {
  const match = /^---\s*\n([\s\S]*?)\n---/.exec(text);
  if (!match) return {};
  const out = {};
  for (const line of match[1].split("\n")) {
    const m = /^([A-Za-z_][A-Za-z0-9_]*):\s*(.*)$/.exec(line);
    if (m) out[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
  }
  return out;
}

function refuse(message, status) {
  const err = new Error(message);
  err.status = status || 400;
  throw err;
}

function guard(name) {
  // Only ever touch markdown directly inside the three folders this manages.
  const ok = new RegExp("^(" + [DRAFTS, POSTS, ARCHIVE].join("|") + ")/[A-Za-z0-9._-]+\\.(md|markdown)$");
  if (!ok.test(String(name || ""))) refuse("Refusing to touch a path outside the draft folders: " + name);
  return name;
}

// A single image file somewhere under assets/img.
function guardImage(path) {
  const ok = new RegExp("^" + IMAGES + "/(?:[A-Za-z0-9._-]+/)*[A-Za-z0-9._-]+\\.(" + IMAGE_TYPES.join("|") + ")$", "i");
  if (!ok.test(String(path || "")) || String(path).indexOf("..") > -1) {
    refuse("Refusing to touch a path outside " + IMAGES + ": " + path);
  }
  return path;
}

// A folder to browse, which may only ever be assets/img or below it.
function guardDir(dir) {
  const clean = String(dir || IMAGES).replace(/\/+$/, "");
  const ok = new RegExp("^" + IMAGES + "(?:/[A-Za-z0-9._-]+)*$");
  if (!ok.test(clean) || clean.indexOf("..") > -1) refuse("Not a folder this manages: " + dir);
  return clean;
}

// Mirrors _plugins/obsidian_images.rb, so a preview shows what the build will.
function expandImages(text) {
  return String(text)
    .replace(/!\[\[([^\]|]+?)(?:\|([^\]]*))?\]\]/g, function (m, file, alt) {
      const label = /^\d+(x\d+)?$/.test((alt || "").trim()) ? "" : (alt || "").trim();
      const name = file.trim().replace(/^\/+/, "");
      const path = name.indexOf("/") > -1 ? name : IMAGES + "/" + name;
      return "![" + label + "](/" + path.replace(/ /g, "%20") + ")";
    })
    .replace(/(!\[[^\]]*\]\(<?)(?:\.\/|(?:\.\.\/)+)?(assets\/)/g, "$1/$2");
}

// Front matter is configuration, not prose: it must not reach the preview.
function stripFrontMatter(text) {
  return String(text).replace(/^---\s*\n[\s\S]*?\n---\s*\n?/, "");
}

// Kramdown's {: .wide} attribute lists mean nothing to a GFM renderer, so turn
// the image ones into real HTML with the class on, and drop the rest rather
// than letting them show up as literal text in the preview.
function applyAttributeLists(text) {
  return String(text)
    .replace(/!\[([^\]]*)\]\(([^)\s]+)[^)]*\)\s*\{:\s*\.([A-Za-z0-9_-]+)\s*\}/g, function (m, alt, src, cls) {
      return '<img src="' + src + '" alt="' + String(alt).replace(/"/g, "&quot;") + '" class="' + cls + '">';
    })
    .replace(/\{:[^}\n]*\}/g, "");
}

/* ------------------------------------------------------------- operations */

async function listDir(dir) {
  let items;
  try {
    items = await gh(`/repos/${REPO}/contents/${dir}?ref=${encodeURIComponent(BRANCH)}`);
  } catch (e) {
    if (e.status === 404) return []; // folder does not exist yet
    throw e;
  }
  if (!Array.isArray(items)) return [];

  return items
    .filter((f) => f.type === "file" && /\.(md|markdown)$/.test(f.name))
    .map((f) => ({ name: f.name, path: f.path, sha: f.sha, size: f.size }))
    .sort((a, b) => b.name.localeCompare(a.name));
}

async function readFile(path) {
  const file = await gh(`/repos/${REPO}/contents/${encodeURIComponent(path).replace(/%2F/g, "/")}?ref=${encodeURIComponent(BRANCH)}`);
  const text = Buffer.from(file.content || "", "base64").toString("utf8");
  return { path: file.path, sha: file.sha, text };
}

async function putFile(path, text, message, sha) {
  const payload = {
    message,
    content: Buffer.from(text, "utf8").toString("base64"),
    branch: BRANCH,
  };
  if (sha) payload.sha = sha; // updating rather than creating

  return gh(`/repos/${REPO}/contents/${encodeURIComponent(path).replace(/%2F/g, "/")}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

// One commit that adds the file at its new path and removes the old one, so a
// publish can never leave the post in both folders or neither.
async function moveFile(from, to, message) {
  const source = await gh(`/repos/${REPO}/contents/${from}?ref=${encodeURIComponent(BRANCH)}`);

  const ref = await gh(`/repos/${REPO}/git/ref/heads/${encodeURIComponent(BRANCH)}`);
  const head = ref.object.sha;
  const headCommit = await gh(`/repos/${REPO}/git/commits/${head}`);

  const tree = await gh(`/repos/${REPO}/git/trees`, {
    method: "POST",
    body: JSON.stringify({
      base_tree: headCommit.tree.sha,
      tree: [
        { path: to, mode: "100644", type: "blob", sha: source.sha },
        { path: from, mode: "100644", type: "blob", sha: null },
      ],
    }),
  });

  const commit = await gh(`/repos/${REPO}/git/commits`, {
    method: "POST",
    body: JSON.stringify({ message, tree: tree.sha, parents: [head] }),
  });

  await gh(`/repos/${REPO}/git/refs/heads/${encodeURIComponent(BRANCH)}`, {
    method: "PATCH",
    body: JSON.stringify({ sha: commit.sha }),
  });

  return { from, to, commit: commit.sha };
}

/* ----------------------------------------------------------------- routes */

const actions = {
  async list() {
    const [drafts, archived] = await Promise.all([listDir(DRAFTS), listDir(ARCHIVE)]);

    // Titles come from front matter, so the list reads like the blog, not like
    // a file manager. Only drafts are opened; the archive is just counted.
    const detailed = await Promise.all(
      drafts.slice(0, 50).map(async (d) => {
        try {
          const file = await readFile(d.path);
          const fm = peek(file.text);
          return { ...d, title: fm.title || d.name, date: fm.date || "", categories: fm.categories || "" };
        } catch (e) {
          return { ...d, title: d.name, date: "", categories: "" };
        }
      })
    );

    return { drafts: detailed, archived: archived.length };
  },

  async read(body) {
    return readFile(guard(body.path));
  },

  async create(body) {
    const title = String(body.title || "").trim();
    if (!title) {
      const err = new Error("A title is needed to name the file.");
      err.status = 400;
      throw err;
    }

    const date = /^\d{4}-\d{2}-\d{2}$/.test(body.date || "") ? body.date : manilaDate();
    const slug = slugify(title) || "untitled";
    const path = `${DRAFTS}/${date}-${slug}.md`;

    // Never silently overwrite an existing draft with the same name.
    try {
      await gh(`/repos/${REPO}/contents/${path}?ref=${encodeURIComponent(BRANCH)}`);
      const err = new Error("A draft already exists at " + path);
      err.status = 409;
      throw err;
    } catch (e) {
      if (e.status !== 404) throw e;
    }

    const text = frontMatter({ ...body, date });
    await putFile(path, text, `draft: ${title}${SKIP}`);
    return { path, date, created: true };
  },

  async save(body) {
    const path = guard(body.path);
    const current = await readFile(path);
    const fm = peek(current.text);

    await putFile(path, String(body.text || ""), `edit draft: ${fm.title || path}${SKIP}`, current.sha);
    return { path, saved: true };
  },

  async publish(body) {
    const path = guard(body.path);
    if (!path.startsWith(DRAFTS + "/")) {
      const err = new Error("Only a draft can be published.");
      err.status = 400;
      throw err;
    }

    const name = path.slice(DRAFTS.length + 1);
    if (!/^\d{4}-\d{2}-\d{2}-/.test(name)) {
      const err = new Error("This draft has no YYYY-MM-DD- prefix, so Jekyll would not build it as a post. Rename it first.");
      err.status = 400;
      throw err;
    }

    const fm = peek((await readFile(path)).text);
    return moveFile(path, `${POSTS}/${name}`, `publish: ${fm.title || name}`);
  },

  async archive(body) {
    const path = guard(body.path);
    const name = path.slice(path.indexOf("/") + 1);
    const fm = peek((await readFile(path)).text);
    return moveFile(path, `${ARCHIVE}/${name}`, `archive: ${fm.title || name}${SKIP}`);
  },

  /* ------------------------------------------------------------- preview */

  // Rendered by GitHub rather than a bundled library, so the preview is real
  // GFM instead of an approximation, with no third-party script on the page.
  async render(body) {
    const source = applyAttributeLists(expandImages(stripFrontMatter(body.text || "")));
    if (!source.trim()) return { html: "" };

    const html = await gh("/markdown", {
      method: "POST",
      body: JSON.stringify({ text: source, mode: "gfm", context: REPO }),
    });

    return { html: typeof html === "string" ? html : "" };
  },

  /* -------------------------------------------------------------- images */

  async images(body) {
    const dir = guardDir(body.dir);

    let items;
    try {
      items = await gh(`/repos/${REPO}/contents/${dir}?ref=${encodeURIComponent(BRANCH)}`);
    } catch (e) {
      if (e.status === 404) return { dir, files: [], folders: [] };
      throw e;
    }
    if (!Array.isArray(items)) return { dir, files: [], folders: [] };

    const pattern = new RegExp("\\.(" + IMAGE_TYPES.join("|") + ")$", "i");

    return {
      dir,
      parent: dir === IMAGES ? null : dir.slice(0, dir.lastIndexOf("/")),
      folders: items
        .filter((f) => f.type === "dir")
        .map((f) => ({ name: f.name, path: f.path }))
        .sort((a, b) => b.name.localeCompare(a.name)),
      files: items
        .filter((f) => f.type === "file" && pattern.test(f.name))
        .map((f) => ({ name: f.name, path: f.path, sha: f.sha, size: f.size, url: "/" + f.path }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    };
  },

  async upload(body) {
    const raw = String(body.name || "").split("/").pop();
    const dot = raw.lastIndexOf(".");
    const ext = dot > -1 ? raw.slice(dot + 1).toLowerCase() : "";

    if (IMAGE_TYPES.indexOf(ext) === -1) {
      refuse(`${ext ? "." + ext : "That file"} is not an image this accepts (${IMAGE_TYPES.join(", ")}).`);
    }

    // The same tidy, findable names the writing guide asks for.
    const stem =
      raw
        .slice(0, dot)
        .toLowerCase()
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 60) || "image";

    const name = `${stem}.${ext}`;
    const path = `${IMAGES}/${name}`;

    const data = String(body.data || "");
    const bytes = Buffer.from(data, "base64");
    if (!bytes.length) refuse("That file arrived empty.");
    if (bytes.length > MAX_IMAGE_BYTES) {
      refuse(`That image is ${(bytes.length / 1048576).toFixed(1)} MB. The limit is 3 MB, and under 500 KB is kinder to readers.`);
    }

    let sha = null;
    try {
      const existing = await gh(`/repos/${REPO}/contents/${path}?ref=${encodeURIComponent(BRANCH)}`);
      if (!body.replace) {
        return { path, name, url: "/" + path, exists: true, size: existing.size };
      }
      sha = existing.sha; // replacing on purpose
    } catch (e) {
      if (e.status !== 404) throw e;
    }

    await gh(`/repos/${REPO}/contents/${path}`, {
      method: "PUT",
      body: JSON.stringify({
        message: `image: ${name}${SKIP}`,
        content: data,
        branch: BRANCH,
        ...(sha ? { sha } : {}),
      }),
    });

    return { path, name, url: "/" + path, size: bytes.length, uploaded: true };
  },

  async unlink(body) {
    const path = guardImage(body.path);
    const file = await gh(`/repos/${REPO}/contents/${path}?ref=${encodeURIComponent(BRANCH)}`);

    await gh(`/repos/${REPO}/contents/${path}`, {
      method: "DELETE",
      body: JSON.stringify({
        message: `remove image: ${path.split("/").pop()}${SKIP}`,
        sha: file.sha,
        branch: BRANCH,
      }),
    });

    return { path, deleted: true };
  },
};

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST." });
  }

  if (!TOKEN || !PASSPHRASE) {
    return res.status(500).json({
      error: "The editor is not configured yet: GITHUB_TOKEN and EDITOR_PASSPHRASE are missing from the Vercel environment.",
    });
  }

  const key = req.headers["x-editor-key"];
  if (!key || !compare(key, PASSPHRASE)) {
    // A small delay makes guessing the passphrase slow and tedious.
    await new Promise((r) => setTimeout(r, 700));
    return res.status(401).json({ error: "Wrong passphrase." });
  }

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const action = actions[body.action];

  if (!action) {
    return res.status(400).json({ error: "Unknown action: " + body.action });
  }

  try {
    return res.status(200).json(await action(body));
  } catch (e) {
    return res.status(e.status || 500).json({ error: e.message || "Something went wrong." });
  }
};
