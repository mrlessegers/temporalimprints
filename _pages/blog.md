---
layout: default
permalink: /
title: writing
nav: true
nav_order: 1
pagination:
  enabled: true
  collection: posts
  permalink: /page/:num/
  per_page: 5
  sort_field: date
  sort_reverse: true
  trail:
    before: 1
    after: 3
---

<div class="post">

  <header class="ti-masthead">
    <h1>{{ site.blog_name }}</h1>
  </header>

  {% if site.home_banner and paginator.page == 1 %}
  <figure class="ti-banner">
    <img src="{{ site.home_banner | relative_url }}" alt="{{ site.home_banner_caption | escape }}" style="object-position: {{ site.home_banner_position | default: '50% 25%' }}">
    {% if site.home_banner_caption %}<figcaption>{{ site.home_banner_caption }}</figcaption>{% endif %}
  </figure>
  {% endif %}

  <div class="ti-list">
    {% if page.pagination.enabled %}
      {% assign postlist = paginator.posts %}
    {% else %}
      {% assign postlist = site.posts %}
    {% endif %}

    {% for post in postlist %}
    <article class="ti-entry">
      <h2>
        {% if post.redirect == blank %}
          <a class="post-title" href="{{ post.url | relative_url }}">{{ post.title }}</a>
        {% elsif post.redirect contains '://' %}
          <a class="post-title" href="{{ post.redirect }}" target="_blank" rel="noopener">{{ post.title }}</a>
        {% else %}
          <a class="post-title" href="{{ post.redirect | relative_url }}">{{ post.title }}</a>
        {% endif %}
      </h2>

      <p class="ti-meta">
        by {% if post.author %}{{ post.author }}{% else %}{{ site.first_name }} {{ site.middle_name }} {{ site.last_name }}{% endif %}<span class="ti-sep">&middot;</span><time datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: '%-d %b %Y' }}</time>{% if post.categories.size > 0 %}<span class="ti-sep">&middot;</span>in {% for category in post.categories %}<a href="{{ category | slugify | prepend: '/blog/category/' | relative_url }}">{{ category }}</a>{% unless forloop.last %}, {% endunless %}{% endfor %}{% endif %}
      </p>

      {% if post.thumbnail %}
      <figure class="ti-lead{% if post.thumbnail_size %} ti-lead--{{ post.thumbnail_size }}{% endif %}">
        <img src="{{ post.thumbnail | relative_url }}" alt="{{ post.thumbnail_caption | default: post.title | strip_html | escape }}" loading="lazy">
        {% if post.thumbnail_caption %}<figcaption>{{ post.thumbnail_caption | markdownify | remove: '<p>' | remove: '</p>' | strip }}</figcaption>{% endif %}
      </figure>
      {% endif %}

      <div class="ti-body">
        {{ post.content }}
      </div>
    </article>
    {% endfor %}
  </div>

  {% if page.pagination.enabled %}
    {% include pagination.liquid %}
  {% endif %}

</div>
