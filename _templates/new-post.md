<%*
const title = (await tp.system.prompt("Post title")) || "Untitled";
const date = tp.date.now("YYYY-MM-DD");
const slug = title.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
await tp.file.move("_drafts/" + date + "-" + slug);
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
---

