// Rimay Challenge site behaviour. No framework, no build step.
document.addEventListener("DOMContentLoaded", function () {
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };

  // ---------------------------------------------------------------- Menu button (phones)
  // Without JS the menu stays expanded; with JS a real button toggles it.
  var nav = document.querySelector(".site-nav"), menuBtn = nav && nav.querySelector(".menu-icon");
  if (menuBtn) {
    nav.classList.add("js-nav");
    menuBtn.hidden = false;
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) {
        nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); menuBtn.focus();
      }
    });
  }

  // ---------------------------------------------------------------- Timelines
  // A milestone ends at data-end, or at its <time datetime>. A date without a time ends at
  // 23:59:59 Anywhere on Earth (UTC-12), so nothing shows as past while it is still open anywhere.
  var now = Date.now();
  function parse(s) {
    if (!s) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) s += "T23:59:59-12:00";
    var t = new Date(s).getTime();
    return isNaN(t) ? null : t;
  }
  function endOf(li) {
    var t = li.querySelector("time[datetime]");
    return parse(li.getAttribute("data-end") || (t && t.getAttribute("datetime")));
  }
  function srText(li, text) {
    var label = li.querySelector(".label"), old = li.querySelector(".state");
    if (old) old.remove();
    if (!label || !text) return;
    var s = document.createElement("span");
    s.className = "sr-only state"; s.textContent = text;
    label.insertBefore(s, label.firstChild);
  }

  // A scope is the whole grouped timeline page, or a single list elsewhere (the home page strip).
  var scopes = [];
  each(document.querySelectorAll("[data-timeline-scope]"), function (el) { scopes.push(el); });
  each(document.querySelectorAll(".timeline"), function (ol) {
    if (!ol.closest("[data-timeline-scope]")) scopes.push(ol);
  });

  scopes.forEach(function (scope) {
    var items = [], next = null, nextDeadline = null;
    each(scope.querySelectorAll(".timeline > li"), function (li) {
      var end = endOf(li);
      li.classList.remove("done", "now");
      li.removeAttribute("aria-current");
      if (end === null) return;
      items.push(li);
      if (end < now) { li.classList.add("done"); srText(li, "Completed: "); return; }
      srText(li, "");
      if (!next || end < endOf(next)) next = li;
      if (li.getAttribute("data-kind") === "deadline" && (!nextDeadline || end < endOf(nextDeadline))) nextDeadline = li;
    });
    if (next) { next.classList.add("now"); next.setAttribute("aria-current", "step"); srText(next, "Next: "); }

    // "Next deadline" card
    var card = document.getElementById("next-deadline");
    if (card && nextDeadline && scope.contains(card) === false && scope.parentNode.contains(card)) {
      var end = endOf(nextDeadline), days = Math.ceil((end - now) / 864e5);
      var left = days <= 1 ? "closes within a day" : days + " days left";
      var t = nextDeadline.querySelector("time");
      var title = nextDeadline.getAttribute("data-title") || "";
      var cta = nextDeadline.getAttribute("data-cta");
      card.innerHTML =
        '<span class="next-kicker">Next deadline</span>' +
        '<span class="next-title"></span>' +
        '<span class="next-when"></span>' +
        (cta ? '<a class="btn primary" target="_blank" rel="noopener"></a>' : "");
      card.querySelector(".next-title").textContent = title;
      card.querySelector(".next-when").textContent = (t ? t.textContent + " " + new Date(end).getUTCFullYear() : "") + ", 23:59 AoE · " + left;
      if (cta) { var a = card.querySelector("a"); a.href = cta; a.textContent = nextDeadline.getAttribute("data-cta-label") || "Open"; }
      card.hidden = false;
    }
  });

  // ---------------------------------------------------------------- "On this page": highlight the section in view
  var toc = document.querySelector(".toc");
  if (toc && "IntersectionObserver" in window) {
    var links = {};
    each(toc.querySelectorAll('a[href^="#"]'), function (a) { links[a.getAttribute("href").slice(1)] = a; });
    var setCurrent = function (id) {
      Object.keys(links).forEach(function (k) {
        if (k === id) links[k].setAttribute("aria-current", "location"); else links[k].removeAttribute("aria-current");
      });
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) setCurrent(e.target.id); });
    }, { rootMargin: "-120px 0px -60% 0px" });
    Object.keys(links).forEach(function (id) { var h = document.getElementById(id); if (h) io.observe(h); });
  }

  // ---------------------------------------------------------------- Email addresses
  // Stored reversed in data attributes so simple scrapers do not find them; rebuilt here as mailto links.
  each(document.querySelectorAll(".email[data-u][data-d]"), function (el) {
    var rev = function (x) { return x.split("").reverse().join(""); };
    var addr = rev(el.getAttribute("data-u")) + "\u0040" + rev(el.getAttribute("data-d"));
    var a = document.createElement("a");
    a.href = "mailto:" + addr; a.textContent = addr;
    el.replaceWith(a);
  });

  // ---------------------------------------------------------------- Logo carousel
  // A hidden copy of the list makes the loop seamless; without JS the list stays a static row.
  var marquee = document.querySelector(".marquee");
  if (marquee) {
    var track = marquee.querySelector(".track"), clone = track.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    each(clone.querySelectorAll("a"), function (a) { a.tabIndex = -1; });
    marquee.appendChild(clone);
    marquee.classList.add("animated");
  }
});
