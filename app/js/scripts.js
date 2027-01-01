(function (global) {
  var WORDS_PER_MINUTE = 140;

  function splitSentences(text) {
    return String(text || "")
      .replace(/\s+/g, " ")
      .trim()
      .split(/(?<=[.!?])\s+/)
      .map(function (part) { return part.trim(); })
      .filter(Boolean);
  }

  function wordCount(text) {
    var words = String(text || "").trim().match(/\S+/g);
    return words ? words.length : 0;
  }

  function listeningLabel(text) {
    var words = wordCount(text);
    if (!words) return "0 min";
    var minutes = words / WORDS_PER_MINUTE;
    if (minutes < 1) return Math.max(15, Math.round(minutes * 60)) + " sec";
    return minutes.toFixed(1) + " min";
  }

  function listeningSeconds(text) {
    return Math.round((wordCount(text) / WORDS_PER_MINUTE) * 60);
  }

  function generate(exhibit, audience) {
    var title = exhibit.title || "this exhibit";
    var location = exhibit.location || "the gallery";
    var notes = splitSentences(exhibit.notes);
    var visual = String(exhibit.visualDescription || "").trim();
    var body = notes.join(" ");
    var script = "";

    if (audience === "family") {
      script = "Welcome, families. You are looking at " + title + " in " + location + ". ";
      if (visual) script += "Look together: " + visual + " ";
      script += body + " Ask a young visitor what they notice first, then read the next sentence of the story with them.";
    } else if (audience === "indepth") {
      script = "In-depth stop: " + title + ". Location: " + location + ". ";
      if (visual) script += "Visual description: " + visual + " ";
      script += "Curator notes, kept in the order they were written: " + body + " ";
      script += "These sentences stay close to the approved notes so a visitor can separate observation from interpretation.";
    } else {
      script = "You are at " + title + ", in " + location + ". ";
      if (visual) script += visual + " ";
      script += body;
    }

    return script.replace(/\s+/g, " ").trim();
  }

  global.ExhibitScripts = {
    WORDS_PER_MINUTE: WORDS_PER_MINUTE,
    splitSentences: splitSentences,
    wordCount: wordCount,
    listeningLabel: listeningLabel,
    listeningSeconds: listeningSeconds,
    generate: generate
  };
})(window);
