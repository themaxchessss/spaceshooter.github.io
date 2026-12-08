# STARFALL campaign rules, compiled to browser JavaScript with Opal.
require 'js'
# Keep browser input, rendering and audio in the browser layer.
# The Opal build publishes this Ruby engine for the GitHub Pages client.
module StarfallRuby
  def self.mission_progress(kind, goal, total_kills, run_wave, run_score)
    value = case kind.to_s
            when "kills" then total_kills
            when "wave" then run_wave
            else run_score
            end
    [[value.to_i, 0].max, goal.to_i].min
  end

  def self.mission_complete?(kind, goal, total_kills, run_wave, run_score)
    mission_progress(kind, goal, total_kills, run_wave, run_score) >= goal.to_i
  end

  def self.daily_complete?(daily_kills, goal = 25)
    daily_kills.to_i >= goal.to_i
  end

  def self.credit_total(current, reward)
    [current.to_i, 0].max + [reward.to_i, 0].max
  end
end

# Export a small, stable bridge for the existing browser interface.
JS.global[:StarfallRuby] = StarfallRuby
