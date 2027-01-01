(function () {
  var store = window.ExhibitStore;
  var scripts = window.ExhibitScripts;
  var speech = window.ExhibitSpeech;
  var qa = window.ExhibitQA;
  var state = store.load();
  var ui = {
    exhibitQuery: "",
    exhibitStatus: "all",
    exhibitCategory: "all",
    scriptExhibitId: "",
    scriptAudience: "general",
    previewTourId: "",
    previewStop: 0,
    previewAudience: "",
    visitorMode: false,
    qaAnswer: "",
    placardTourId: ""
  };

  function $(id) { return document.getElementById(id); }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function persist() { store.save(state); }

  function toast(message) {
    var stack = $("toasts");
    var el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    stack.appendChild(el);
    setTimeout(function () { el.remove(); }, 3200);
  }

  function exhibitById(id) {
    return state.exhibits.find(function (item) { return item.id === id; });
  }

  function tourById(id) {
    return state.tours.find(function (item) { return item.id === id; });
  }

  function statusBadge(status) {
    var label = status === "review" ? "In review" : status;
    return '<span class="badge badge-' + escapeHtml(status) + '">' + escapeHtml(label) + "</span>";
  }

  function artworkHtml(exhibit) {
    if (exhibit.artwork && exhibit.artwork.indexOf("data:image") === 0) {
      return '<img src="' + exhibit.artwork + '" alt="' + escapeHtml(exhibit.artworkAlt || exhibit.title) + '">';
    }
    return exhibit.artwork || "";
  }

  function scriptText(exhibit, audience) {
    if (!exhibit) return "";
    var pack = exhibit.scripts && exhibit.scripts[audience];
    if (pack && pack.text) return pack.text;
    return scripts.generate(exhibit, audience);
  }

  function tourDuration(tour) {
    if (!tour) return "0 min";
    var seconds = 0;
    tour.stopIds.forEach(function (id) {
      var exhibit = exhibitById(id);
      if (!exhibit) return;
      seconds += scripts.listeningSeconds(scriptText(exhibit, tour.audience || "general"));
    });
    if (!seconds) return "0 min";
    if (seconds < 60) return seconds + " sec";
    return (seconds / 60).toFixed(1) + " min";
  }

  function parseRoute() {
    var hash = (location.hash || "#/overview").replace(/^#/, "");
    var parts = hash.split("?")[0].split("/").filter(Boolean);
    var query = {};
    var q = hash.split("?")[1];
    if (q) {
      q.split("&").forEach(function (pair) {
        var bits = pair.split("=");
        query[decodeURIComponent(bits[0])] = decodeURIComponent(bits[1] || "");
      });
    }
    return { name: parts[0] || "overview", id: parts[1] || "", query: query };
  }

  function setTitle(text) {
    $("view-title").textContent = text;
    document.title = text + " · ExhibitVoice Studio";
  }

  function closeSidebar() {
    $("sidebar").classList.remove("open");
    $("menu-btn").setAttribute("aria-expanded", "false");
  }

  function confirmDialog(title, message, onYes) {
    var root = $("modal-root");
    root.innerHTML =
      '<div class="modal-backdrop" role="presentation">' +
        '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="confirm-title">' +
          "<h2 id=\"confirm-title\">" + escapeHtml(title) + "</h2>" +
          "<p>" + escapeHtml(message) + "</p>" +
          '<div class="row-actions">' +
            '<button class="btn btn-copper" type="button" id="confirm-yes">Confirm</button>' +
            '<button class="btn btn-ghost" type="button" id="confirm-no">Cancel</button>' +
          "</div>" +
        "</div>" +
      "</div>";
    $("confirm-yes").focus();
    $("confirm-yes").onclick = function () {
      root.innerHTML = "";
      onYes();
    };
    $("confirm-no").onclick = function () { root.innerHTML = ""; };
  }

  function openModal(html) {
    $("modal-root").innerHTML =
      '<div class="modal-backdrop" role="presentation">' +
        '<div class="modal" role="dialog" aria-modal="true">' + html + "</div>" +
      "</div>";
  }

  function closeModal() {
    $("modal-root").innerHTML = "";
  }

  function sampleBanner() {
    return '<div class="sample-banner"><span class="badge badge-sample">Sample data</span><span>Millbrook County Historical Museum is a fictional sample museum. Studio counts are computed from the exhibits and tours stored in this browser.</span></div>';
  }

  function renderOverview() {
    setTitle("Overview");
    var review = state.exhibits.filter(function (item) { return item.status === "review"; });
    var approved = state.exhibits.filter(function (item) { return item.status === "approved"; });
    var html = sampleBanner();
    html += '<section class="overview-welcome"><div><p class="overview-kicker">' + escapeHtml(state.museum.name) + '</p><h2>Stories worth stopping for.</h2><p>Prepare your collection, shape a tour, and hear it the way your visitors will.</p></div><div class="row-actions"><a class="btn overview-primary" href="#/exhibits">Manage collection</a><a class="btn overview-secondary" href="#/tours">Build a tour</a></div></section>';
    html += '<div class="stats">';
    html += '<div class="stat"><span>Exhibits</span><strong>' + state.exhibits.length + '</strong><small>In your collection</small></div>';
    html += '<div class="stat"><span>Tours</span><strong>' + state.tours.length + '</strong><small>Self-guided routes</small></div>';
    html += '<div class="stat"><span>Approved</span><strong>' + approved.length + '</strong><small>Ready for visitors</small></div>';
    html += '<div class="stat"><span>Review queue</span><strong>' + review.length + '</strong><small>Awaiting curator review</small></div>';
    html += "</div>";
    html += '<div class="overview-columns"><div>';
    html += '<section class="panel"><div class="panel-heading"><h2>Your tours</h2><a href="#/tours">View all</a></div>';
    if (!state.tours.length) html += '<div class="empty">No tours yet. Build a tour to get started.</div>';
    state.tours.slice(0, 4).forEach(function (tour) {
      var first = exhibitById(tour.stopIds[0]);
      html += '<a class="overview-tour" href="#/preview/' + encodeURIComponent(tour.id) + '">';
      html += '<span class="overview-thumb" aria-hidden="true">' + (first ? artworkHtml(first) : "") + '</span>';
      html += '<span class="overview-tour-text"><strong>' + escapeHtml(tour.title) + '</strong><small>' + tour.stopIds.length + ' stops · ' + escapeHtml(tourDuration(tour)) + ' · ' + escapeHtml(audienceLabel(tour.audience)) + '</small></span><span class="overview-tour-go">Preview →</span></a>';
    });
    html += '</section>';
    html += '<section class="panel"><div class="panel-heading"><h2>Review queue</h2><a href="#/scripts">Open script studio</a></div>';
    if (!review.length) {
      html += '<div class="empty">No exhibits are waiting for review.</div>';
    } else {
      html += '<ul class="activity">';
      review.forEach(function (item) {
        html += '<li class="review-item"><span><a href="#/exhibits">' + escapeHtml(item.title) + '</a><small>' + escapeHtml(item.location) + '</small></span>' + statusBadge(item.status) + '</li>';
      });
      html += "</ul>";
    }
    html += "</section></div>";
    html += '<section class="panel recent-panel"><h2>Recent activity</h2>';
    if (!state.activity.length) {
      html += '<div class="empty">No activity yet. Create an exhibit or save a tour to start the log.</div>';
    } else {
      html += '<ul class="activity timeline">';
      state.activity.slice(0, 8).forEach(function (item) {
        html += "<li>" + escapeHtml(item.text) + ' <span class="muted activity-date">' + escapeHtml(new Date(item.at).toLocaleString(undefined, { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" })) + "</span></li>";
      });
      html += "</ul>";
    }
    html += "</section></div>";
    $("main").innerHTML = html;
  }

  function audienceLabel(value) {
    return ({ general: "General visitors", family: "Families and children", indepth: "In-depth" })[value] || value || "General visitors";
  }

  function filteredExhibits() {
    var q = ui.exhibitQuery.toLowerCase();
    return state.exhibits.filter(function (item) {
      var matchesQuery = !q || [item.title, item.location, item.category, item.notes].join(" ").toLowerCase().indexOf(q) !== -1;
      var matchesStatus = ui.exhibitStatus === "all" || item.status === ui.exhibitStatus;
      var matchesCategory = ui.exhibitCategory === "all" || item.category === ui.exhibitCategory;
      return matchesQuery && matchesStatus && matchesCategory;
    });
  }

  function categories() {
    var set = {};
    state.exhibits.forEach(function (item) { set[item.category] = true; });
    return Object.keys(set).sort();
  }

  function renderExhibits() {
    setTitle("Exhibits");
    var list = filteredExhibits();
    var html = sampleBanner();
    html += '<div class="toolbar">';
    html += '<label class="sr-only" for="exhibit-search">Search exhibits</label>';
    html += '<input id="exhibit-search" type="search" placeholder="Search title, gallery, or notes" value="' + escapeHtml(ui.exhibitQuery) + '">';
    html += '<label class="sr-only" for="exhibit-status">Filter by status</label>';
    html += '<select id="exhibit-status"><option value="all">All statuses</option><option value="draft">Draft</option><option value="review">In review</option><option value="approved">Approved</option></select>';
    html += '<label class="sr-only" for="exhibit-category">Filter by category</label>';
    html += '<select id="exhibit-category"><option value="all">All categories</option>';
    categories().forEach(function (cat) {
      html += '<option value="' + escapeHtml(cat) + '">' + escapeHtml(cat) + "</option>";
    });
    html += "</select>";
    html += '<button class="btn btn-copper" type="button" id="new-exhibit">New exhibit</button>';
    html += "</div>";
    if (!list.length) {
      html += '<div class="empty">No exhibits match this search. Clear the filters or create a new exhibit.</div>';
    } else {
      html += '<div class="exhibit-grid">';
      list.forEach(function (item) {
        html += '<article class="exhibit-card"><div class="exhibit-art">' + artworkHtml(item) + "</div><div class=\"body\">";
        html += "<strong>" + escapeHtml(item.title) + "</strong>";
        html += "<div>" + escapeHtml(item.location) + " · " + escapeHtml(item.category) + "</div>";
        html += statusBadge(item.status);
        html += '<div class="row-actions">';
        html += '<button class="btn btn-ghost btn-small" type="button" data-edit="' + escapeHtml(item.id) + '">Edit</button>';
        html += '<button class="btn btn-ghost btn-small" type="button" data-delete="' + escapeHtml(item.id) + '">Delete</button>';
        html += "</div></div></article>";
      });
      html += "</div>";
    }
    $("main").innerHTML = html;
    $("exhibit-status").value = ui.exhibitStatus;
    $("exhibit-category").value = ui.exhibitCategory;
  }

  function exhibitForm(exhibit) {
    exhibit = exhibit || {
      title: "", location: "", category: "Object", notes: "", visualDescription: "",
      status: "draft", artwork: "", artworkAlt: ""
    };
    var html = "<h2>" + (exhibit.id ? "Edit exhibit" : "New exhibit") + "</h2>";
    html += '<form id="exhibit-form">';
    html += '<div class="grid-2">';
    html += field("Title", "ex-title", exhibit.title);
    html += field("Location / gallery", "ex-location", exhibit.location);
    html += field("Category", "ex-category", exhibit.category);
    html += '<div class="field"><label for="ex-status">Status</label><select id="ex-status"><option value="draft">Draft</option><option value="review">In review</option><option value="approved">Approved</option></select></div>';
    html += "</div>";
    html += '<div class="field"><label for="ex-notes">Curator notes</label><textarea id="ex-notes">' + escapeHtml(exhibit.notes) + "</textarea></div>";
    html += '<div class="field"><label for="ex-visual">Visual description for accessibility</label><textarea id="ex-visual">' + escapeHtml(exhibit.visualDescription) + "</textarea></div>";
    html += '<div class="field"><label for="ex-image">Optional local image</label><input id="ex-image" type="file" accept="image/*"><p class="help">Images stay in this browser. Sample exhibits use inline SVG illustrations.</p></div>';
    html += '<div class="row-actions"><button class="btn btn-copper" type="submit">Save exhibit</button><button class="btn btn-ghost" type="button" id="cancel-modal">Cancel</button></div>';
    html += "</form>";
    openModal(html);
    $("ex-status").value = exhibit.status || "draft";
    $("cancel-modal").onclick = closeModal;
    $("exhibit-form").onsubmit = function (event) {
      event.preventDefault();
      var title = $("ex-title").value.trim();
      if (!title) {
        toast("Enter an exhibit title.");
        $("ex-title").focus();
        return;
      }
      var file = $("ex-image").files[0];
      var finish = function (artwork) {
        var record = exhibit.id ? exhibitById(exhibit.id) : { id: store.uid("ex"), scripts: {} };
        record.title = title;
        record.location = $("ex-location").value.trim();
        record.category = $("ex-category").value.trim() || "Object";
        record.notes = $("ex-notes").value.trim();
        record.visualDescription = $("ex-visual").value.trim();
        record.status = $("ex-status").value;
        record.updatedAt = new Date().toISOString();
        if (artwork) {
          record.artwork = artwork;
          record.artworkAlt = title;
        } else if (!record.artwork) {
          record.artwork = window.ExhibitSample.exhibits[0].artwork;
          record.artworkAlt = "Placeholder illustration";
        }
        if (!exhibit.id) state.exhibits.unshift(record);
        store.addActivity(state, (exhibit.id ? "Updated exhibit “" : "Created exhibit “") + record.title + "”.");
        persist();
        closeModal();
        render();
        toast("Exhibit saved in this browser.");
      };
      if (file) {
        if (file.size > 400000) {
          toast("Choose an image smaller than 400 KB so it can fit in local storage.");
          return;
        }
        var reader = new FileReader();
        reader.onload = function () { finish(String(reader.result)); };
        reader.readAsDataURL(file);
      } else {
        finish("");
      }
    };
  }

  function field(label, id, value) {
    return '<div class="field"><label for="' + id + '">' + escapeHtml(label) + '</label><input id="' + id + '" value="' + escapeHtml(value || "") + '"></div>';
  }

  function renderScripts() {
    setTitle("Script studio");
    if (!ui.scriptExhibitId && state.exhibits[0]) ui.scriptExhibitId = state.exhibits[0].id;
    var exhibit = exhibitById(ui.scriptExhibitId) || state.exhibits[0];
    var html = sampleBanner();
    html += '<section class="panel"><p class="help">This prototype drafts narration with local templates and rules. It does not call a connected AI model, and it does not translate. Everything stays in English. Estimated listening time uses ' + scripts.WORDS_PER_MINUTE + " words per minute.</p>";
    if (!state.exhibits.length) {
      html += '<div class="empty">Add an exhibit before drafting a script.</div></section>';
      $("main").innerHTML = html;
      return;
    }
    html += '<div class="grid-2">';
    html += '<div class="field"><label for="script-exhibit">Exhibit</label><select id="script-exhibit">';
    state.exhibits.forEach(function (item) {
      html += '<option value="' + escapeHtml(item.id) + '">' + escapeHtml(item.title) + "</option>";
    });
    html += "</select></div>";
    html += '<div class="field"><label for="script-audience">Audience</label><select id="script-audience"><option value="general">General visitors</option><option value="family">Families and children</option><option value="indepth">In-depth</option></select></div>';
    html += "</div>";
    var current = scriptText(exhibit, ui.scriptAudience);
    html += '<div class="field"><label for="script-text">Editable script</label><textarea id="script-text">' + escapeHtml(current) + "</textarea></div>";
    html += "<p>Estimated listening time: <strong id=\"script-time\">" + escapeHtml(scripts.listeningLabel(current)) + "</strong> · " + scripts.wordCount(current) + " words</p>";
    html += '<div class="row-actions"><button class="btn btn-ghost" type="button" id="generate-script">Generate draft from notes</button><button class="btn btn-copper" type="button" id="save-script">Save script</button></div>';
    html += "</section>";
    $("main").innerHTML = html;
    $("script-exhibit").value = exhibit.id;
    $("script-audience").value = ui.scriptAudience;
  }

  function renderTours() {
    setTitle("Tours");
    var html = sampleBanner();
    html += '<div class="toolbar"><button class="btn btn-copper" type="button" id="new-tour">New tour</button></div>';
    if (!state.tours.length) {
      html += '<div class="empty">No tours yet. Create a tour and add approved stops.</div>';
    } else {
      state.tours.forEach(function (tour) {
        html += '<section class="panel"><h2>' + escapeHtml(tour.title) + "</h2>";
        html += "<p>" + escapeHtml(tour.summary || "") + "</p>";
        html += "<p>Audience: " + escapeHtml(audienceLabel(tour.audience)) + " · Stops: " + tour.stopIds.length + " · Total duration: " + escapeHtml(tourDuration(tour)) + "</p>";
        html += '<div class="stop-list">';
        if (!tour.stopIds.length) html += '<div class="empty">This tour has no stops yet.</div>';
        tour.stopIds.forEach(function (id, index) {
          var exhibit = exhibitById(id);
          html += '<div class="stop-item"><span>' + (index + 1) + ". " + escapeHtml(exhibit ? exhibit.title : "Missing exhibit") + "</span>";
          html += '<span class="row-actions">';
          html += '<button class="btn btn-ghost btn-small" type="button" data-up="' + escapeHtml(tour.id) + '" data-index="' + index + '">Up</button>';
          html += '<button class="btn btn-ghost btn-small" type="button" data-down="' + escapeHtml(tour.id) + '" data-index="' + index + '">Down</button>';
          html += '<button class="btn btn-ghost btn-small" type="button" data-remove-stop="' + escapeHtml(tour.id) + '" data-index="' + index + '">Remove</button>';
          html += "</span></div>";
        });
        html += "</div>";
        html += '<div class="row-actions" style="margin-top:12px">';
        html += '<button class="btn btn-ghost btn-small" type="button" data-edit-tour="' + escapeHtml(tour.id) + '">Edit tour</button>';
        html += '<button class="btn btn-ghost btn-small" type="button" data-add-stop="' + escapeHtml(tour.id) + '">Add stop</button>';
        html += '<a class="btn btn-copper btn-small" href="#/preview/' + encodeURIComponent(tour.id) + '">Preview</a>';
        html += '<button class="btn btn-ghost btn-small" type="button" data-delete-tour="' + escapeHtml(tour.id) + '">Delete</button>';
        html += "</div></section>";
      });
    }
    $("main").innerHTML = html;
  }

  function tourForm(tour) {
    tour = tour || { title: "", summary: "", audience: "general", stopIds: [] };
    var html = "<h2>" + (tour.id ? "Edit tour" : "New tour") + "</h2><form id=\"tour-form\">";
    html += field("Title", "tour-title", tour.title);
    html += '<div class="field"><label for="tour-summary">Summary</label><textarea id="tour-summary">' + escapeHtml(tour.summary || "") + "</textarea></div>";
    html += '<div class="field"><label for="tour-audience">Audience</label><select id="tour-audience"><option value="general">General visitors</option><option value="family">Families and children</option><option value="indepth">In-depth</option></select></div>';
    html += '<div class="row-actions"><button class="btn btn-copper" type="submit">Save tour</button><button class="btn btn-ghost" type="button" id="cancel-modal">Cancel</button></div></form>';
    openModal(html);
    $("tour-audience").value = tour.audience || "general";
    $("cancel-modal").onclick = closeModal;
    $("tour-form").onsubmit = function (event) {
      event.preventDefault();
      var title = $("tour-title").value.trim();
      if (!title) {
        toast("Enter a tour title.");
        return;
      }
      var record = tour.id ? tourById(tour.id) : { id: store.uid("tour"), stopIds: [] };
      record.title = title;
      record.summary = $("tour-summary").value.trim();
      record.audience = $("tour-audience").value;
      record.updatedAt = new Date().toISOString();
      if (!tour.id) state.tours.unshift(record);
      store.addActivity(state, (tour.id ? "Updated tour “" : "Created tour “") + record.title + "”.");
      persist();
      closeModal();
      render();
      toast("Tour saved.");
    };
  }

  function addStopDialog(tourId) {
    var tour = tourById(tourId);
    var available = state.exhibits.filter(function (item) { return tour.stopIds.indexOf(item.id) === -1; });
    var html = "<h2>Add a stop</h2>";
    if (!available.length) {
      html += "<p>Every exhibit is already on this tour.</p>";
    } else {
      html += '<div class="field"><label for="stop-exhibit">Exhibit</label><select id="stop-exhibit">';
      available.forEach(function (item) {
        html += '<option value="' + escapeHtml(item.id) + '">' + escapeHtml(item.title) + " (" + escapeHtml(item.status) + ")</option>";
      });
      html += "</select></div>";
      html += '<button class="btn btn-copper" type="button" id="confirm-add-stop">Add stop</button> ';
    }
    html += '<button class="btn btn-ghost" type="button" id="cancel-modal">Close</button>';
    openModal(html);
    $("cancel-modal").onclick = closeModal;
    if ($("confirm-add-stop")) {
      $("confirm-add-stop").onclick = function () {
        tour.stopIds.push($("stop-exhibit").value);
        store.addActivity(state, "Added a stop to “" + tour.title + "”.");
        persist();
        closeModal();
        render();
        toast("Stop added.");
      };
    }
  }

  function currentPreviewTour() {
    return tourById(ui.previewTourId) || state.tours[0];
  }

  function previewStopExhibit(tour) {
    if (!tour || !tour.stopIds.length) return null;
    if (ui.previewStop >= tour.stopIds.length) ui.previewStop = tour.stopIds.length - 1;
    if (ui.previewStop < 0) ui.previewStop = 0;
    return exhibitById(tour.stopIds[ui.previewStop]);
  }

  function visitorScreen(tour) {
    var exhibit = previewStopExhibit(tour);
    var audience = ui.previewAudience || (tour && tour.audience) || "general";
    var large = state.settings.largeText ? " large-text" : "";
    var html = '<div class="phone"><div class="phone-screen' + large + '" id="phone-screen">';
    html += '<p class="badge badge-sample">Sample data</p>';
    if (!tour || !exhibit) {
      html += '<div class="empty">This tour has no playable stops.</div></div></div>';
      return html;
    }
    var text = scriptText(exhibit, audience);
    html += "<p>Stop " + (ui.previewStop + 1) + " of " + tour.stopIds.length + "</p>";
    html += "<h2>" + escapeHtml(exhibit.title) + "</h2>";
    html += "<p>" + escapeHtml(exhibit.location) + "</p>";
    html += '<div class="exhibit-art">' + artworkHtml(exhibit) + "</div>";
    html += "<p><strong>Visual description.</strong> " + escapeHtml(exhibit.visualDescription || "No visual description yet.") + "</p>";
    html += '<div class="row-actions">';
    html += '<button class="btn btn-copper btn-small" type="button" id="speech-play">Play</button>';
    html += '<button class="btn btn-ghost btn-small" type="button" id="speech-pause">Pause</button>';
    html += '<button class="btn btn-ghost btn-small" type="button" id="speech-resume">Resume</button>';
    html += '<button class="btn btn-ghost btn-small" type="button" id="speech-stop">Stop</button>';
    html += "</div>";
    html += '<div class="field"><label for="speech-rate">Speech rate</label><input id="speech-rate" type="range" min="0.7" max="1.4" step="0.1" value="' + escapeHtml(state.settings.speechRate) + '"></div>';
    html += '<label><input id="large-text" type="checkbox"' + (state.settings.largeText ? " checked" : "") + "> Larger text</label>";
    if (!speech.supported()) {
      html += '<p class="help">Speech playback is not available in this browser. You can still read the transcript.</p>';
    }
    html += '<div class="transcript" id="transcript"><strong>Transcript</strong><p>' + escapeHtml(text) + "</p></div>";
    html += '<div class="row-actions" style="margin-top:10px">';
    html += '<button class="btn btn-ghost btn-small" type="button" id="prev-stop">Previous</button>';
    html += '<button class="btn btn-ghost btn-small" type="button" id="next-stop">Next</button>';
    html += "</div>";
    html += '<div class="field" style="margin-top:12px"><label for="qa-input">Ask about this stop</label><input id="qa-input" placeholder="For example: When was the lantern retired?"></div>';
    html += '<button class="btn btn-ghost btn-small" type="button" id="qa-ask">Find an answer in approved notes</button>';
    html += '<p id="qa-answer" class="help">' + escapeHtml(ui.qaAnswer) + "</p>";
    html += '<form id="preview-feedback"><div class="field"><label for="fb-rating">Rating</label><select id="fb-rating"><option value="5">5 — Excellent</option><option value="4">4 — Good</option><option value="3">3 — Fair</option><option value="2">2 — Poor</option><option value="1">1 — Very poor</option></select></div>';
    html += '<div class="field"><label for="fb-comment">Leave feedback</label><textarea id="fb-comment" maxlength="280"></textarea></div>';
    html += '<button class="btn btn-copper btn-small" type="submit">Submit feedback</button></form>';
    html += "</div></div>";
    return html;
  }

  function renderPreview(route) {
    setTitle("Visitor preview");
    if (route.id) ui.previewTourId = route.id;
    if (route.query.stop) ui.previewStop = Math.max(0, parseInt(route.query.stop, 10) - 1 || 0);
    if (route.query.visitor === "1") ui.visitorMode = true;
    var tour = currentPreviewTour();
    if (tour) ui.previewTourId = tour.id;
    document.body.classList.toggle("visitor-mode", ui.visitorMode);
    var html = "";
    if (ui.visitorMode) {
      html += '<div class="visitor-full"><p><button class="btn btn-ghost btn-small" type="button" id="exit-visitor">Back to studio</button></p>';
      html += "<h1>" + escapeHtml(state.museum.name) + "</h1>";
      html += visitorScreen(tour);
      html += "</div>";
    } else {
      html += sampleBanner();
      html += '<div class="preview-layout"><div class="panel preview-controls"><h2>Preview settings</h2>';
      html += '<div class="field"><label for="preview-tour">Tour</label><select id="preview-tour">';
      state.tours.forEach(function (item) {
        html += '<option value="' + escapeHtml(item.id) + '">' + escapeHtml(item.title) + "</option>";
      });
      html += "</select></div>";
      html += '<div class="field"><label for="preview-audience">Narration audience</label><select id="preview-audience"><option value="general">General visitors</option><option value="family">Families and children</option><option value="indepth">In-depth</option></select></div>';
      html += '<p class="help">Questions are answered only from approved exhibit notes, visual descriptions, and scripts. If the content does not cover the question, the preview says it does not know.</p>';
      html += '<button class="btn btn-copper" type="button" id="enter-visitor">Open full visitor mode</button>';
      html += "</div><div>" + visitorScreen(tour) + "</div></div>";
    }
    $("main").innerHTML = html;
    if ($("preview-tour") && tour) $("preview-tour").value = tour.id;
    if ($("preview-audience")) $("preview-audience").value = ui.previewAudience || (tour && tour.audience) || "general";
  }

  function visitorUrl(tour, stopNumber) {
    var path = "index.html#/preview/" + encodeURIComponent(tour.id) + "?visitor=1&stop=" + stopNumber;
    if (location.protocol === "http:" || location.protocol === "https:") {
      return location.origin + location.pathname.replace(/index\.html$/, "") + path;
    }
    return path;
  }

  function renderPlacards() {
    setTitle("Placards");
    if (!ui.placardTourId && state.tours[0]) ui.placardTourId = state.tours[0].id;
    var tour = tourById(ui.placardTourId) || state.tours[0];
    var html = sampleBanner();
    html += '<div class="toolbar no-print">';
    html += '<label for="placard-tour">Tour</label><select id="placard-tour">';
    state.tours.forEach(function (item) {
      html += '<option value="' + escapeHtml(item.id) + '">' + escapeHtml(item.title) + "</option>";
    });
    html += "</select>";
    html += '<button class="btn btn-copper" type="button" id="print-placards">Print placards</button></div>';
    html += '<p class="help no-print">Each placard shows a stop code and a visitor link. A QR code is drawn only when this page is served over http or https and a real code can be generated. Printed codes are not decorative stand-ins.</p>';
    if (!tour || !tour.stopIds.length) {
      html += '<div class="empty">Choose a tour with stops to print placards.</div>';
    } else {
      html += '<div class="placard-grid">';
      tour.stopIds.forEach(function (id, index) {
        var exhibit = exhibitById(id);
        var code = "MB-" + String(index + 1).padStart(2, "0");
        var url = visitorUrl(tour, index + 1);
        html += '<article class="placard">';
        html += '<p class="badge badge-sample">Sample data</p>';
        html += "<h3>" + escapeHtml(exhibit ? exhibit.title : "Missing exhibit") + "</h3>";
        html += "<p>" + escapeHtml(state.museum.name) + "</p>";
        html += '<p class="stop-code">' + code + "</p>";
        html += "<p>Open the visitor preview and choose this stop, or use the link below.</p>";
        html += "<p><a href=\"" + escapeHtml(url) + "\">" + escapeHtml(url) + "</a></p>";
        if ((location.protocol === "http:" || location.protocol === "https:") && window.ExhibitQR) {
          var svg = window.ExhibitQR.toSvg(url, 148);
          if (svg) html += '<div class="qr-box">' + svg + "</div>";
        }
        html += "</article>";
      });
      html += "</div>";
    }
    $("main").innerHTML = html;
    if ($("placard-tour") && tour) $("placard-tour").value = tour.id;
  }

  function renderFeedback() {
    setTitle("Feedback");
    var html = sampleBanner();
    html += '<p class="help">Entries marked Sample feedback were included with the fictional museum. Feedback submitted in visitor preview is stored only in this browser.</p>';
    if (!state.feedback.length) {
      html += '<div class="empty">No feedback yet. Submit a comment from visitor preview.</div>';
    } else {
      html += '<table class="table"><thead><tr><th>Tour</th><th>Rating</th><th>Comment</th><th>Source</th></tr></thead><tbody>';
      state.feedback.forEach(function (item) {
        var tour = tourById(item.tourId);
        html += "<tr><td>" + escapeHtml(tour ? tour.title : "Unknown tour") + "</td><td>" + escapeHtml(item.rating) + "</td><td>" + escapeHtml(item.comment) + "</td><td>" + (item.source === "sample" ? "Sample feedback" : "This browser") + "</td></tr>";
      });
      html += "</tbody></table>";
    }
    $("main").innerHTML = html;
  }

  function renderSettings() {
    setTitle("Settings");
    var html = sampleBanner();
    html += '<section class="panel"><h2>Local data</h2>';
    html += "<p>Studio records live in this browser. Export a JSON file before clearing site data.</p>";
    html += '<div class="row-actions">';
    html += '<button class="btn btn-copper" type="button" id="export-json">Export JSON</button>';
    html += '<label class="btn btn-ghost" for="import-json">Import JSON</label>';
    html += '<input class="sr-only" id="import-json" type="file" accept="application/json,.json">';
    html += '<button class="btn btn-ghost" type="button" id="reset-sample">Reset to sample data</button>';
    html += "</div></section>";
    $("main").innerHTML = html;
  }

  function render() {
    var route = parseRoute();
    document.body.classList.toggle("visitor-mode", route.name === "preview" && (ui.visitorMode || route.query.visitor === "1"));
    document.querySelectorAll("[data-nav]").forEach(function (link) {
      link.classList.toggle("active", link.getAttribute("data-nav") === route.name);
    });
    closeSidebar();
    if (route.name !== "preview") {
      speech.stop();
      ui.visitorMode = false;
      document.body.classList.remove("visitor-mode");
    }
    if (route.name === "overview") renderOverview();
    else if (route.name === "exhibits") renderExhibits();
    else if (route.name === "scripts") renderScripts();
    else if (route.name === "tours") renderTours();
    else if (route.name === "preview") renderPreview(route);
    else if (route.name === "placards") renderPlacards();
    else if (route.name === "feedback") renderFeedback();
    else if (route.name === "settings") renderSettings();
    else renderOverview();
  }

  function bind() {
    window.addEventListener("hashchange", render);
    $("menu-btn").onclick = function () {
      var open = $("sidebar").classList.toggle("open");
      $("menu-btn").setAttribute("aria-expanded", open ? "true" : "false");
    };

    $("main").addEventListener("input", function (event) {
      if (event.target.id === "exhibit-search") {
        ui.exhibitQuery = event.target.value;
        renderExhibits();
        $("exhibit-search").focus();
        $("exhibit-search").setSelectionRange(ui.exhibitQuery.length, ui.exhibitQuery.length);
      }
      if (event.target.id === "script-text") {
        $("script-time").textContent = scripts.listeningLabel(event.target.value);
      }
      if (event.target.id === "speech-rate") {
        state.settings.speechRate = Number(event.target.value);
        persist();
      }
    });

    $("main").addEventListener("change", function (event) {
      if (event.target.id === "exhibit-status") {
        ui.exhibitStatus = event.target.value;
        renderExhibits();
      }
      if (event.target.id === "exhibit-category") {
        ui.exhibitCategory = event.target.value;
        renderExhibits();
      }
      if (event.target.id === "script-exhibit") {
        ui.scriptExhibitId = event.target.value;
        renderScripts();
      }
      if (event.target.id === "script-audience") {
        ui.scriptAudience = event.target.value;
        renderScripts();
      }
      if (event.target.id === "preview-tour") {
        ui.previewTourId = event.target.value;
        ui.previewStop = 0;
        ui.qaAnswer = "";
        speech.stop();
        renderPreview(parseRoute());
      }
      if (event.target.id === "preview-audience") {
        ui.previewAudience = event.target.value;
        speech.stop();
        renderPreview(parseRoute());
      }
      if (event.target.id === "large-text") {
        state.settings.largeText = event.target.checked;
        persist();
        renderPreview(parseRoute());
      }
      if (event.target.id === "placard-tour") {
        ui.placardTourId = event.target.value;
        renderPlacards();
      }
      if (event.target.id === "import-json") {
        var file = event.target.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          try {
            state = store.importJson(String(reader.result));
            persist();
            toast("Studio data imported.");
            render();
          } catch (err) {
            toast(err.message || "Could not import that file.");
          }
        };
        reader.readAsText(file);
      }
    });

    $("main").addEventListener("click", function (event) {
      var t = event.target;
      if (t.id === "new-exhibit") exhibitForm(null);
      if (t.dataset.edit) exhibitForm(exhibitById(t.dataset.edit));
      if (t.dataset.delete) {
        var doomed = exhibitById(t.dataset.delete);
        confirmDialog("Delete exhibit", "Delete “" + doomed.title + "”? This cannot be undone in this browser.", function () {
          state.exhibits = state.exhibits.filter(function (item) { return item.id !== doomed.id; });
          state.tours.forEach(function (tour) {
            tour.stopIds = tour.stopIds.filter(function (id) { return id !== doomed.id; });
          });
          store.addActivity(state, "Deleted exhibit “" + doomed.title + "”.");
          persist();
          render();
          toast("Exhibit deleted.");
        });
      }
      if (t.id === "generate-script") {
        var exhibit = exhibitById($("script-exhibit").value);
        $("script-text").value = scripts.generate(exhibit, $("script-audience").value);
        $("script-time").textContent = scripts.listeningLabel($("script-text").value);
        toast("Draft generated from curator notes with local templates.");
      }
      if (t.id === "save-script") {
        var current = exhibitById($("script-exhibit").value);
        current.scripts = current.scripts || {};
        current.scripts[ui.scriptAudience] = { text: $("script-text").value.trim(), audience: ui.scriptAudience };
        current.updatedAt = new Date().toISOString();
        store.addActivity(state, "Saved a " + ui.scriptAudience + " script for “" + current.title + "”.");
        persist();
        toast("Script saved.");
      }
      if (t.id === "new-tour") tourForm(null);
      if (t.dataset.editTour) tourForm(tourById(t.dataset.editTour));
      if (t.dataset.addStop) addStopDialog(t.dataset.addStop);
      if (t.dataset.deleteTour) {
        var tour = tourById(t.dataset.deleteTour);
        confirmDialog("Delete tour", "Delete “" + tour.title + "”?", function () {
          state.tours = state.tours.filter(function (item) { return item.id !== tour.id; });
          store.addActivity(state, "Deleted tour “" + tour.title + "”.");
          persist();
          render();
          toast("Tour deleted.");
        });
      }
      if (t.dataset.up || t.dataset.down || t.dataset.removeStop) {
        var moveTour = tourById(t.dataset.up || t.dataset.down || t.dataset.removeStop);
        var index = Number(t.dataset.index);
        if (t.dataset.removeStop) moveTour.stopIds.splice(index, 1);
        if (t.dataset.up && index > 0) {
          var tmp = moveTour.stopIds[index - 1];
          moveTour.stopIds[index - 1] = moveTour.stopIds[index];
          moveTour.stopIds[index] = tmp;
        }
        if (t.dataset.down && index < moveTour.stopIds.length - 1) {
          tmp = moveTour.stopIds[index + 1];
          moveTour.stopIds[index + 1] = moveTour.stopIds[index];
          moveTour.stopIds[index] = tmp;
        }
        persist();
        renderTours();
      }
      if (t.id === "enter-visitor") {
        ui.visitorMode = true;
        renderPreview(parseRoute());
      }
      if (t.id === "exit-visitor") {
        ui.visitorMode = false;
        speech.stop();
        renderPreview(parseRoute());
      }
      if (t.id === "speech-play") {
        var playTour = currentPreviewTour();
        var playExhibit = previewStopExhibit(playTour);
        var playText = scriptText(playExhibit, ui.previewAudience || playTour.audience);
        if (!speech.play(playText, state.settings.speechRate)) {
          toast("Speech is unavailable. Read the transcript instead.");
        }
      }
      if (t.id === "speech-pause") speech.pause();
      if (t.id === "speech-resume") speech.resume();
      if (t.id === "speech-stop") speech.stop();
      if (t.id === "prev-stop") {
        speech.stop();
        ui.previewStop -= 1;
        ui.qaAnswer = "";
        renderPreview(parseRoute());
      }
      if (t.id === "next-stop") {
        speech.stop();
        ui.previewStop += 1;
        ui.qaAnswer = "";
        renderPreview(parseRoute());
      }
      if (t.id === "qa-ask") {
        var askTour = currentPreviewTour();
        var askExhibit = previewStopExhibit(askTour);
        var result = qa.answer($("qa-input").value, state.exhibits, askExhibit);
        ui.qaAnswer = result.text;
        $("qa-answer").textContent = result.text;
      }
      if (t.id === "print-placards") window.print();
      if (t.id === "export-json") {
        var blob = new Blob([store.exportJson(state)], { type: "application/json" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "exhibitvoice-studio.json";
        a.click();
        URL.revokeObjectURL(a.href);
        toast("Export downloaded.");
      }
      if (t.id === "reset-sample") {
        confirmDialog("Reset to sample data", "Replace the studio in this browser with the labeled Millbrook sample data?", function () {
          state = store.sampleState();
          persist();
          toast("Sample data restored.");
          render();
        });
      }
    });

    $("main").addEventListener("submit", function (event) {
      if (event.target.id === "preview-feedback") {
        event.preventDefault();
        var comment = $("fb-comment").value.trim();
        if (!comment) {
          toast("Write a short comment before submitting.");
          return;
        }
        state.feedback.unshift({
          id: store.uid("fb"),
          tourId: ui.previewTourId,
          rating: Number(($("fb-rating") && $("fb-rating").value) || 5),
          comment: comment,
          source: "preview",
          createdAt: new Date().toISOString()
        });
        persist();
        toast("Feedback saved in this browser.");
        $("fb-comment").value = "";
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeModal();
    });
  }

  if (!location.hash) location.hash = "#/overview";
  bind();
  render();
})();
