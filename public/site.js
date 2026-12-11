(function () {
  var menu = document.getElementById("site-menu");
  var openBtn = document.querySelector("[data-menu-open]");
  var closeBtn = document.querySelector("[data-menu-close]");

  function openMenu() {
    if (!menu || !menu.showModal) return;
    menu.showModal();
    document.documentElement.style.overflow = "hidden";
    if (openBtn) openBtn.setAttribute("aria-expanded", "true");
  }

  function closeMenu() {
    if (!menu) return;
    if (menu.open && menu.close) menu.close();
    document.documentElement.style.overflow = "";
    if (openBtn) openBtn.setAttribute("aria-expanded", "false");
  }

  if (openBtn) openBtn.addEventListener("click", openMenu);
  if (closeBtn) closeBtn.addEventListener("click", closeMenu);
  if (menu) {
    menu.addEventListener("close", function () {
      document.documentElement.style.overflow = "";
      if (openBtn) openBtn.setAttribute("aria-expanded", "false");
    });
    menu.addEventListener("click", function (event) {
      if (event.target === menu) closeMenu();
    });
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeMenu();
  });

  var rotators = document.querySelectorAll("[data-rotate]");
  rotators.forEach(function (box) {
    var lines = Array.prototype.slice.call(box.querySelectorAll("p"));
    if (!lines.length) return;
    var index = 0;
    lines.forEach(function (line, i) {
      line.classList.toggle("is-on", i === index);
    });
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || lines.length < 2) return;
    window.setInterval(function () {
      lines[index].classList.remove("is-on");
      index = (index + 1) % lines.length;
      lines[index].classList.add("is-on");
    }, 4200);
  });

  var consent = document.getElementById("consent");
  if (!consent) return;
  var stored = null;
  try { stored = window.localStorage.getItem("kw-analytics"); } catch (e) {}
  if (stored) {
    consent.hidden = true;
    return;
  }
  consent.hidden = false;
  consent.addEventListener("click", function (event) {
    var choice = event.target && event.target.getAttribute("data-consent");
    if (!choice) return;
    try { window.localStorage.setItem("kw-analytics", choice); } catch (e) {}
    consent.hidden = true;
  });
})();

/* Home hero video. Two stacked clips over a poster still, loaded after the page.
   Clips: Pexels, free for commercial use, no credit needed.
   1. "Aerial View of Gold Coast Skyline at Sunset", Daniel Reynaga, pexels.com/video/31004525
   2. "Aerial View of Gold Coast Skyline and Beach", Benji Scott, pexels.com/video/40143395 */
(function () {
  var els = document.querySelectorAll("[data-hero-video]");
  if (els.length < 2) return;
  var vids = [els[0], els[1]];
  var names = ["hero-goldcoast-sunset", "hero-goldcoast-beach"];
  var FADE_LEAD = 1.0;
  var reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var phoneQuery = window.matchMedia("(max-width: 560px)");
  var active = 0;
  var running = false;
  var failed = false;
  var timer = 0;
  var retryEvents = ["pointerdown", "touchstart", "keydown", "scroll", "visibilitychange"];
  var retryArmed = false;
  var started = false;

  function tryPlay(video) {
    var p = video.play();
    if (p && p.catch) p.catch(armRetry);
  }

  function armRetry() {
    if (retryArmed || !running) return;
    retryArmed = true;
    function retry() {
      retryEvents.forEach(function (name) { window.removeEventListener(name, retry, true); });
      document.removeEventListener("visibilitychange", retry, true);
      retryArmed = false;
      if (running && vids[active].paused) tryPlay(vids[active]);
    }
    retryEvents.forEach(function (name) { window.addEventListener(name, retry, true); });
    document.addEventListener("visibilitychange", retry, true);
  }

  function setSources() {
    var suffix = phoneQuery.matches ? "-portrait.mp4" : ".mp4";
    vids.forEach(function (video, i) {
      video.muted = true;
      video.preload = i === 0 ? "auto" : "metadata";
      video.src = "/media/" + names[i] + suffix;
      video.load();
    });
  }

  function showOnly(index) {
    vids.forEach(function (video, i) { video.classList.toggle("is-on", i === index); });
  }

  function crossfade() {
    var next = 1 - active;
    var from = vids[active];
    var to = vids[next];
    if (to.classList.contains("is-on") || to.dataset.fading) return;
    to.dataset.fading = "1";
    try { to.currentTime = 0; } catch (e) {}
    var go = function () {
      delete to.dataset.fading;
      if (!running) return;
      to.classList.add("is-on");
      from.classList.remove("is-on");
      active = next;
      window.setTimeout(function () {
        if (vids[1 - active] === from && !from.classList.contains("is-on")) {
          from.pause();
          try { from.currentTime = 0; } catch (e) {}
        }
      }, 1000);
    };
    to.addEventListener("playing", function once() {
      to.removeEventListener("playing", once);
      go();
    });
    tryPlay(to);
  }

  function tick() {
    if (!running) return;
    var cur = vids[active];
    if (cur.duration && cur.currentTime >= cur.duration - FADE_LEAD) crossfade();
  }

  function onEnded(event) {
    if (running && event.target === vids[active]) crossfade();
  }

  function stop() {
    running = false;
    window.clearInterval(timer);
    timer = 0;
    vids.forEach(function (video) {
      video.pause();
      video.classList.remove("is-on");
      delete video.dataset.fading;
      video.removeAttribute("src");
      video.load();
    });
  }

  function fail() {
    failed = true;
    stop();
  }

  function start() {
    if (running || failed || reduceQuery.matches) return;
    running = true;
    active = 0;
    setSources();
    vids.forEach(function (video) {
      video.addEventListener("error", fail);
      video.addEventListener("ended", onEnded);
    });
    var first = vids[0];
    first.addEventListener("playing", function once() {
      first.removeEventListener("playing", once);
      if (running) showOnly(0);
    });
    tryPlay(first);
    timer = window.setInterval(tick, 100);
  }

  function begin() {
    if (started) return;
    started = true;
    start();
  }

  function onMotionChange() {
    if (reduceQuery.matches) stop();
    else if (started) start();
  }
  if (reduceQuery.addEventListener) reduceQuery.addEventListener("change", onMotionChange);
  else if (reduceQuery.addListener) reduceQuery.addListener(onMotionChange);

  if (reduceQuery.matches) { started = true; return; }
  if (document.readyState === "complete") begin();
  else {
    window.addEventListener("load", begin);
    window.setTimeout(begin, 3000);
  }
})();
