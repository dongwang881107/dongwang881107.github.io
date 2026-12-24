# frozen_string_literal: true
# Validate the editorial data before building. tools/check_site.py checks both rendered languages.
require "yaml"
require "date"
require "set"

Dir.chdir(File.expand_path("..", __dir__))
topics = YAML.load_file("_data/knowledge_topics.yml").map { |row| row.fetch("id") }
sections = YAML.load_file("_data/writing_sections.yml").keys
cards = Dir["_data/cards/*.yml"].flat_map { |path| YAML.load_file(path) }
ids = cards.map { |card| card.fetch("id") }
abort "No permanent notes" if ids.empty?
abort "Duplicate note ID" unless ids.uniq == ids

def bilingual!(id, value)
  %w[zh-CN en].each do |lang|
    text = value.fetch(lang)
    abort "#{id} needs #{lang} text" unless text.is_a?(String) && !text.strip.empty?
  end
end

incoming = Hash.new(0)
cards.each do |card|
  id = card.fetch("id")
  abort "Invalid ID #{id}" unless id.match?(/\A[a-z][a-z0-9-]*\z/)
  abort "#{id} has an unknown topic" unless topics.include?(card.fetch("topic"))
  abort "#{id} needs a manuscript section" unless sections.include?(card.fetch("use"))
  abort "#{id} has an invalid date" unless Date.iso8601(card.fetch("date")).iso8601 == card["date"]
  abort "#{id} needs a site source" unless card.fetch("source").match?(%r{\A/(research|knowledge|literature)/})
  %w[title claim evidence limit implication].each { |key| bilingual!("#{id}.#{key}", card.fetch(key)) }
  card.fetch("refs").each do |ref|
    abort "#{id} invalid reference" if ref.fetch("label").strip.empty? || !ref.fetch("url").start_with?("https://")
  end
  targets = Set.new
  card.fetch("links").each do |edge|
    target = edge.fetch("to")
    abort "Invalid link #{id} -> #{target}" unless target != id && ids.include?(target) && targets.add?(target)
    bilingual!("#{id} -> #{target}", edge)
    incoming[target] += 1
  end
end
cards.each do |card|
  id = card["id"]
  abort "Isolated card #{id}" if card["links"].empty? && incoming[id].zero?
end
puts "#{cards.size} bilingual cards, #{incoming.values.sum} directed links, no isolated cards."
