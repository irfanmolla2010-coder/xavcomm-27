// Xavcomm’27 — Interactive Application Logic
// Handles: Graphical Canvas Background, Tab Routing, Live Countdown,
// Dynamic Content Rendering, 15 Individual Event Tabs, and Poster Modal.

(function () {
  "use strict";

  const VALID_TABS = [
    "home",
    "about",
    "theme",
    "poster",
    "past-events",
    "team",
    "events",
    "sponsorship"
  ];

  let activeEventId = XAVCOMM_DATA.events[0].id;
  let activeCategory = "all";
  let searchQuery = "";

  // ------------------------------------------------------------------------
  // Utility: Safe HTML escaping
  // ------------------------------------------------------------------------
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // ------------------------------------------------------------------------
  // 1. Animated Tapestry & Ember Graphical Canvas Background
  // ------------------------------------------------------------------------
  function initGraphicalCanvas() {
    const canvas = document.getElementById("tapestry-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const particles = [];
    const particleCount = 46;

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    function createParticle() {
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.9 + Math.random() * 2.1,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -0.15 - Math.random() * 0.35,
        alpha: 0.18 + Math.random() * 0.45,
        hue: Math.random() > 0.3 ? "212, 163, 89" : "196, 56, 56"
      };
    }

    resize();
    for (let i = 0; i < particleCount; i++) {
      particles.push(createParticle());
    }

    window.addEventListener("resize", resize);

    function draw() {
      ctx.clearRect(0, 0, width, height);

      // Subtle woven diagonal threads
      ctx.save();
      ctx.strokeStyle = "rgba(212, 163, 89, 0.045)";
      ctx.lineWidth = 1;
      const step = 120;
      for (let x = -height; x < width + height; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + height * 0.45, height);
        ctx.stroke();
      }
      ctx.restore();

      // Drifting golden & crimson embers
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10 || p.x < -10 || p.x > width + 10) {
          p.x = Math.random() * width;
          p.y = height + 8;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.hue}, ${p.alpha})`;
        ctx.fill();
      }

      requestAnimationFrame(draw);
    }

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw();
    }
  }

  // ------------------------------------------------------------------------
  // 2. Main Tab Navigation & Hash Routing
  // ------------------------------------------------------------------------
  function activateTab(tabName, scrollToTop = true) {
    const target = VALID_TABS.includes(tabName) ? tabName : "home";

    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.toggle("is-active", panel.dataset.tab === target);
    });

    document.querySelectorAll(".primary-nav .nav-tab").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.tabTarget === target);
    });

    // Close mobile nav if open
    const nav = document.getElementById("primary-nav");
    const toggle = document.getElementById("mobile-nav-toggle");
    if (nav && toggle) {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }

    if (scrollToTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleHashNavigation() {
    const rawHash = window.location.hash.replace(/^#/, "");
    if (!rawHash) {
      activateTab("home", false);
      return;
    }

    if (rawHash.startsWith("events/")) {
      const eventSlug = rawHash.slice("events/".length);
      const found = XAVCOMM_DATA.events.find((e) => e.id === eventSlug);
      if (found) {
        activeEventId = found.id;
        renderEventTabs();
        renderEventDetail(found);
      }
      activateTab("events", false);
      return;
    }

    activateTab(rawHash, false);
  }

  function initNavigation() {
    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-tab-target]");
      if (!trigger) return;
      const tab = trigger.dataset.tabTarget;
      if (VALID_TABS.includes(tab)) {
        window.location.hash = tab;
        activateTab(tab, true);
      }
    });

    window.addEventListener("hashchange", handleHashNavigation);

    const toggle = document.getElementById("mobile-nav-toggle");
    const nav = document.getElementById("primary-nav");
    if (toggle && nav) {
      toggle.addEventListener("click", () => {
        const isOpen = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(isOpen));
      });
    }
  }

  // ------------------------------------------------------------------------
  // 3. Live Countdown Timer (29th Jan 2027 Commencement)
  // ------------------------------------------------------------------------
  function initCountdown() {
    const daysEl = document.getElementById("cd-days");
    const hoursEl = document.getElementById("cd-hours");
    const minsEl = document.getElementById("cd-minutes");
    const secsEl = document.getElementById("cd-seconds");
    const statusLabel = document.getElementById("countdown-status-label");
    if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

    const commenceTime = new Date(XAVCOMM_DATA.meta.countdownTargetISO).getTime();
    const eventsDayTime = new Date(XAVCOMM_DATA.meta.eventsTargetISO).getTime();

    function pad(n) {
      return String(Math.max(0, n)).padStart(2, "0");
    }

    function tick() {
      const now = Date.now();
      let target = commenceTime;
      let label = "Countdown to Fest Commencement • 29th January 2027 (09:00 IST)";

      if (now >= commenceTime && now < eventsDayTime) {
        target = eventsDayTime;
        label = "Fest Is Live! Countdown to Competitive Events Day • 30th January 2027";
      } else if (now >= eventsDayTime) {
        daysEl.textContent = "00";
        hoursEl.textContent = "00";
        minsEl.textContent = "00";
        secsEl.textContent = "00";
        if (statusLabel) {
          statusLabel.textContent = "Xavcomm’27 — Celebrating Tapestry of Stories (29th–30th Jan 2027)";
        }
        return;
      }

      if (statusLabel) statusLabel.textContent = label;

      const diff = Math.max(0, target - now);
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      daysEl.textContent = pad(days);
      hoursEl.textContent = pad(hours);
      minsEl.textContent = pad(mins);
      secsEl.textContent = pad(secs);
    }

    tick();
    setInterval(tick, 1000);
  }

  // ------------------------------------------------------------------------
  // 4. Populate About, Theme, Past Events, General Rules, Sponsorship
  // ------------------------------------------------------------------------
  function renderAboutSection() {
    const sxukBody = document.getElementById("about-sxuk-body");
    const milestonesEl = document.getElementById("sxuk-milestones");
    const mcBody = document.getElementById("about-masscomm-body");
    const mcHighlights = document.getElementById("masscomm-highlights");
    const xavBody = document.getElementById("about-xavcomm-body");
    const convenersEl = document.getElementById("conveners-strip");

    if (sxukBody) {
      sxukBody.innerHTML = XAVCOMM_DATA.about.sxuk.paragraphs
        .map((p) => `<p>${escapeHtml(p)}</p>`)
        .join("");
    }
    if (milestonesEl) {
      milestonesEl.innerHTML = XAVCOMM_DATA.about.sxuk.milestones
        .map(
          (m) => `
          <div class="milestone-box">
            <strong>${escapeHtml(m.year)}</strong>
            <span>${escapeHtml(m.label)}</span>
          </div>`
        )
        .join("");
    }
    if (mcBody) {
      mcBody.innerHTML = XAVCOMM_DATA.about.massComm.paragraphs
        .map((p) => `<p>${escapeHtml(p)}</p>`)
        .join("");
    }
    if (mcHighlights) {
      mcHighlights.innerHTML = XAVCOMM_DATA.about.massComm.highlights
        .map((h) => `<li>${escapeHtml(h)}</li>`)
        .join("");
    }
    if (xavBody) {
      xavBody.innerHTML = XAVCOMM_DATA.about.xavcomm.paragraphs
        .map((p) => `<p>${escapeHtml(p)}</p>`)
        .join("");
    }
    if (convenersEl) {
      convenersEl.innerHTML = XAVCOMM_DATA.meta.conveners
        .map(
          (c) => `
          <div class="convener-pill">
            <strong>${escapeHtml(c.name)}</strong>
            <span>${escapeHtml(c.role)}</span>
          </div>`
        )
        .join("");
    }
  }

  function renderThemeSection() {
    const parasEl = document.getElementById("theme-paragraphs");
    const gridEl = document.getElementById("theme-threads-grid");

    if (parasEl) {
      parasEl.innerHTML = XAVCOMM_DATA.theme.paragraphs
        .map((p) => `<p>${escapeHtml(p)}</p>`)
        .join("");
    }
    if (gridEl) {
      gridEl.innerHTML = XAVCOMM_DATA.theme.threads
        .map(
          (t) => `
          <article class="thread-card">
            <h4>${escapeHtml(t.name)}</h4>
            <div class="thread-events">${escapeHtml(t.events)}</div>
            <p>${escapeHtml(t.description)}</p>
          </article>`
        )
        .join("");
    }
  }

  function renderPastEventsSection() {
    const introEl = document.getElementById("past-events-intro");
    const statsEl = document.getElementById("past-stats-grid");
    const starsEl = document.getElementById("past-stars-grid");

    if (introEl) introEl.textContent = XAVCOMM_DATA.pastEvents.intro;

    if (statsEl) {
      statsEl.innerHTML = XAVCOMM_DATA.pastEvents.stats
        .map(
          (s) => `
          <div class="stat-tile">
            <strong>${escapeHtml(s.value)}</strong>
            <span>${escapeHtml(s.label)}</span>
          </div>`
        )
        .join("");
    }

    if (starsEl) {
      starsEl.innerHTML = XAVCOMM_DATA.pastEvents.highlights
        .map(
          (item) => `
          <article class="star-polaroid">
            <div class="star-stage-art">
              ${
                item.photo
                  ? `<img class="star-stage-photo" src="${escapeHtml(item.photo)}" alt="${escapeHtml(item.title)} at ${escapeHtml(item.event)}" loading="lazy" />`
                  : ""
              }
              <div class="star-stage-overlay"></div>
              <span class="star-event-pill">${escapeHtml(item.event)}</span>
              <div class="star-spotlight-name">${escapeHtml(item.title)}</div>
            </div>
            <div class="star-body">
              <span class="star-cat">${escapeHtml(item.category)} • ${escapeHtml(item.year)}</span>
              <p>${escapeHtml(item.description)}</p>
            </div>
          </article>`
        )
        .join("");
    }
  }

  function renderTeamSection() {
    const container = document.getElementById("team-sections-container");
    if (!container || !Array.isArray(XAVCOMM_DATA.team)) return;

    const blankMarkup = `
      <div class="team-photo-blank" aria-label="Photo to be uploaded">
        <svg viewBox="0 0 64 64" width="44" height="44" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6">
          <circle cx="32" cy="24" r="10" />
          <path d="M 14 52 C 14 40, 50 40, 50 52" />
        </svg>
        <span>Photo Pending</span>
      </div>`;

    container.innerHTML = XAVCOMM_DATA.team
      .map(
        (sec) => `
        <section class="team-section-block" aria-labelledby="team-sec-${escapeHtml(sec.id)}">
          <div class="team-section-header">
            <h3 id="team-sec-${escapeHtml(sec.id)}">${escapeHtml(sec.title)}</h3>
            <span class="team-section-count">${sec.members.length} Members</span>
          </div>
          <div class="team-cards-grid">
            ${sec.members
              .map((m) => {
                const mediaHtml = m.photo
                  ? `<img src="${escapeHtml(m.photo)}" alt="${escapeHtml(m.name)} — ${escapeHtml(m.post)}" loading="lazy" onerror="this.parentElement.innerHTML=this.dataset.fallback" data-fallback="${escapeHtml(blankMarkup)}" />`
                  : blankMarkup;
                return `
                  <article class="team-member-card">
                    <div class="team-photo-frame">
                      ${mediaHtml}
                    </div>
                    <div class="team-member-meta">
                      <span class="team-member-post">${escapeHtml(m.post)}</span>
                      <strong class="team-member-name">${escapeHtml(m.name)}</strong>
                    </div>
                  </article>`;
              })
              .join("")}
          </div>
        </section>`
      )
      .join("");
  }

  function renderGeneralRulesDrawer() {
    const container = document.getElementById("general-rules-content");
    const toggleBtn = document.getElementById("toggle-general-rules-btn");
    const drawer = document.getElementById("general-rules-drawer");

    if (container) {
      const { guidelines, conduct, security } = XAVCOMM_DATA.generalRules;
      container.innerHTML = `
        <div class="rules-col-box">
          <h5>General Rules &amp; Guidelines</h5>
          <ul>${guidelines.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}</ul>
        </div>
        <div class="rules-col-box">
          <h5>Code of Conduct</h5>
          <ul>${conduct.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}</ul>
        </div>
        <div class="rules-col-box">
          <h5>Security &amp; Safety Guidelines</h5>
          <ul>${security.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}</ul>
        </div>
      `;
    }

    if (toggleBtn && drawer) {
      toggleBtn.addEventListener("click", () => {
        const isHidden = drawer.hasAttribute("hidden");
        if (isHidden) {
          drawer.removeAttribute("hidden");
          toggleBtn.setAttribute("aria-expanded", "true");
        } else {
          drawer.setAttribute("hidden", "");
          toggleBtn.setAttribute("aria-expanded", "false");
        }
      });
    }
  }

  // ------------------------------------------------------------------------
  // 5. 15 Individual Event Tabs & Detailed Event Viewer
  // ------------------------------------------------------------------------
  function getFilteredEvents() {
    return XAVCOMM_DATA.events.filter((ev) => {
      const matchesCat =
        activeCategory === "all" ||
        (activeCategory === "Flagship"
          ? Boolean(ev.flagship)
          : ev.category.toLowerCase().includes(activeCategory.toLowerCase()));
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        ev.name.toLowerCase().includes(q) ||
        ev.type.toLowerCase().includes(q) ||
        ev.theme.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }

  function renderEventTabs() {
    const listEl = document.getElementById("event-tabs-list");
    if (!listEl) return;

    const filtered = getFilteredEvents();
    if (!filtered.length) {
      listEl.innerHTML = `<p style="color:var(--parchment-dim);font-size:0.86rem;padding:0.6rem;">No matching events found.</p>`;
      return;
    }

    if (!filtered.some((e) => e.id === activeEventId)) {
      activeEventId = filtered[0].id;
    }

    listEl.innerHTML = filtered
      .map((ev) => {
        const isActive = ev.id === activeEventId;
        return `
          <button
            class="event-tab-btn ${isActive ? "is-active" : ""}"
            role="tab"
            aria-selected="${isActive}"
            data-event-id="${escapeHtml(ev.id)}"
          >
            <span class="ev-num">${escapeHtml(ev.number)}</span>
            <span class="ev-btn-meta">
              <span class="ev-btn-name">${escapeHtml(ev.name)}</span>
              <span class="ev-btn-type">${escapeHtml(ev.type)} • ${escapeHtml(ev.category)}</span>
            </span>
            ${ev.flagship ? `<span class="ev-flagship-star" title="Flagship Event">★</span>` : ""}
          </button>
        `;
      })
      .join("");

    const activeEv = filtered.find((e) => e.id === activeEventId) || filtered[0];
    renderEventDetail(activeEv);
  }

  function renderEventDetail(ev) {
    const stage = document.getElementById("event-detail-stage");
    if (!stage || !ev) return;

    const submissionHtml = ev.submissionEmail
      ? `<div class="ev-spec-box ev-spec-box-email"><span>Submission Email</span><strong><a href="mailto:${escapeHtml(
          ev.submissionEmail
        )}">${escapeHtml(ev.submissionEmail)}</a></strong></div>`
      : "";

    stage.innerHTML = `
      <div class="ev-stage-top">
        <div>
          <div class="ev-badges">
            <span class="tag-gold">Event ${escapeHtml(ev.number)} of 15</span>
            <span class="tag-crimson">30th January 2027</span>
            <span class="tag-outline">${escapeHtml(ev.category)}</span>
            ${ev.flagship ? `<span class="tag-gold">★ Flagship Event</span>` : ""}
          </div>
          <h3 class="ev-stage-title">${escapeHtml(ev.name)}</h3>
          <p class="ev-stage-type">${escapeHtml(ev.type)}</p>
        </div>

        <a
          href="${escapeHtml(ev.formUrl)}"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-gold-lg"
        >
          Register for ${escapeHtml(ev.name)} ↗
        </a>
      </div>

      <div class="ev-specs-grid">
        <div class="ev-spec-box"><span>Team Composition</span><strong>${escapeHtml(ev.teamSize)}</strong></div>
        <div class="ev-spec-box"><span>College Cap</span><strong>${escapeHtml(ev.collegeCap)}</strong></div>
        <div class="ev-spec-box"><span>Rounds</span><strong>${escapeHtml(ev.rounds)}</strong></div>
        <div class="ev-spec-box"><span>Time Limit</span><strong>${escapeHtml(ev.timeLimit)}</strong></div>
        <div class="ev-spec-box"><span>Registration Fee</span><strong>${escapeHtml(ev.fee)}</strong></div>
        ${submissionHtml}
      </div>

      <div class="ev-section-block">
        <h4>Theme / Prompt</h4>
        <p>${escapeHtml(ev.theme)}</p>
      </div>

      <div class="ev-section-block">
        <h4>About the Event</h4>
        <p>${escapeHtml(ev.about)}</p>
      </div>

      <div class="ev-two-col">
        <div class="ev-section-block">
          <h4>Rules &amp; Regulations</h4>
          <ul class="ev-list">
            ${ev.rules.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}
          </ul>
        </div>

        <div>
          <div class="ev-section-block">
            <h4>Judging Criteria</h4>
            <ul class="ev-list">
              ${ev.judgingCriteria.map((j) => `<li>${escapeHtml(j)}</li>`).join("")}
            </ul>
          </div>

          <div class="ev-section-block">
            <h4>Materials to Arrange</h4>
            <ul class="ev-list">
              ${ev.materials.map((m) => `<li>${escapeHtml(m)}</li>`).join("")}
            </ul>
          </div>
        </div>
      </div>

      <div class="ev-heads-bar">
        <div>
          <span class="tag-outline" style="margin-bottom:0.45rem;">Event Heads</span>
          <div class="ev-heads-list">
            ${ev.heads
              .map(
                (h) => `
              <div class="ev-head-item">
                <strong>${escapeHtml(h.name)}</strong>
                <span>${escapeHtml(h.phone)}</span>
              </div>`
              )
              .join("")}
          </div>
        </div>
      </div>
    `;
  }

  function initEventsWorkbench() {
    const listEl = document.getElementById("event-tabs-list");
    const searchInput = document.getElementById("event-search-input");
    const catPills = document.querySelectorAll(".cat-pill");

    if (listEl) {
      listEl.addEventListener("click", (e) => {
        const btn = e.target.closest(".event-tab-btn");
        if (!btn) return;
        activeEventId = btn.dataset.eventId;
        renderEventTabs();
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        searchQuery = e.target.value;
        renderEventTabs();
      });
    }

    catPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        catPills.forEach((p) => p.classList.remove("is-active"));
        pill.classList.add("is-active");
        activeCategory = pill.dataset.cat;
        renderEventTabs();
      });
    });

    renderEventTabs();
  }

  // ------------------------------------------------------------------------
  // 6. Official Poster Expand Modal & Sponsorship Bypass Link
  // ------------------------------------------------------------------------
  function initPosterModal() {
    const zoomBtn = document.getElementById("poster-zoom-btn");
    const modal = document.getElementById("poster-modal");
    const modalBody = document.getElementById("poster-modal-body");
    const closeBtn = document.getElementById("poster-modal-close");
    const posterSheet = document.getElementById("official-poster-sheet");
    const customImg = document.getElementById("official-poster-image");
    const uploadInput = document.getElementById("poster-file-input");

    // Check if an actual poster image exists in assets/
    const candidateSrcs = [
      "assets/official-poster.png",
      "assets/official-poster.jpg",
      "assets/official-poster.jpeg",
      "assets/official-poster.webp"
    ];

    function showCustomPosterImage(src) {
      if (!customImg || !posterSheet) return;
      customImg.src = src;
      customImg.hidden = false;
      posterSheet.hidden = true;
    }

    (function probePosterAsset(idx) {
      if (!customImg || idx >= candidateSrcs.length) return;
      const probe = new Image();
      probe.onload = () => showCustomPosterImage(candidateSrcs[idx]);
      probe.onerror = () => probePosterAsset(idx + 1);
      probe.src = candidateSrcs[idx];
    })(0);

    // Optional instant local preview if user picks their poster image file
    if (uploadInput) {
      uploadInput.addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        if (file.type.startsWith("image/")) {
          const reader = new FileReader();
          reader.onload = (ev) => showCustomPosterImage(ev.target.result);
          reader.readAsDataURL(file);
        }
      });
    }

    if (!zoomBtn || !modal || !modalBody || !closeBtn) return;

    function closeModal() {
      modal.setAttribute("hidden", "");
      modalBody.innerHTML = "";
    }

    zoomBtn.addEventListener("click", () => {
      modalBody.innerHTML = "";
      if (customImg && !customImg.hidden) {
        const clonedImg = customImg.cloneNode(true);
        clonedImg.removeAttribute("id");
        modalBody.appendChild(clonedImg);
      } else if (posterSheet) {
        const cloned = posterSheet.cloneNode(true);
        cloned.removeAttribute("id");
        modalBody.appendChild(cloned);
      }
      modal.removeAttribute("hidden");
    });

    closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hasAttribute("hidden")) closeModal();
    });
  }

  function initSponsorshipLink() {
    const linkEl = document.getElementById("sponsorship-bypass-link");
    if (linkEl && XAVCOMM_DATA.meta.links.sponsorshipWebsite) {
      linkEl.href = XAVCOMM_DATA.meta.links.sponsorshipWebsite;
    }
  }

  // ------------------------------------------------------------------------
  // Bootstrap
  // ------------------------------------------------------------------------
  document.addEventListener("DOMContentLoaded", () => {
    initGraphicalCanvas();
    initNavigation();
    initCountdown();
    renderAboutSection();
    renderThemeSection();
    renderPastEventsSection();
    renderTeamSection();
    renderGeneralRulesDrawer();
    initEventsWorkbench();
    initPosterModal();
    initSponsorshipLink();
    handleHashNavigation();
  });
})();
