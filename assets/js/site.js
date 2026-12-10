// Rimay Challenge site behaviour. No framework, no build step.
document.addEventListener("DOMContentLoaded", function () {
  // Timeline: mark milestones done (before today) or now (the next one), from each <time datetime>.
  var d = new Date();
  var today = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  Array.prototype.forEach.call(document.querySelectorAll(".timeline"), function (list) {
    var foundNow = false;
    Array.prototype.forEach.call(list.querySelectorAll("li"), function (li) {
      var t = li.querySelector("time[datetime]");
      if (!t) return;
      li.classList.remove("done", "now");
      if (t.getAttribute("datetime") < today) li.classList.add("done");
      else if (!foundNow) { li.classList.add("now"); foundNow = true; }
    });
  });

  // Logo carousel: a hidden copy of the list makes the loop seamless; without JS the list stays a static row.
  var marquee = document.querySelector(".marquee");
  if (marquee) {
    var track = marquee.querySelector(".track"), clone = track.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    Array.prototype.forEach.call(clone.querySelectorAll("a"), function (a) { a.tabIndex = -1; });
    marquee.appendChild(clone);
    marquee.classList.add("animated");
  }
});
