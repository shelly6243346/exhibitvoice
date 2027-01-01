(function () {
  var WAITLIST_KEY = "exhibitvoice.waitlist.v1";

  function $(id) {
    return document.getElementById(id);
  }

  function readWaitlist() {
    try {
      var raw = localStorage.getItem(WAITLIST_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function writeWaitlist(entries) {
    localStorage.setItem(WAITLIST_KEY, JSON.stringify(entries));
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  var toggle = $("nav-toggle");
  var nav = $("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (event) {
      if (event.target.tagName === "A") {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  var faq = $("faq-list");
  if (faq) {
    faq.addEventListener("click", function (event) {
      var button = event.target.closest("button");
      if (!button) return;
      var item = button.parentElement;
      var open = item.classList.toggle("open");
      button.setAttribute("aria-expanded", open ? "true" : "false");
      var icon = button.querySelector("span");
      if (icon) icon.textContent = open ? "–" : "+";
    });
  }

  var form = $("waitlist-form");
  var status = $("waitlist-status");
  if (form && status) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var emailInput = $("waitlist-email");
      var nameInput = $("waitlist-name");
      var email = (emailInput.value || "").trim().toLowerCase();
      var name = (nameInput.value || "").trim();

      status.className = "form-status";
      if (!email) {
        status.classList.add("error");
        status.textContent = "Enter an email address to join the waitlist.";
        emailInput.focus();
        return;
      }
      if (!isValidEmail(email)) {
        status.classList.add("error");
        status.textContent = "Enter a valid email address, such as curator@example.org.";
        emailInput.focus();
        return;
      }

      var entries = readWaitlist();
      var exists = entries.some(function (entry) {
        return entry.email === email;
      });
      if (exists) {
        status.classList.add("error");
        status.textContent = "This email is already on the waitlist in this browser.";
        return;
      }

      entries.push({
        email: email,
        name: name,
        savedAt: new Date().toISOString()
      });
      writeWaitlist(entries);
      form.reset();
      status.classList.add("ok");
      status.textContent = "Saved. This signup is stored only in this browser. ExhibitVoice did not send an email or contact anyone.";
    });
  }
})();
