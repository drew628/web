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
    var index = lines.length - 1;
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
