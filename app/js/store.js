(function (global) {
  var KEY = "exhibitvoice.studio.v1";

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function uid(prefix) {
    return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  }

  function sampleState() {
    var sample = global.ExhibitSample;
    return {
      version: 1,
      museum: clone(sample.museum),
      exhibits: clone(sample.exhibits),
      tours: clone(sample.tours),
      feedback: clone(sample.feedback),
      activity: clone(sample.activity),
      settings: { speechRate: 1, largeText: false }
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) {
        var fresh = sampleState();
        save(fresh);
        return fresh;
      }
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.exhibits) || !Array.isArray(parsed.tours)) {
        return sampleState();
      }
      parsed.settings = parsed.settings || { speechRate: 1, largeText: false };
      parsed.feedback = parsed.feedback || [];
      parsed.activity = parsed.activity || [];
      parsed.museum = parsed.museum || clone(global.ExhibitSample.museum);
      return parsed;
    } catch (err) {
      return sampleState();
    }
  }

  function save(state) {
    localStorage.setItem(KEY, JSON.stringify(state));
  }

  function addActivity(state, text) {
    state.activity.unshift({
      id: uid("act"),
      text: text,
      at: new Date().toISOString()
    });
    state.activity = state.activity.slice(0, 40);
  }

  function exportJson(state) {
    return JSON.stringify(state, null, 2);
  }

  function importJson(text) {
    var parsed = JSON.parse(text);
    if (!parsed || !Array.isArray(parsed.exhibits) || !Array.isArray(parsed.tours)) {
      throw new Error("This file is not an ExhibitVoice studio export.");
    }
    parsed.version = 1;
    parsed.feedback = parsed.feedback || [];
    parsed.activity = parsed.activity || [];
    parsed.settings = parsed.settings || { speechRate: 1, largeText: false };
    parsed.museum = parsed.museum || clone(global.ExhibitSample.museum);
    return parsed;
  }

  global.ExhibitStore = {
    KEY: KEY,
    load: load,
    save: save,
    sampleState: sampleState,
    addActivity: addActivity,
    exportJson: exportJson,
    importJson: importJson,
    uid: uid,
    clone: clone
  };
})(window);
