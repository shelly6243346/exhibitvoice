(function (global) {
  var STOP = {
    the: 1, a: 1, an: 1, and: 1, or: 1, of: 1, to: 1, in: 1, on: 1, for: 1,
    is: 1, was: 1, were: 1, what: 1, who: 1, when: 1, where: 1, why: 1, how: 1,
    this: 1, that: 1, with: 1, from: 1, about: 1, did: 1, does: 1, can: 1,
    tell: 1, me: 1, please: 1, you: 1, it: 1, its: 1
  };

  function tokens(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter(function (word) { return word && !STOP[word] && word.length > 2; });
  }

  function corpusFromExhibit(exhibit) {
    var scripts = exhibit.scripts || {};
    var chunks = [
      exhibit.title,
      exhibit.location,
      exhibit.notes,
      exhibit.visualDescription
    ];
    ["general", "family", "indepth"].forEach(function (key) {
      if (scripts[key] && scripts[key].text) chunks.push(scripts[key].text);
    });
    return chunks.filter(Boolean).join(". ");
  }

  function answer(question, exhibits, currentExhibit) {
    var qTokens = tokens(question);
    if (!qTokens.length) {
      return { known: false, text: "Ask a question about the object, place, or story in the approved notes." };
    }

    var pool = (exhibits || []).filter(function (exhibit) {
      return exhibit.status === "approved";
    });
    if (currentExhibit && currentExhibit.status === "approved") {
      pool = [currentExhibit].concat(pool.filter(function (item) { return item.id !== currentExhibit.id; }));
    }

    var scored = [];
    pool.forEach(function (exhibit) {
      var sentences = global.ExhibitScripts.splitSentences(corpusFromExhibit(exhibit));
      sentences.forEach(function (sentence) {
        var sTokens = tokens(sentence);
        var overlap = qTokens.filter(function (token) { return sTokens.indexOf(token) !== -1; });
        if (!overlap.length) return;
        var score = overlap.length / qTokens.length;
        if (currentExhibit && exhibit.id === currentExhibit.id) score += 0.15;
        scored.push({ score: score, sentence: sentence, title: exhibit.title, overlap: overlap.length });
      });
    });

    scored.sort(function (a, b) { return b.score - a.score; });
    var best = scored.filter(function (item) { return item.overlap >= 1 && item.score >= 0.34; }).slice(0, 2);
    if (!best.length) {
      return {
        known: false,
        text: "I do not know that from the approved exhibit content. Try asking about a detail named on this stop, such as a date, place, or object."
      };
    }

    var lines = best.map(function (item) {
      return item.title + ": " + item.sentence;
    });
    return {
      known: true,
      text: lines.join(" ")
    };
  }

  global.ExhibitQA = { answer: answer, tokens: tokens };
})(window);
