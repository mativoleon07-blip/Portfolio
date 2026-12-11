(function () {
  "use strict";

  function initSkillsInteraction() {
    var table = document.getElementById("periodicTable");
    if (!table || table.dataset.interactionRepair === "ready") return;
    table.dataset.interactionRepair = "ready";

    var tiles = Array.prototype.slice.call(table.querySelectorAll(".element-tile"));
    var filters = Array.prototype.slice.call(document.querySelectorAll("[data-skill-filter]"));
    var fields = {
      number: document.getElementById("detailNumber"),
      logo: document.getElementById("detailLogo"),
      symbol: document.getElementById("detailSymbol"),
      name: document.getElementById("detailName"),
      category: document.getElementById("detailCategory"),
      description: document.getElementById("detailDescription"),
      status: document.getElementById("detailStatus")
    };

    function activate(tile) {
      if (!tile) return;
      tiles.forEach(function (item) {
        var selected = item === tile;
        item.classList.toggle("is-selected", selected);
        item.setAttribute("aria-pressed", String(selected));
      });

      ["number", "symbol", "name", "category", "description", "status"].forEach(function (key) {
        if (fields[key]) {
          var attr = key === "category" ? "kind" : key;
          fields[key].textContent = tile.dataset[attr] || "";
        }
      });

      if (fields.logo) {
        var primary = tile.dataset.logo || "";
        var fallback = tile.dataset.fallback || "";
        fields.logo.onerror = function () {
          if (fallback && fields.logo.src !== fallback) {
            fields.logo.src = fallback;
          } else {
            fields.logo.classList.add("logo-fallback");
          }
        };
        fields.logo.onload = function () {
          fields.logo.classList.remove("logo-fallback");
        };
        if (primary) fields.logo.src = primary;
      }
    }

    function applyFilter(category, button) {
      filters.forEach(function (item) {
        var active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      var firstVisible = null;
      tiles.forEach(function (tile) {
        var visible = category === "all" || tile.dataset.category === category;
        tile.hidden = !visible;
        if (visible && !firstVisible) firstVisible = tile;
      });
      if (firstVisible) activate(firstVisible);
    }

    // Delegated events keep the whole grid responsive even if tiles are re-rendered.
    table.addEventListener("pointerover", function (event) {
      var tile = event.target.closest(".element-tile");
      if (tile && table.contains(tile)) activate(tile);
    });
    table.addEventListener("focusin", function (event) {
      var tile = event.target.closest(".element-tile");
      if (tile && table.contains(tile)) activate(tile);
    });
    table.addEventListener("click", function (event) {
      var tile = event.target.closest(".element-tile");
      if (tile && table.contains(tile)) activate(tile);
    });

    filters.forEach(function (button) {
      button.addEventListener("click", function () {
        applyFilter(button.dataset.skillFilter || "all", button);
      });
    });

    var selected = tiles.find(function (tile) {
      return tile.getAttribute("aria-pressed") === "true";
    }) || tiles.find(function (tile) { return !tile.hidden; });
    if (selected) activate(selected);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSkillsInteraction, { once: true });
  } else {
    initSkillsInteraction();
  }
})();
