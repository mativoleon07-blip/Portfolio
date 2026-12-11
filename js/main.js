(function () {
  "use strict";

  var CONTACT_EMAIL = "contact@lemark.dev";
  var FORM_ENDPOINT = "";

  var header = document.getElementById("siteHeader");
  var navToggle = document.getElementById("navToggle");
  var navMenu = document.getElementById("navMenu");
  var progressBar = document.getElementById("scrollProgress");
  var toast = document.getElementById("toast");
  var contactForm = document.getElementById("contactForm");
  var formStatus = document.getElementById("formStatus");
  var formSubmit = document.getElementById("formSubmit");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setMenu(open) {
    if (!header || !navToggle) return;
    header.classList.toggle("menu-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
  }

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      setMenu(!header.classList.contains("menu-open"));
    });
  }

  if (navMenu) {
    navMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenu(false);
      });
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      setMenu(false);
    }
  });

  document.addEventListener("click", function (event) {
    if (!header || !header.classList.contains("menu-open")) return;
    if (!header.contains(event.target)) setMenu(false);
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 860) setMenu(false);
  });

  var scrollTicking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("is-scrolled", y > 8);

    if (progressBar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(y / max, 1) : 0;
      progressBar.style.width = (ratio * 100).toFixed(2) + "%";
    }

    updateActiveLink(y);
    scrollTicking = false;
  }

  function requestScrollUpdate() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(onScroll);
    }
  }

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });

  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-link"));
  var sectionPairs = navLinks
    .map(function (link) {
      var id = link.getAttribute("href");
      return id && id.charAt(0) === "#"
        ? { link: link, section: document.querySelector(id) }
        : null;
    })
    .filter(function (pair) {
      return pair && pair.section;
    });

  onScroll();

  function updateActiveLink(y) {
    if (!sectionPairs || !sectionPairs.length) return;
    var offset = 150;
    var active = sectionPairs[0];
    var nearBottom = y + window.innerHeight >= document.documentElement.scrollHeight - 4;

    if (nearBottom) {
      active = sectionPairs[sectionPairs.length - 1];
    } else {
      sectionPairs.forEach(function (pair) {
        if (pair.section.offsetTop - offset <= y) active = pair;
      });
    }

    navLinks.forEach(function (link) {
      var isActive = link === active.link;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  var revealItems = document.querySelectorAll(".reveal");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  }

  function syncAccordion(item, open) {
    var trigger = item.querySelector('[aria-expanded]');
    var panel = item.querySelector(".accordion-panel");

    item.classList.toggle("is-open", open);
    if (trigger) trigger.setAttribute("aria-expanded", String(open));
    if (panel) {
      panel.setAttribute("aria-hidden", String(!open));
      if ("inert" in panel) panel.inert = !open;
    }
  }

  document.querySelectorAll("[data-accordion]").forEach(function (list) {
    var items = Array.prototype.slice.call(list.querySelectorAll(":scope > .skill-item, :scope > .project-item"));
    var single = list.getAttribute("data-accordion") === "single";

    items.forEach(function (item) {
      var trigger = item.querySelector("button[aria-expanded]");
      syncAccordion(item, item.classList.contains("is-open"));

      if (!trigger) return;

      trigger.addEventListener("click", function () {
        var willOpen = !item.classList.contains("is-open");

        if (single && willOpen) {
          items.forEach(function (other) {
            if (other !== item) syncAccordion(other, false);
          });
        }

        syncAccordion(item, willOpen);
      });
    });
  });

  // Interactive periodic table: hover, focus, click and category filters.
  var elementTiles = Array.prototype.slice.call(document.querySelectorAll(".element-tile"));
  var detailFields = {
    number: document.getElementById("detailNumber"),
    logo: document.getElementById("detailLogo"),
    symbol: document.getElementById("detailSymbol"),
    name: document.getElementById("detailName"),
    category: document.getElementById("detailCategory"),
    description: document.getElementById("detailDescription"),
    status: document.getElementById("detailStatus")
  };

  // Preload all tile logos once so hovering between technologies feels immediate.
  var logoCache = Object.create(null);
  elementTiles.forEach(function (tile) {
    [tile.dataset.logo, tile.dataset.fallback].filter(Boolean).forEach(function (url) {
      if (logoCache[url]) return;
      var preload = new Image();
      preload.src = url;
      logoCache[url] = preload;
    });
  });

  var logoSwitchToken = 0;

  function selectElement(tile, makeActive) {
    if (!tile) return;
    if (detailFields.number) detailFields.number.textContent = tile.dataset.number || "";
    if (detailFields.logo) {
      var primaryLogo = tile.dataset.logo || "";
      var backupLogo = tile.dataset.fallback || "";
      var token = ++logoSwitchToken;
      var logo = detailFields.logo;
      var chosenUrl = primaryLogo;
      var primaryCached = logoCache[primaryLogo];
      if (primaryCached && !primaryCached.complete && backupLogo) {
        var backupCached = logoCache[backupLogo];
        if (backupCached && backupCached.complete && backupCached.naturalWidth) chosenUrl = backupLogo;
      } else if (primaryCached && primaryCached.complete && !primaryCached.naturalWidth && backupLogo) {
        chosenUrl = backupLogo;
      }

      logo.alt = (tile.dataset.alt || tile.dataset.name || "Technology") + " official logo";
      logo.classList.add("is-switching");
      logo.classList.remove("logo-fallback");

      function revealLogo() {
        if (token !== logoSwitchToken) return;
        logo.classList.remove("is-switching");
      }
      logo.onerror = function () {
        if (token !== logoSwitchToken) return;
        if (chosenUrl === primaryLogo && backupLogo) {
          chosenUrl = backupLogo;
          logo.src = backupLogo;
        } else {
          logo.classList.add("logo-fallback");
          revealLogo();
        }
      };
      logo.onload = revealLogo;

      if (logo.getAttribute("src") === chosenUrl) {
        revealLogo();
      } else {
        logo.src = chosenUrl;
        var cached = logoCache[chosenUrl];
        if (cached && cached.complete && cached.naturalWidth) {
          window.requestAnimationFrame(revealLogo);
        }
      }
    }
    if (detailFields.symbol) detailFields.symbol.textContent = tile.dataset.symbol || "";
    if (detailFields.name) detailFields.name.textContent = tile.dataset.name || "";
    if (detailFields.category) detailFields.category.textContent = tile.dataset.kind || "";
    if (detailFields.description) detailFields.description.textContent = tile.dataset.description || "";
    if (detailFields.status) detailFields.status.textContent = tile.dataset.status || "";

    if (makeActive) {
      elementTiles.forEach(function (item) {
        var active = item === tile;
        item.classList.toggle("is-selected", active);
        item.setAttribute("aria-pressed", String(active));
      });
    }
  }

  elementTiles.forEach(function (tile) {
    tile.addEventListener("mouseenter", function () { selectElement(tile, true); });
    tile.addEventListener("focus", function () { selectElement(tile, true); });
    tile.addEventListener("click", function () { selectElement(tile, true); });
    tile.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") selectElement(tile, true);
    });
  });

  document.querySelectorAll("[data-skill-filter]").forEach(function (filter) {
    filter.addEventListener("click", function () {
      var category = filter.getAttribute("data-skill-filter");
      document.querySelectorAll("[data-skill-filter]").forEach(function (button) {
        var active = button === filter;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });
      var firstVisible = null;
      elementTiles.forEach(function (tile) {
        var visible = category === "all" || tile.dataset.category === category;
        tile.hidden = !visible;
        if (visible && !firstVisible) firstVisible = tile;
      });
      if (firstVisible) selectElement(firstVisible, true);
    });
  });

  var initialElement = document.querySelector('.element-tile.is-selected');
  if (initialElement) selectElement(initialElement, true);

  var toastTimer;
  var toastTriggers = document.querySelectorAll("[data-toast]");

  function showToast(message) {
    if (!toast || !message) return;
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("is-visible");
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 3400);
  }

  toastTriggers.forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      showToast(trigger.getAttribute("data-toast"));
    });
  });

  if (contactForm) {
    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!formStatus) return;

      var honeypot = contactForm.querySelector('[name="website"]');
      if (honeypot && honeypot.value.trim()) {
        formStatus.className = "form-status is-success";
        formStatus.textContent = "Message sent.";
        contactForm.reset();
        return;
      }

      if (!contactForm.checkValidity()) {
        var firstInvalid = contactForm.querySelector(":invalid");
        formStatus.className = "form-status is-error";
        formStatus.textContent = "Please complete the required fields with a valid email.";
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var data = new FormData(contactForm);
      var name = String(data.get("name") || "").trim();
      var email = String(data.get("email") || "").trim();
      var subject = String(data.get("subject") || "").trim();
      var message = String(data.get("message") || "").trim();

      if (FORM_ENDPOINT) {
        formStatus.className = "form-status";
        formStatus.textContent = "Sending your message…";
        if (formSubmit) formSubmit.disabled = true;

        fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: { Accept: "application/json", "Content-Type": "application/json" },
          body: JSON.stringify({ name: name, email: email, subject: subject, message: message })
        })
          .then(function (response) {
            if (!response.ok) throw new Error("Request failed");
            formStatus.className = "form-status is-success";
            formStatus.textContent = "Message sent. Thanks for reaching out.";
            contactForm.reset();
            showToast("Message sent — thank you.");
          })
          .catch(function () {
            formStatus.className = "form-status is-error";
            formStatus.textContent = "Something went wrong. Please email me directly at " + CONTACT_EMAIL + ".";
          })
          .finally(function () {
            if (formSubmit) formSubmit.disabled = false;
          });
        return;
      }

      var body = "Name: " + name + "\nEmail: " + email + "\n\n" + message;
      var mailto =
        "mailto:" +
        CONTACT_EMAIL +
        "?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(body);

      formStatus.className = "form-status is-success";
      formStatus.textContent = "Opening your email app with the message ready to send…";
      showToast("Opening your email app…");
      window.location.href = mailto;
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      var href = link.getAttribute("href");
      if (!href || href === "#") return;
      var target = document.querySelector(href);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      if (history.pushState) history.pushState(null, "", href);
    });
  });
  // Interactive suspended profile card: accessible flip + pointer-driven pendulum physics.
  var profileCard = document.querySelector(".swing-id-card");
  if (profileCard) {
    var dragState = null;
    var suppressNextClick = false;
    var clickResetTimer = null;
    var settleTimer = null;
    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function flipProfileCard() {
      var flipped = profileCard.classList.toggle("is-flipped");
      profileCard.setAttribute("aria-pressed", String(flipped));
    }

    profileCard.addEventListener("click", function () {
      if (suppressNextClick) {
        suppressNextClick = false;
        return;
      }
      flipProfileCard();
    });

    profileCard.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        flipProfileCard();
      }
    });

    profileCard.addEventListener("pointerdown", function (event) {
      if (event.button !== undefined && event.button !== 0) return;
      if (event.target.closest("a, button")) return;
      window.clearTimeout(settleTimer);
      window.clearTimeout(clickResetTimer);
      profileCard.classList.remove("is-settling");
      dragState = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        lastX: event.clientX,
        lastY: event.clientY,
        lastTime: performance.now(),
        velocityX: 0,
        moved: false
      };
      profileCard.classList.add("is-dragging");
      profileCard.setPointerCapture(event.pointerId);
    });

    profileCard.addEventListener("pointermove", function (event) {
      if (!dragState || dragState.pointerId !== event.pointerId) return;
      var now = performance.now();
      var dx = event.clientX - dragState.startX;
      var dy = event.clientY - dragState.startY;
      if (Math.hypot(dx, dy) > 6) dragState.moved = true;
      if (!dragState.moved) return;
      var elapsed = Math.max(1, now - dragState.lastTime);
      dragState.velocityX = (event.clientX - dragState.lastX) / elapsed;
      dragState.lastX = event.clientX;
      dragState.lastY = event.clientY;
      dragState.lastTime = now;
      var angle = Math.max(-32, Math.min(32, dx * 0.20));
      var pull = Math.max(-12, Math.min(105, dy * 0.52));
      var sway = Math.max(-10, Math.min(10, dx * 0.045));
      profileCard.style.setProperty("--drag-angle", angle.toFixed(2) + "deg");
      profileCard.style.setProperty("--pull-y", pull.toFixed(1) + "px");
      profileCard.style.setProperty("--drag-sway", sway.toFixed(2) + "deg");
    });

    function releaseProfileCard(event) {
      if (!dragState || (event && dragState.pointerId !== event.pointerId)) return;
      var state = dragState;
      dragState = null;
      profileCard.classList.remove("is-dragging");
      if (!state.moved) return;

      suppressNextClick = true;
      window.clearTimeout(clickResetTimer);
      clickResetTimer = window.setTimeout(function () { suppressNextClick = false; }, 350);

      var dx = state.lastX - state.startX;
      var dy = state.lastY - state.startY;
      var angle = Math.max(-32, Math.min(32, dx * 0.20));
      var pull = Math.max(-12, Math.min(105, dy * 0.52));
      var flick = Math.max(-14, Math.min(14, state.velocityX * 180));
      profileCard.style.setProperty("--release-start", (angle + flick).toFixed(2) + "deg");
      profileCard.style.setProperty("--release-pull", pull.toFixed(1) + "px");
      profileCard.style.setProperty("--release-sway", (flick * 0.55).toFixed(2) + "deg");
      profileCard.style.removeProperty("--drag-angle");
      profileCard.style.removeProperty("--pull-y");
      profileCard.style.removeProperty("--drag-sway");
      if (!reducedMotion) {
        profileCard.classList.add("is-settling");
        settleTimer = window.setTimeout(function () {
          profileCard.classList.remove("is-settling");
          profileCard.style.removeProperty("--release-start");
          profileCard.style.removeProperty("--release-pull");
          profileCard.style.removeProperty("--release-sway");
        }, 1450);
      } else {
        profileCard.style.removeProperty("--release-start");
        profileCard.style.removeProperty("--release-pull");
        profileCard.style.removeProperty("--release-sway");
      }
    }

    profileCard.addEventListener("pointerup", releaseProfileCard);
    profileCard.addEventListener("pointercancel", releaseProfileCard);
    profileCard.addEventListener("lostpointercapture", releaseProfileCard);
  }


  // Text-only periodic project tiles: update the adjacent detail panel.
  var projectEntries = {
    calyx: {
      number: "01 / 04", symbol: "CY", category: "DESKTOP AI ASSISTANT",
      title: "Calyx AI",
      description: "A desktop AI assistant built with Python and PySide6. It is designed around a calm, focused interface for working with locally run language models through Ollama.",
      status: "Personal project · In development"
    },
    campusdesk: {
      number: "02 / 04", symbol: "CD", category: "SCHOOL MANAGEMENT PLATFORM",
      title: "CampusDesk",
      description: "A school management platform designed around the CBC curriculum, bringing everyday school administration into one place for administrators, teachers and parents. Parent accounts are intended to connect with all of their linked children.",
      status: "Personal project · In development"
    },
    hrms: {
      number: "03 / 04", symbol: "HR", category: "HUMAN RESOURCE MANAGEMENT",
      title: "HR Management System",
      description: "A web-based human resource management project focused on giving an organization a clearer way to manage employee information and routine staff administration.",
      status: "Personal project · In development"
    },
    echo: {
      number: "04 / 04", symbol: "EC", category: "DESKTOP MUSIC APPLICATION",
      title: "Echo",
      description: "A desktop music application focused on local music playback and a clean, practical listening experience, with an interface designed for everyday use.",
      status: "Personal project · In development"
    }
  };
  var projectTiles = document.querySelectorAll(".project-element");
  if (projectTiles.length) {
    var projectDetailFields = {
      number: document.getElementById("projectDetailNumber"),
      symbol: document.getElementById("projectDetailSymbol"),
      category: document.getElementById("projectDetailCategory"),
      title: document.getElementById("projectDetailTitle"),
      description: document.getElementById("projectDetailDescription"),
      status: document.getElementById("projectDetailStatus")
    };
    function selectProjectTile(tile) {
      var entry = projectEntries[tile.getAttribute("data-project")];
      if (!entry) return;
      projectTiles.forEach(function (item) {
        var active = item === tile;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      Object.keys(projectDetailFields).forEach(function (key) {
        if (key === "status") {
          projectDetailFields.status.innerHTML = "<span></span>" + entry.status;
        } else {
          projectDetailFields[key].textContent = entry[key];
        }
      });
    }
    projectTiles.forEach(function (tile) {
      tile.addEventListener("click", function () { selectProjectTile(tile); });
      tile.addEventListener("focus", function () { selectProjectTile(tile); });
      tile.addEventListener("mouseenter", function () {
        if (window.matchMedia("(hover: hover)").matches) selectProjectTile(tile);
      });
    });
  }

})();
