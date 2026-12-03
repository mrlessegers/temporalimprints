# frozen_string_literal: true
#
# temporal imprints: lets posts written in Obsidian publish as they are.
#
# 1. Obsidian image embeds become normal Markdown images from /assets/img/
#      ![[still.jpg]]             -> ![](/assets/img/still.jpg)
#      ![[still.jpg|A caption]]   -> ![A caption](/assets/img/still.jpg)
#      ![[still.jpg|300]]         -> ![](/assets/img/still.jpg)   (Obsidian sizes are ignored)
# 2. Markdown images without the leading slash get it
#      ![x](assets/img/still.jpg) or ![x](../assets/img/still.jpg) -> ![x](/assets/img/still.jpg)
# 3. A thumbnail written as an Obsidian link works too
#      thumbnail: "[[still.jpg]]" -> thumbnail: /assets/img/still.jpg
#
# Delete this file to switch all of this off.

module TemporalImprints
  module ObsidianImages
    IMG_DIR = "assets/img"
    MARKDOWN = /\.(md|markdown)\z/i

    module_function

    def asset_path(name)
      name = name.strip.sub(%r{\A/+}, "")
      path = name.include?("/") ? name : "#{IMG_DIR}/#{name}"
      "/" + path.gsub(" ", "%20")
    end

    def convert(text)
      return text unless text.is_a?(String)

      text = text.gsub(/!\[\[([^\]|]+?)(?:\|([^\]]*))?\]\]/) do
        file = Regexp.last_match(1)
        alt = (Regexp.last_match(2) || "").strip
        alt = "" if alt.match?(/\A\d+(x\d+)?\z/)
        "![#{alt}](#{asset_path(file)})"
      end

      text.gsub(%r{(!\[[^\]]*\]\(<?)(?:\./|(?:\.\./)+)?(assets/)}) { "#{Regexp.last_match(1)}/#{Regexp.last_match(2)}" }
    end

    def fix_thumbnail(data)
      thumb = data["thumbnail"]
      thumb = thumb.first if thumb.is_a?(Array) && thumb.size == 1
      return unless thumb.is_a?(String)

      if (m = thumb.strip.match(/\A!?\[\[([^\]|]+?)(?:\|[^\]]*)?\]\]\z/))
        data["thumbnail"] = asset_path(m[1])
      elsif thumb.strip.start_with?("assets/")
        data["thumbnail"] = "/" + thumb.strip
      end
    end
  end
end

Jekyll::Hooks.register :site, :post_read do |site|
  items = site.documents + site.pages
  items.each do |item|
    path = item.respond_to?(:path) ? item.path.to_s : ""
    next unless path.match?(TemporalImprints::ObsidianImages::MARKDOWN)

    item.content = TemporalImprints::ObsidianImages.convert(item.content)
    TemporalImprints::ObsidianImages.fix_thumbnail(item.data)
  end
end
