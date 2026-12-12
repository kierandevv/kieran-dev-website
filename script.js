/**
 * kieran-dev.com — Frutiger Aero Interactivity
 * Handles config hydration, floating poppable bubbles, Web Audio glossy SFX,
 * live taskbar clock, and Discord copy-to-clipboard toast.
 */

(() => {
  const config = window.SITE_CONFIG;
  if (!config) return;

  /* ------------------------------------------------------------------------
     1. Frutiger Aero Web Audio Synthesizer (No external audio files needed)
     ------------------------------------------------------------------------ */
  const AeroSound = (() => {
    let ctx = null;
    let enabled = localStorage.getItem("kieran_aero_sfx") !== "off";
    let lastHoverAt = 0;

    function getContext() {
      if (!enabled) return null;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!ctx) ctx = new AudioCtx();
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    // Soft glass chime on hover
    function hover() {
      const nowMs = performance.now();
      if (nowMs - lastHoverAt < 90) return;
      lastHoverAt = nowMs;

      const audio = getContext();
      if (!audio) return;

      const now = audio.currentTime;
      const osc = audio.createOscillator();
      const gain = audio.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(1180, now + 0.065);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.032, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    }

    // Glossy Vista/Wii-style droplet click
    function click() {
      const audio = getContext();
      if (!audio) return;

      const now = audio.currentTime;
      const osc = audio.createOscillator();
      const harmonic = audio.createOscillator();
      const gain = audio.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(580, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.07);

      harmonic.type = "triangle";
      harmonic.frequency.setValueAtTime(1160, now);
      harmonic.frequency.exponentialRampToValueAtTime(1520, now + 0.06);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

      osc.connect(gain);
      harmonic.connect(gain);
      gain.connect(audio.destination);

      osc.start(now);
      harmonic.start(now);
      osc.stop(now + 0.13);
      harmonic.stop(now + 0.13);
    }

    // Crisp bubbly water pop
    function pop() {
      const audio = getContext();
      if (!audio) return;

      const now = audio.currentTime;
      const osc = audio.createOscillator();
      const gain = audio.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(1280, now + 0.075);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.095, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);

      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    }

    // Pleasant two-note Aero notification chime (for copying Discord)
    function chime() {
      const audio = getContext();
      if (!audio) return;

      const notes = [659.25, 987.77]; // E5 -> B5 airy fifth
      notes.forEach((freq, idx) => {
        const start = audio.currentTime + idx * 0.075;
        const osc = audio.createOscillator();
        const gain = audio.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(0.065, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);

        osc.connect(gain);
        gain.connect(audio.destination);
        osc.start(start);
        osc.stop(start + 0.3);
      });
    }

    return {
      hover,
      click,
      pop,
      chime,
      isEnabled: () => enabled,
      toggle() {
        enabled = !enabled;
        localStorage.setItem("kieran_aero_sfx", enabled ? "on" : "off");
        if (enabled) click();
        return enabled;
      }
    };
  })();

  /* ------------------------------------------------------------------------
     2. Inline SVG Icon Helpers
     ------------------------------------------------------------------------ */
  const ICONS = {
    gamepad: `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="12" x2="10" y2="12"></line><line x1="8" y1="10" x2="8" y2="14"></line><line x1="15" y1="13" x2="15.01" y2="13"></line><line x1="18" y1="11" x2="18.01" y2="11"></line><rect x="2" y="6" width="20" height="12" rx="4"></rect></svg>`,
    music: `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>`,
    zap: `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`,
    globe: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>`,
    spark: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z"></path></svg>`,
    terminal: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"></polyline><line x1="12" y1="19" x2="20" y2="19"></line></svg>`,
    code: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>`,
    github: `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.06 11.06 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>`,
    download: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>`,
    lock: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>`,
    clock: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
    external: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>`
  };

  /* ------------------------------------------------------------------------
     3. Hydrate Page Content from config.js
     ------------------------------------------------------------------------ */
  function getTimeGreeting() {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return "Good morning";
    if (hour >= 12 && hour < 17) return "Good afternoon";
    if (hour >= 17 && hour < 21) return "Good evening";
    return "Good night";
  }

  function hydrateProfile() {
    const { profile, contact } = config;

    document.title = `${profile.name} | ${profile.domain}`;

    const setText = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };

    setText("nav-domain", profile.domain);
    setText("footer-domain", profile.domain);
    setText("footer-year", String(new Date().getFullYear()));
    setText("profile-name", profile.name);
    setText("profile-status", profile.status);

    const avatarEl = document.getElementById("profile-avatar");
    if (avatarEl && profile.avatar) {
      avatarEl.src = profile.avatar;
    }

    const bioContainer = document.getElementById("profile-bio");
    if (bioContainer && Array.isArray(profile.bio)) {
      const greeting = getTimeGreeting();
      bioContainer.innerHTML = "";
      profile.bio.forEach((paragraph) => {
        const p = document.createElement("p");
        p.textContent = paragraph.replace(/\{greeting\}/g, greeting);
        bioContainer.appendChild(p);
      });

      if (Array.isArray(profile.interests) && profile.interests.length > 0) {
        const interestsRow = document.createElement("div");
        interestsRow.className = "hero-interests";

        const label = document.createElement("span");
        label.className = "interests-label";
        label.textContent = "Current interests:";
        interestsRow.appendChild(label);

        profile.interests.forEach((item) => {
          const pill = document.createElement("a");
          pill.className = "interest-pill";
          pill.href = `https://www.google.com/search?q=${encodeURIComponent(item)}`;
          pill.target = "_blank";
          pill.rel = "noopener noreferrer";
          pill.dataset.sfx = "hover click";
          pill.title = `Search "${item}"`;
          pill.textContent = item;
          interestsRow.appendChild(pill);
        });

        bioContainer.appendChild(interestsRow);
      }
    }

    // Contact section
    if (contact) {
      setText("contact-heading", contact.heading);
      setText("contact-subtitle", contact.subtitle);

      const ghLink = document.getElementById("github-link");
      if (ghLink && contact.github) {
        ghLink.href = contact.github.url;
        setText("github-handle", contact.github.handle);
      }

      const ytLink = document.getElementById("youtube-link");
      if (ytLink && contact.youtube) {
        ytLink.href = contact.youtube.url;
        setText("youtube-handle", contact.youtube.handle);
      }

      if (contact.discord) {
        setText("discord-handle", contact.discord.handle);
      }
    }
  }

  function renderProjects() {
    const grid = document.getElementById("projects-grid");
    if (!grid || !Array.isArray(config.projects)) return;

    grid.innerHTML = "";

    config.projects.forEach((project) => {
      const card = document.createElement("article");
      card.className = project.comingSoon ? "project-card is-coming-soon" : "project-card";

      const accent = ["aqua", "emerald", "cobalt", "teal"].includes(project.accent)
        ? project.accent
        : "aqua";
      const iconSvg = ICONS[project.icon] || ICONS.code;

      const tagsHtml = (project.tags || [])
        .map((tag) =>
          project.comingSoon
            ? `<span class="tech-tag">${escapeHtml(tag)}</span>`
            : `<a href="https://www.google.com/search?q=${encodeURIComponent(tag)}" target="_blank" rel="noopener noreferrer" class="tech-tag tech-tag-link" data-sfx="hover click" title="Search &quot;${escapeAttr(tag)}&quot;">${escapeHtml(tag)}</a>`
        )
        .join("");

      const privateBadge = project.privateRepo
        ? `<span class="status-pill status-private" title="This GitHub repository is currently private">${ICONS.lock}<span>Currently Private</span></span>`
        : "";

      const githubBtn = project.githubUrl
        ? `<a href="${escapeAttr(project.githubUrl)}" target="_blank" rel="noopener noreferrer" class="aero-btn aero-btn-aqua aero-btn-sm" data-sfx="hover click">
            <span class="btn-gloss" aria-hidden="true"></span>
            ${ICONS.github}
            <span>${project.privateRepo ? "GitHub (Private)" : "GitHub"}</span>
          </a>`
        : "";

      const releasesBtn = project.releasesUrl
        ? `<a href="${escapeAttr(project.releasesUrl)}" target="_blank" rel="noopener noreferrer" class="aero-btn aero-btn-emerald aero-btn-sm" data-sfx="hover click">
            <span class="btn-gloss" aria-hidden="true"></span>
            ${ICONS.download}
            <span>Download</span>
          </a>`
        : "";

      const liveBtn = project.liveUrl
        ? `<a href="${escapeAttr(project.liveUrl)}" target="_blank" rel="noopener noreferrer" class="aero-btn aero-btn-glass aero-btn-sm" data-sfx="hover click">
            <span class="btn-gloss" aria-hidden="true"></span>
            ${ICONS.external}
            <span>Live Demo</span>
          </a>`
        : "";

      const comingSoonFooter = project.comingSoon
        ? `<span class="status-pill status-coming-soon">${ICONS.clock}<span>Coming Soon</span></span>`
        : "";

      card.innerHTML = `
        <div class="project-head">
          <div class="section-icon-orb project-orb orb-${accent}" aria-hidden="true">
            ${iconSvg}
          </div>
          <div class="project-head-text">
            <h3 class="project-title">${escapeHtml(project.title)}</h3>
            ${privateBadge}
          </div>
        </div>
        <p class="project-desc">${escapeHtml(project.description)}</p>
        <div class="project-tags">${tagsHtml}</div>
        <div class="project-links">
          ${githubBtn}
          ${releasesBtn}
          ${liveBtn}
          ${comingSoonFooter}
        </div>
      `;

      // Dynamic glossy hover sheen position
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });

      card.addEventListener("mouseenter", () => AeroSound.hover());

      grid.appendChild(card);
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, "&#39;");
  }

  /* ------------------------------------------------------------------------
     4. Floating Interactive Bubbles
     ------------------------------------------------------------------------ */
  function initBubbles() {
    const layer = document.getElementById("bubble-layer");
    const popCounter = document.getElementById("pop-counter");
    const popCountNum = document.getElementById("pop-count-num");
    if (!layer) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    let poppedCount = 0;
    const BUBBLE_COUNT = 15;

    function createBubble(initialSpread = false) {
      const wrap = document.createElement("div");
      wrap.className = "aero-bubble-wrap";

      const bubble = document.createElement("div");
      bubble.className = "aero-bubble";
      wrap.appendChild(bubble);

      const size = Math.round(28 + Math.random() * 50); // 28px - 78px
      const leftPct = 2 + Math.random() * 92;
      const duration = (15 + Math.random() * 14).toFixed(1);
      const sway = Math.round((Math.random() - 0.5) * 64);
      const opacity = (0.5 + Math.random() * 0.34).toFixed(2);
      const delay = initialSpread ? -(Math.random() * Number(duration)) : 0;

      wrap.style.width = `${size + 18}px`;
      wrap.style.height = `${size + 18}px`;
      wrap.style.left = `${leftPct}%`;
      wrap.style.setProperty("--rise-duration", `${duration}s`);
      wrap.style.setProperty("--sway-x", `${sway}px`);
      wrap.style.setProperty("--bubble-opacity", opacity);
      wrap.style.animationDelay = `${delay}s`;

      let popped = false;
      wrap.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        if (popped) return;
        popped = true;

        // Freeze the outer wrapper in place so the bubble never shifts when popping
        wrap.style.animationPlayState = "paused";
        wrap.style.pointerEvents = "none";
        bubble.classList.add("is-popping");
        AeroSound.pop();

        poppedCount += 1;
        if (popCounter && popCountNum) {
          popCountNum.textContent = String(poppedCount);
          popCounter.classList.remove("hidden");
        }

        setTimeout(() => {
          wrap.remove();
          createBubble(false);
        }, 280);
      });

      layer.appendChild(wrap);
    }

    for (let i = 0; i < BUBBLE_COUNT; i++) {
      createBubble(true);
    }
  }

  /* ------------------------------------------------------------------------
     5. Sound Toggle, Live Clock, Toast & SFX Bindings
     ------------------------------------------------------------------------ */
  let toastTimer = null;

  function showToast(message) {
    const toast = document.getElementById("aero-toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2600);
  }

  function initControls() {
    // Sound toggle button
    const soundBtn = document.getElementById("sound-toggle");
    if (soundBtn) {
      const syncSoundUi = () => {
        const on = AeroSound.isEnabled();
        soundBtn.classList.toggle("is-on", on);
        soundBtn.setAttribute("aria-pressed", String(on));
      };
      syncSoundUi();

      soundBtn.addEventListener("click", () => {
        const nowOn = AeroSound.toggle();
        syncSoundUi();
        showToast(nowOn ? "Aero sound effects enabled" : "Sound effects muted");
      });
    }

    // Live taskbar clock
    const clockEl = document.getElementById("live-clock");
    if (clockEl) {
      const updateClock = () => {
        const now = new Date();
        clockEl.textContent = now.toLocaleTimeString([], {
          hour: "numeric",
          minute: "2-digit"
        });
      };
      updateClock();
      setInterval(updateClock, 10000);
    }

    // Discord click-to-copy
    const discordBtn = document.getElementById("discord-btn");
    if (discordBtn && config.contact && config.contact.discord) {
      discordBtn.addEventListener("click", async () => {
        const value = config.contact.discord.copyValue || config.contact.discord.handle;
        try {
          await navigator.clipboard.writeText(value);
          AeroSound.chime();
          showToast(`Copied Discord handle: ${value}`);
        } catch {
          AeroSound.chime();
          showToast(`Discord: ${value}`);
        }
      });
    }

    // Bind glossy SFX to elements with data-sfx
    document.addEventListener("pointerenter", (e) => {
      const target = e.target.closest?.("[data-sfx]");
      if (target && target.dataset.sfx.includes("hover")) {
        AeroSound.hover();
      }
    }, true);

    document.addEventListener("click", (e) => {
      const target = e.target.closest?.("[data-sfx]");
      if (target && target.dataset.sfx.includes("click") && target.id !== "discord-btn") {
        AeroSound.click();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  hydrateProfile();
  renderProjects();
  initBubbles();
  initControls();
})();
