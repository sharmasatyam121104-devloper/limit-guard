/* ==========================================================================
   LimitGuard Docs - shared interactions
   Everything is defensive: each block only runs if its elements exist,
   so the same file powers overview, architecture and interview pages.
   ========================================================================== */
(function () {
  "use strict";

  /* -------------------------- Mobile navigation -------------------------- */
  function initMobileNav() {
    var toggle = document.querySelector(".menu-toggle");
    var nav = document.querySelector(".top-nav");
    if (!toggle || !nav) return;
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") nav.classList.remove("open");
    });
  }

  /* ----------------------------- Copy buttons ---------------------------- */
  function initCopyButtons() {
    document.querySelectorAll(".copy-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var codeEl = btn.closest(".code").querySelector("code");
        if (!codeEl) return;
        var text = codeEl.innerText;
        var done = function () {
          var original = btn.textContent;
          btn.textContent = "Copied!";
          btn.classList.add("copied");
          setTimeout(function () {
            btn.textContent = original;
            btn.classList.remove("copied");
          }, 1400);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(done);
        } else {
          var ta = document.createElement("textarea");
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          try {
            document.execCommand("copy");
          } catch (e) {}
          document.body.removeChild(ta);
          done();
        }
      });
    });
  }

  /* ----------------------------- TOC scrollspy --------------------------- */
  function initScrollspy() {
    var links = Array.prototype.slice.call(
      document.querySelectorAll('.toc a[href^="#"]')
    );
    if (!links.length) return;

    var sections = links
      .map(function (a) {
        var id = a.getAttribute("href").slice(1);
        return document.getElementById(id);
      })
      .filter(Boolean);
    if (!sections.length) return;

    var setActive = function (id) {
      links.forEach(function (a) {
        a.classList.toggle("active", a.getAttribute("href") === "#" + id);
      });
    };

    if ("IntersectionObserver" in window) {
      var visible = new Map();
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              visible.set(entry.target.id, entry.boundingClientRect.top);
            } else {
              visible.delete(entry.target.id);
            }
          });
          if (visible.size) {
            var topId = null;
            var topVal = Infinity;
            visible.forEach(function (v, id) {
              if (v < topVal) {
                topVal = v;
                topId = id;
              }
            });
            if (topId) setActive(topId);
          }
        },
        { rootMargin: "-84px 0px -55% 0px", threshold: [0, 1] }
      );
      sections.forEach(function (s) {
        observer.observe(s);
      });
    }

    links.forEach(function (a) {
      a.addEventListener("click", function () {
        var id = a.getAttribute("href").slice(1);
        setActive(id);
      });
    });
  }

  /* --------------------------------- Tabs -------------------------------- */
  function initTabs() {
    document.querySelectorAll(".tabs").forEach(function (tabs) {
      var buttons = tabs.querySelectorAll(".tab-btn");
      var panels = tabs.querySelectorAll(".tab-panel");
      buttons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var target = btn.getAttribute("data-tab");
          buttons.forEach(function (b) {
            b.classList.toggle("active", b === btn);
          });
          panels.forEach(function (p) {
            p.classList.toggle(
              "active",
              p.getAttribute("data-panel") === target
            );
          });
        });
      });
    });
  }

  /* --------------------------- Request lifecycle ------------------------- */
  function initSteps() {
    var steps = document.querySelectorAll(".step[data-detail]");
    var detail = document.getElementById("step-detail");
    var summary = document.getElementById("step-summary");
    if (!steps.length || !detail) return;

    var activate = function (step) {
      steps.forEach(function (s) {
        s.classList.toggle("active", s === step);
      });
      detail.innerHTML = step.getAttribute("data-detail");
      if (summary) summary.textContent = step.getAttribute("data-title") || "";
    };

    steps.forEach(function (step) {
      step.addEventListener("click", function () {
        activate(step);
      });
    });
    activate(steps[0]);
  }

  /* ------------------------- Rate limiter simulator ---------------------- */
  function initSimulator() {
    var root = document.getElementById("rate-sim");
    if (!root) return;

    var MAX = 5;
    var WINDOW_MS = 60 * 1000;

    var sendBtn = document.getElementById("sim-send");
    var resetBtn = document.getElementById("sim-reset");
    var consoleEl = document.getElementById("sim-console");
    var usedEl = document.getElementById("sim-used");
    var remainingEl = document.getElementById("sim-remaining");
    var resetEl = document.getElementById("sim-reset-in");
    var statusEl = document.getElementById("sim-status");
    var slotsEl = document.getElementById("sim-slots");

    var stamps = []; // timestamps (ms) of allowed requests inside the window
    var lastBlocked = false;
    var ticker = null;

    // Build the 5 meter slots.
    for (var i = 0; i < MAX; i++) {
      var slot = document.createElement("span");
      slot.className = "slot";
      slotsEl.appendChild(slot);
    }
    var slotEls = slotsEl.querySelectorAll(".slot");

    function prune() {
      var cutoff = Date.now() - WINDOW_MS;
      stamps = stamps.filter(function (t) {
        return t > cutoff;
      });
    }

    function resetInSeconds() {
      if (!stamps.length) return 0;
      var oldest = Math.min.apply(null, stamps);
      var remaining = oldest + WINDOW_MS - Date.now();
      return Math.max(0, Math.ceil(remaining / 1000));
    }

    function render() {
      prune();
      var used = stamps.length;
      usedEl.textContent = used + " / " + MAX;
      remainingEl.textContent = String(MAX - used);
      resetEl.textContent = resetInSeconds() + "s";
      statusEl.textContent = lastBlocked ? "Blocked" : used ? "Active" : "Idle";
      statusEl.className = "meter-value";
      statusEl.style.color = lastBlocked ? "#dc2626" : "#4f46e5";

      slotEls.forEach(function (s, idx) {
        s.classList.toggle("filled", idx < used);
        s.classList.toggle("blocked", lastBlocked && idx < used);
      });

      if (!stamps.length) {
        if (ticker) {
          clearInterval(ticker);
          ticker = null;
        }
      } else if (!ticker) {
        ticker = setInterval(render, 1000);
      }
    }

    function log(kind, code, message) {
      var line = document.createElement("div");
      line.className = "sim-line " + kind;
      var t = document.createElement("span");
      t.className = "t";
      t.textContent = new Date().toLocaleTimeString();
      var c = document.createElement("span");
      c.className = "code";
      c.textContent = code;
      var m = document.createElement("span");
      m.textContent = message;
      line.appendChild(t);
      line.appendChild(c);
      line.appendChild(m);
      consoleEl.appendChild(line);
      consoleEl.scrollTop = consoleEl.scrollHeight;
    }

    function send() {
      prune();
      var now = Date.now();
      if (stamps.length >= MAX) {
        lastBlocked = true;
        var reset = resetInSeconds();
        log(
          "blocked",
          "429",
          "Too many requests — retry after " + reset + "s"
        );
      } else {
        stamps.push(now);
        lastBlocked = false;
        log("ok", "200", "Allowed — request recorded in rate:user");
      }
      render();
    }

    sendBtn.addEventListener("click", send);
    resetBtn.addEventListener("click", function () {
      stamps = [];
      lastBlocked = false;
      consoleEl.innerHTML = "";
      log("ok", "200", "Window cleared — counter reset");
      render();
    });

    // Seed an initial state so the panel is not empty on load.
    lastBlocked = false;
    render();
    log("ok", "200", "Simulator ready — 5 requests / 60 seconds");
  }

  /* ------------------------------ Interview Q&A -------------------------- */
  function initInterview() {
    var root = document.getElementById("qa-root");
    if (!root) return;

    var STORAGE_KEY = "lg-docs-reviewed";
    var items = Array.prototype.slice.call(root.querySelectorAll("details.qa"));
    var searchInput = document.getElementById("qa-search");
    var filterBtns = Array.prototype.slice.call(
      document.querySelectorAll(".filter-btn")
    );
    var expandBtn = document.getElementById("qa-expand-all");
    var collapseBtn = document.getElementById("qa-collapse-all");
    var emptyState = document.getElementById("qa-empty");
    var progressFill = document.getElementById("progress-fill");
    var progressText = document.getElementById("progress-text");
    var groups = Array.prototype.slice.call(root.querySelectorAll(".qa-group"));

    var reviewed = {};
    try {
      reviewed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {};
    } catch (e) {
      reviewed = {};
    }
    var activeCat = "all";

    function save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(reviewed));
      } catch (e) {}
    }

    function paintReview(btn, id) {
      var done = !!reviewed[id];
      btn.classList.toggle("done", done);
      btn.innerHTML = done ? "&#10003; Reviewed" : "Mark reviewed";
    }

    function matches(item) {
      var cat = item.getAttribute("data-cat");
      if (activeCat !== "all" && cat !== activeCat) return false;
      var q = (searchInput && searchInput.value || "").trim().toLowerCase();
      if (!q) return true;
      return item.textContent.toLowerCase().indexOf(q) !== -1;
    }

    function apply() {
      var shown = 0;
      items.forEach(function (item) {
        var ok = matches(item);
        item.classList.toggle("hidden", !ok);
        if (ok) shown++;
      });
      // hide empty groups
      groups.forEach(function (g) {
        var any = g.querySelector("details.qa:not(.hidden)");
        g.style.display = any ? "" : "none";
      });
      if (emptyState) emptyState.classList.toggle("show", shown === 0);

      // progress is based on reviewed / total questions (not filtered)
      var total = items.length;
      var doneCount = 0;
      items.forEach(function (item) {
        if (reviewed[item.getAttribute("data-qid")]) doneCount++;
      });
      var pct = total ? Math.round((doneCount / total) * 100) : 0;
      if (progressFill) progressFill.style.width = pct + "%";
      if (progressText)
        progressText.textContent = doneCount + " / " + total + " reviewed (" + pct + "%)";
    }

    items.forEach(function (item) {
      var id = item.getAttribute("data-qid");
      var btn = item.querySelector(".review-btn");
      if (btn) {
        paintReview(btn, id);
        btn.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          reviewed[id] = !reviewed[id];
          if (!reviewed[id]) delete reviewed[id];
          paintReview(btn, id);
          save();
          apply();
        });
      }
    });

    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeCat = btn.getAttribute("data-filter") || "all";
        filterBtns.forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
        apply();
      });
    });

    if (searchInput) searchInput.addEventListener("input", apply);

    if (expandBtn)
      expandBtn.addEventListener("click", function () {
        items.forEach(function (item) {
          if (!item.classList.contains("hidden")) item.open = true;
        });
      });

    if (collapseBtn)
      collapseBtn.addEventListener("click", function () {
        items.forEach(function (item) {
          item.open = false;
        });
      });

    apply();
  }

  /* ------------------------------ Footer year ---------------------------- */
  function initYear() {
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  /* --------------------------------- Boot -------------------------------- */
  function boot() {
    initMobileNav();
    initCopyButtons();
    initScrollspy();
    initTabs();
    initSteps();
    initSimulator();
    initInterview();
    initYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
