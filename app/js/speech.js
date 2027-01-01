(function (global) {
  var utterance = null;
  var speaking = false;
  var paused = false;

  function supported() {
    return typeof global.speechSynthesis !== "undefined" && typeof global.SpeechSynthesisUtterance !== "undefined";
  }

  function stop() {
    if (!supported()) return;
    global.speechSynthesis.cancel();
    utterance = null;
    speaking = false;
    paused = false;
  }

  function play(text, rate, onend) {
    if (!supported()) return false;
    stop();
    utterance = new SpeechSynthesisUtterance(String(text || ""));
    utterance.rate = Number(rate) || 1;
    utterance.lang = "en-US";
    utterance.onend = function () {
      speaking = false;
      paused = false;
      if (typeof onend === "function") onend();
    };
    utterance.onerror = function () {
      speaking = false;
      paused = false;
    };
    speaking = true;
    paused = false;
    global.speechSynthesis.speak(utterance);
    return true;
  }

  function pause() {
    if (!supported() || !speaking) return;
    global.speechSynthesis.pause();
    paused = true;
  }

  function resume() {
    if (!supported()) return;
    global.speechSynthesis.resume();
    paused = false;
    speaking = true;
  }

  global.ExhibitSpeech = {
    supported: supported,
    play: play,
    pause: pause,
    resume: resume,
    stop: stop,
    isSpeaking: function () { return speaking && !paused; },
    isPaused: function () { return paused; }
  };
})(window);
