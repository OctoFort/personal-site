// Progressive enhancement only: every page works without this file.
// 1) collapsible menu on small screens, 2) "show my name" check against the server.
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  var STORE_KEY = "revealed-identity";
  var API = "/api/reveal.php";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- menu ----------
  var toggle = document.querySelector(".menu-toggle");
  var menu = document.getElementById("site-menu");
  if (toggle && menu) {
    var small = window.matchMedia("(max-width: 60rem)");
    var setOpen = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? toggle.dataset.labelClose : toggle.dataset.labelOpen;
      menu.dataset.collapsed = String(!open);
    };
    setOpen(!small.matches);
    small.addEventListener("change", function (e) { setOpen(!e.matches); });
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
  }

  // ---------- identity ----------
  var announce = document.querySelector("[data-announce]");
  var dialog = document.querySelector("dialog[data-unlock]");

  function storedIdentity() {
    try { return JSON.parse(sessionStorage.getItem(STORE_KEY) || "null"); } catch (e) { return null; }
  }
  function storeIdentity(v) {
    try { v ? sessionStorage.setItem(STORE_KEY, JSON.stringify(v)) : sessionStorage.removeItem(STORE_KEY); } catch (e) { /* private mode */ }
  }

  var maskedHTML = new Map();
  document.querySelectorAll("[data-name]").forEach(function (el) {
    maskedHTML.set(el, el.innerHTML);
  });

  function scramble(el, finalText) {
    var glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ*#";
    var start = performance.now();
    var duration = 700;
    function frame(now) {
      var p = Math.min(1, (now - start) / duration);
      var fixed = Math.floor(finalText.length * p);
      var s = finalText.slice(0, fixed);
      for (var i = fixed; i < finalText.length; i++) {
        s += finalText[i] === " " ? " " : glyphs[(Math.random() * glyphs.length) | 0];
      }
      el.textContent = s;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function showIdentity(identity, animate) {
    document.querySelectorAll("[data-name]").forEach(function (el) {
      el.classList.add("is-revealed");
      el.textContent = identity.name;
      if (animate && !reduceMotion && el.classList.contains("who-hero")) scramble(el, identity.name);
    });
    document.querySelectorAll("[data-student-id]").forEach(function (el) {
      var v = el.querySelector("[data-student-id-value]");
      if (v) v.textContent = identity.studentId;
      el.hidden = !identity.studentId;
    });
    document.querySelectorAll("[data-email]").forEach(function (el) {
      var a = el.querySelector("[data-email-link]");
      if (a && identity.email) { a.textContent = identity.email; a.href = "mailto:" + identity.email; }
      el.hidden = !identity.email;
    });
    document.querySelectorAll("[data-unlock-open]").forEach(function (b) { b.hidden = true; });
    document.querySelectorAll("[data-unlock-hide]").forEach(function (b) { b.hidden = false; });
  }

  function hideIdentity() {
    maskedHTML.forEach(function (html, el) {
      el.classList.remove("is-revealed");
      el.innerHTML = html;
    });
    document.querySelectorAll("[data-student-id], [data-email]").forEach(function (el) { el.hidden = true; });
    document.querySelectorAll("[data-unlock-open]").forEach(function (b) { b.hidden = false; });
    document.querySelectorAll("[data-unlock-hide]").forEach(function (b) { b.hidden = true; });
    storeIdentity(null);
  }

  var saved = storedIdentity();
  if (saved && saved.name) showIdentity(saved, false);

  document.querySelectorAll("[data-unlock-hide]").forEach(function (b) {
    b.addEventListener("click", function () {
      hideIdentity();
      var open = document.querySelector(".hero [data-unlock-open]") || document.querySelector("[data-unlock-open]");
      if (open) open.focus();
    });
  });

  if (!dialog || typeof dialog.showModal !== "function") {
    // Very old browsers: hide the feature rather than show a broken button.
    document.querySelectorAll("[data-unlock-open]").forEach(function (b) { b.hidden = true; });
    return;
  }

  var form = dialog.querySelector("form");
  var input = dialog.querySelector("input");
  var error = dialog.querySelector(".error");
  var submit = dialog.querySelector('button[type="submit"]');
  var submitLabel = submit.textContent;
  var opener = null;
  var msg = function (k) { return dialog.dataset["msg" + k.charAt(0).toUpperCase() + k.slice(1)]; };

  function setError(text) {
    error.textContent = text || "";
    input.setAttribute("aria-invalid", text ? "true" : "false");
  }

  document.querySelectorAll("[data-unlock-open]").forEach(function (b) {
    b.addEventListener("click", function () {
      opener = b;
      setError("");
      input.value = "";
      dialog.showModal();
      input.focus();
    });
  });
  dialog.querySelector("[data-unlock-cancel]").addEventListener("click", function () { dialog.close(); });
  dialog.addEventListener("close", function () { if (opener && !opener.hidden) opener.focus(); });
  input.addEventListener("input", function () { if (error.textContent) setError(""); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var value = input.value.trim();
    if (!value) { setError(msg("empty")); input.focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || value.length > 254) { setError(msg("format")); input.focus(); return; }

    submit.disabled = true;
    submit.textContent = msg("checking");
    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 10000);

    fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({ key: value }),
      credentials: "same-origin",
      signal: ctrl ? ctrl.signal : undefined
    })
      .then(function (res) {
        return res.json().catch(function () { return { ok: false, error: "server" }; }).then(function (data) {
          return { status: res.status, data: data };
        });
      })
      .then(function (r) {
        if (r.data && r.data.ok && r.data.name) {
          var identity = { name: String(r.data.name), studentId: String(r.data.studentId || ""), email: String(r.data.email || "") };
          storeIdentity(identity);
          dialog.close();
          showIdentity(identity, true);
          if (announce) announce.textContent = msg("done") + ": " + identity.name;
          var hide = document.querySelector(".hero [data-unlock-hide]") || document.querySelector("[data-unlock-hide]");
          if (hide) hide.focus();
          return;
        }
        var code = (r.data && r.data.error) || "server";
        setError(msg(code === "wrong" ? "wrong" : code === "rate_limited" ? "rate" : code === "invalid" ? "format" : "server"));
        input.focus();
        input.select();
      })
      .catch(function () { setError(msg("server")); })
      .then(function () {
        clearTimeout(timer);
        submit.disabled = false;
        submit.textContent = submitLabel;
      });
  });
})();
