(function () {
  "use strict";

  var root = document.documentElement;

  /* Theme */

  document.getElementById("theme-toggle").addEventListener("click", function () {
    var next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    localStorage.setItem("theme", next);
  });

  /* News preview on About */

  var fullNews = document.getElementById("news-list");
  document.querySelectorAll(".news[data-preview]").forEach(function (list) {
    var n = parseInt(list.dataset.preview, 10);
    Array.prototype.slice.call(fullNews.children, 0, n).forEach(function (item) {
      list.appendChild(item.cloneNode(true));
    });
  });

  /* Tabs */

  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  var panels = tabs.map(function (t) { return document.getElementById(t.dataset.tab); });

  function showTab(name, opts) {
    opts = opts || {};
    var found = false;
    tabs.forEach(function (tab, i) {
      var on = tab.dataset.tab === name;
      found = found || on;
      tab.setAttribute("aria-selected", on ? "true" : "false");
      tab.tabIndex = on ? 0 : -1;
      panels[i].hidden = !on;
    });
    if (!found) return showTab("about", opts);
    if (opts.push !== false) {
      history.replaceState(null, "", name === "about" ? location.pathname + location.search : "#" + name);
    }
    if (opts.focus) {
      document.getElementById("tab-" + name).focus();
    }
    if (name === "about") gallery.sync(false);
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { showTab(tab.dataset.tab); });
    tab.addEventListener("keydown", function (e) {
      var step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      var next = tabs[(i + step + tabs.length) % tabs.length];
      showTab(next.dataset.tab, { focus: true });
    });
  });

  document.addEventListener("click", function (e) {
    var link = e.target.closest("[data-goto]");
    if (!link) return;
    e.preventDefault();
    showTab(link.dataset.goto);
    var hash = link.getAttribute("href");
    var target = hash && hash.charAt(0) === "#" ? document.querySelector(hash) : null;
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      document.querySelector(".tabs").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  /* Gallery */

  var gallery = (function () {
    var track = document.getElementById("gallery-track");
    var slides = Array.prototype.slice.call(track.querySelectorAll(".slide"));
    var prev = document.getElementById("gallery-prev");
    var next = document.getElementById("gallery-next");
    var dotsBox = document.getElementById("gallery-dots");
    var index = 0;

    var dots = slides.map(function (_, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Photo " + (i + 1) + " of " + slides.length);
      b.addEventListener("click", function () { go(i, true); });
      dotsBox.appendChild(b);
      return b;
    });

    function render() {
      dots.forEach(function (d, i) {
        if (i === index) d.setAttribute("aria-current", "true");
        else d.removeAttribute("aria-current");
      });
      prev.disabled = index === 0;
      next.disabled = index === slides.length - 1;
    }

    function go(i, smooth) {
      index = Math.max(0, Math.min(slides.length - 1, i));
      var left = index * track.clientWidth;
      if (smooth) {
        track.scrollTo({ left: left, behavior: "smooth" });
      } else {
        var saved = track.style.scrollBehavior;
        track.style.scrollBehavior = "auto";
        track.scrollLeft = left;
        track.style.scrollBehavior = saved;
      }
      render();
    }

    var ticking = false;
    track.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var w = track.clientWidth;
        if (!w) return;
        var i = Math.round(track.scrollLeft / w);
        if (i !== index) {
          index = i;
          render();
        }
      });
    });

    prev.addEventListener("click", function () { go(index - 1, true); });
    next.addEventListener("click", function () { go(index + 1, true); });
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1, true); }
      if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1, true); }
    });
    window.addEventListener("resize", function () { go(index, false); });

    go(0, false);
    return { sync: function (smooth) { go(index, smooth); } };
  })();

  /* Initial tab from the URL */

  function fromHash() {
    var hash = location.hash.slice(1);
    if (!hash) return showTab("about", { push: false });
    if (document.querySelector('[data-tab="' + hash + '"]')) return showTab(hash, { push: false });
    var el = document.getElementById(hash);
    var panel = el && el.closest('[role="tabpanel"]');
    showTab(panel ? panel.id : "about", { push: false });
    if (el) el.scrollIntoView({ block: "start" });
  }

  window.addEventListener("hashchange", fromHash);
  fromHash();
})();
