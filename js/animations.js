/**
 * MOHAMMED SWARA — DYNAMIC CONTENT RENDERER & KINETIC INTERACTIONS
 * ================================================================
 */

(function () {
  "use strict";

  let activeData = window.PORTFOLIO_CONFIG || {};
  let activeCanvases = [];
  let revealObserver = null;

  function esc(str) {
    const d = document.createElement("div");
    d.textContent = str == null ? "" : String(str);
    return d.innerHTML;
  }

  function fmtHeading(str) {
    if (window.PortfolioStore && window.PortfolioStore.formatHeading) {
      return window.PortfolioStore.formatHeading(str);
    }
    return esc(str);
  }

  function cleanDigits(phoneStr) {
    return String(phoneStr || "").replace(/[^\d+]/g, "");
  }

  function notifyToast(msg) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-shown");
    clearTimeout(notifyToast._t);
    notifyToast._t = setTimeout(() => toast.classList.remove("is-shown"), 2400);
  }

  /* ------------------------------------------------------------------------
     1. HYDRATE ALL PORTFOLIO CONTENT FROM STORE / CONFIG
     ------------------------------------------------------------------------ */
  function renderContent(data) {
    activeData = data || {};
    const p = activeData.profile || {};
    const about = activeData.about || {};
    const worksSec = activeData.worksSection || {};
    const works = activeData.works || [];
    const expSec = activeData.experienceSection || {};
    const expList = activeData.experience || [];
    const found = activeData.foundations || {};
    const contact = activeData.contact || {};

    // Nav & Hero
    const navNameEl = document.getElementById("nav-profile-name");
    if (navNameEl && p.name) navNameEl.textContent = p.name;

    const availEl = document.getElementById("hero-availability-text");
    if (availEl) availEl.textContent = p.availability || "";

    const nameEl = document.getElementById("hero-name-text");
    if (nameEl) nameEl.textContent = p.name || "Mohammed Swara";

    const roleEl = document.getElementById("hero-role-text");
    if (roleEl) roleEl.innerHTML = fmtHeading(p.roleHeadline || "");

    const bioEl = document.getElementById("hero-bio-text");
    if (bioEl) bioEl.textContent = p.bio || "";

    const cta1 = document.getElementById("hero-primary-cta");
    if (cta1 && p.primaryCtaText) cta1.textContent = p.primaryCtaText;

    const cta2 = document.getElementById("hero-secondary-cta");
    if (cta2 && p.secondaryCtaText) cta2.textContent = p.secondaryCtaText;

    const cvBtn = document.getElementById("hero-cv-link");
    if (cvBtn) {
      cvBtn.textContent = p.cvButtonText || "Download CV";
      if (p.cvUrl) {
        cvBtn.href = p.cvUrl;
        cvBtn.hidden = false;
      } else {
        cvBtn.hidden = true;
      }
    }

    // Portrait Frame (Visible by default; toggled & edited in admin.html)
    const heroStage = document.getElementById("hero-stage");
    const portraitCard = document.getElementById("portrait-card");
    const showPortrait = p.showPortrait !== false;

    if (heroStage) {
      heroStage.classList.toggle("has-portrait", showPortrait);
    }

    if (portraitCard) {
      portraitCard.hidden = !showPortrait;
      const existingImg = portraitCard.querySelector("img.portrait-photo");
      if (existingImg) existingImg.remove();

      const tl = document.getElementById("portrait-tl");
      const tr = document.getElementById("portrait-tr");
      const mono = document.getElementById("portrait-mono");
      const monoSub = document.getElementById("portrait-mono-sub");
      const bl = document.getElementById("portrait-bl");
      const br = document.getElementById("portrait-br");

      if (tl) tl.textContent = p.portraitCaptionTopLeft || "Portrait";
      if (tr) tr.textContent = p.portraitCaptionTopRight || "Erbil, IQ";
      if (mono) mono.textContent = p.portraitMonogram || "M.S.";
      if (monoSub) monoSub.textContent = p.name || "Mohammed Swara";
      if (bl) bl.textContent = p.portraitCaptionBottomLeft || "BEng Electronic & Software";
      if (br) br.textContent = p.portraitCaptionBottomRight || "2026";

      if (p.portraitUrl) {
        const img = document.createElement("img");
        img.className = "portrait-photo";
        img.src = p.portraitUrl;
        img.alt = p.name || "Portrait";
        if (p.portraitFit === "contain") {
          img.style.objectFit = "contain";
          img.style.background = "rgba(8,8,11,0.75)";
        } else {
          img.style.objectFit = "cover";
        }
        portraitCard.appendChild(img);
      }
    }

    // Hero Bottom 3-Column Highlights Strip
    const heroStrip = document.getElementById("hero-highlights-strip");
    if (heroStrip && Array.isArray(p.heroHighlights) && p.heroHighlights.length) {
      heroStrip.innerHTML = p.heroHighlights
        .map(
          (h) => `
          <div class="hero-hl-cell">
            <span class="hero-hl-kicker">${esc(h.kicker || "")}</span>
            <span class="hero-hl-text">${esc(h.text || "")}</span>
          </div>`
        )
        .join("");
    }

    // About Section
    const aboutLabel = document.getElementById("about-label");
    if (aboutLabel && about.sectionLabel) aboutLabel.textContent = about.sectionLabel;

    const aboutLead = document.getElementById("about-lead");
    if (aboutLead) aboutLead.innerHTML = fmtHeading(about.lead || "");

    const aboutStory = document.getElementById("about-story");
    if (aboutStory) aboutStory.textContent = about.story || "";

    const capRow = document.getElementById("capabilities-row");
    if (capRow && Array.isArray(about.capabilities)) {
      capRow.innerHTML = about.capabilities
        .map(
          (c, i) => `
          <div class="cap-col">
            <span class="cap-col-num">${esc(c.number || String(i + 1).padStart(2, "0"))}</span>
            <h3>${esc(c.title)}</h3>
            <p>${esc(c.description)}</p>
            <div class="cap-tools">${esc(c.tools)}</div>
          </div>`
        )
        .join("");
    }

    // Works Section
    const worksLabel = document.getElementById("works-label");
    if (worksLabel && worksSec.sectionLabel) worksLabel.textContent = worksSec.sectionLabel;

    const worksHeading = document.getElementById("works-heading");
    if (worksHeading && worksSec.heading) worksHeading.innerHTML = fmtHeading(worksSec.heading);

    const worksGrid = document.getElementById("works-grid");
    if (worksGrid) {
      worksGrid.innerHTML = works
        .map((w, idx) => {
          const num = w.number || String(idx + 1).padStart(2, "0");
          const featuredClass = w.featured ? " work-card--featured" : "";
          const pillsHtml =
            w.featured && Array.isArray(w.tags) && w.tags.length
              ? `<div class="work-pills">${w.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>`
              : "";
          return `
            <article class="work-card${featuredClass} reveal is-visible" tabindex="0" role="button" data-work-id="${esc(w.id)}">
              <div class="work-visual"><canvas></canvas></div>
              <div class="work-body">
                <div class="work-meta-top">
                  <span>${esc(num)} · ${esc(w.category || w.subtitle || "")}</span>
                  <span>${esc(w.year || "")}</span>
                </div>
                <h3 class="work-card-title">
                  <span>${esc(w.title)}</span>
                  <span class="work-card-arrow">↗</span>
                </h3>
                <p class="work-card-desc">${esc(w.cardDescription || w.summary || "")}</p>
                ${pillsHtml}
              </div>
            </article>`;
        })
        .join("");
    }

    // Experience Section
    const expLabel = document.getElementById("exp-label");
    if (expLabel && expSec.sectionLabel) expLabel.textContent = expSec.sectionLabel;

    const expHeading = document.getElementById("exp-heading");
    if (expHeading && expSec.heading) expHeading.innerHTML = fmtHeading(expSec.heading);

    const expContainer = document.getElementById("exp-list");
    if (expContainer) {
      expContainer.innerHTML = expList
        .map(
          (e) => `
          <div class="exp-row">
            <div class="exp-date">${esc(e.period)}</div>
            <div>
              <h3 class="exp-role">${esc(e.role)}</h3>
              <p class="exp-summary">${esc(e.description)}</p>
            </div>
            <div class="exp-company">${esc(e.company)}</div>
          </div>`
        )
        .join("");
    }

    // Clean, Sharp 4-Column Architectural Spoken Languages Strip (Zero messy rings or watermarks)
    const langHeading = document.getElementById("languages-heading");
    if (langHeading) langHeading.textContent = found.languagesTitle || "Spoken Languages";

    const langs = Array.isArray(found.languages) ? found.languages : [];
    const langGrid = document.getElementById("languages-cards-grid");
    if (langGrid) {
      langGrid.innerHTML = langs
        .map((l, i) => {
          const pct = Math.max(5, Math.min(100, Number(l.percent) || 80));
          const badge = l.badge || pct + "%";
          const idx = String(i + 1).padStart(2, "0");

          return `
            <div class="lang-card">
              <div class="lang-top-row">
                <span class="lang-idx">${idx}</span>
                <span class="lang-cefr-tag">${esc(badge)}</span>
              </div>
              <div>
                <div class="lang-name">${esc(l.name)}</div>
                <div class="lang-level-desc">${esc(l.level || "")}</div>
              </div>
              <div class="lang-line-track" aria-hidden="true">
                <div class="lang-line-fill" style="width: ${pct}%;"></div>
              </div>
            </div>`;
        })
        .join("");
    }

    // Education & Certifications
    const eduBlock = document.getElementById("found-education");
    if (eduBlock) {
      const items = (found.education || [])
        .map(
          (ed) => `
          <div class="edu-item-card">
            <span class="edu-badge">Academic Degree</span>
            <div class="found-primary">${esc(ed.degree)}</div>
            <div class="found-sub">${esc(ed.school)}</div>
          </div>`
        )
        .join("");
      eduBlock.innerHTML = `<h3>${esc(found.educationTitle || "Education")}</h3>${items}`;
    }

    const certBlock = document.getElementById("found-certifications");
    if (certBlock) {
      const items = (found.certifications || [])
        .map(
          (c) => `
          <div class="cert-row-item">
            <div>
              <div class="cert-row-title">${esc(c.name)}</div>
              ${c.issuer ? `<span class="cert-row-issuer">${esc(c.issuer)}</span>` : ""}
            </div>
            ${c.tag ? `<span class="cert-tag-pill">${esc(c.tag)}</span>` : ""}
          </div>`
        )
        .join("");
      certBlock.innerHTML = `<h3>${esc(found.certificationsTitle || "Certifications & Civic Leadership")}</h3><div class="cert-rows">${items}</div>`;
    }

    // Contact Action Cards (Editable Email, Editable Phone Number, Editable WhatsApp + Social Pills)
    const contactLabel = document.getElementById("contact-label");
    if (contactLabel && contact.sectionLabel) contactLabel.textContent = contact.sectionLabel;

    const contactHeading = document.getElementById("contact-heading");
    if (contactHeading && contact.heading) contactHeading.innerHTML = fmtHeading(contact.heading);

    const contactCardsGrid = document.getElementById("contact-cards-grid");
    if (contactCardsGrid) {
      const cards = [];
      const email = contact.email || "mohammed.r.swara@gmail.com";
      cards.push(`
        <button type="button" class="contact-action-card" id="copy-email-card" data-copy="${esc(email)}">
          <div class="contact-card-kicker"><span>Email</span><span>Copy ⧉</span></div>
          <div class="contact-card-val">${esc(email)}</div>
          <div class="contact-card-sub">Tap to copy address</div>
        </button>
      `);

      if (contact.phone) {
        const telHref = "tel:" + cleanDigits(contact.phone);
        cards.push(`
          <a href="${esc(telHref)}" class="contact-action-card">
            <div class="contact-card-kicker"><span>Direct Phone</span><span>Call ↗</span></div>
            <div class="contact-card-val">${esc(contact.phone)}</div>
            <div class="contact-card-sub">${esc(contact.location || "Direct voice & SMS")}</div>
          </a>
        `);
      }

      if (contact.whatsapp) {
        const waDigits = cleanDigits(contact.whatsapp).replace(/^\+/, "");
        const waHref = "https://wa.me/" + waDigits;
        cards.push(`
          <a href="${esc(waHref)}" target="_blank" rel="noopener noreferrer" class="contact-action-card">
            <div class="contact-card-kicker"><span>WhatsApp</span><span>Chat ↗</span></div>
            <div class="contact-card-val">${esc(contact.whatsapp)}</div>
            <div class="contact-card-sub">Instant message on WhatsApp</div>
          </a>
        `);
      }

      contactCardsGrid.innerHTML = cards.join("");

      const copyEmailCard = document.getElementById("copy-email-card");
      if (copyEmailCard) {
        copyEmailCard.addEventListener("click", () => {
          if (navigator.clipboard) {
            navigator.clipboard.writeText(email).then(() => notifyToast("Email copied: " + email));
          } else {
            window.location.href = "mailto:" + email;
          }
        });
      }
    }

    const socialBar = document.getElementById("social-bar");
    if (socialBar) {
      const pills = [];
      if (contact.email) {
        pills.push(`<a href="mailto:${esc(contact.email)}" class="social-pill">Send Email ↗</a>`);
      }
      (contact.socials || []).forEach((s) => {
        if (!s || !s.url) return;
        const isExt = /^https?:\/\//i.test(s.url);
        const attrs = isExt ? ' target="_blank" rel="noopener noreferrer"' : "";
        const label = /\u2197$/.test(s.label || "") ? s.label : (s.label || "Link") + " ↗";
        pills.push(`<a href="${esc(s.url)}" class="social-pill"${attrs}>${esc(label)}</a>`);
      });
      socialBar.innerHTML = pills.join("");
    }

    const footLeft = document.getElementById("footer-left");
    if (footLeft && contact.footerLeft) footLeft.textContent = contact.footerLeft;

    const footRight = document.getElementById("footer-right");
    if (footRight && contact.footerRight) footRight.textContent = contact.footerRight;

    bindWorkCards();
    bindHoverTargets();
    if (revealObserver) {
      document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));
    }
  }

  /* ------------------------------------------------------------------------
     2. BIND WORK CARD VISUALS, SPOTLIGHT & SLIDE-OVER DRAWER
     ------------------------------------------------------------------------ */
  function bindWorkCards() {
    activeCanvases = [];
    const works = activeData.works || [];

    document.querySelectorAll(".work-card").forEach((card) => {
      const id = card.getAttribute("data-work-id");
      const work = works.find((w) => w.id === id);
      const holder = card.querySelector(".work-visual");

      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", e.clientX - r.left + "px");
        card.style.setProperty("--my", e.clientY - r.top + "px");
      });

      if (!work || !holder) return;

      card.addEventListener("click", () => openDrawer(work));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openDrawer(work);
        }
      });

      if (work.video) {
        const vid = document.createElement("video");
        vid.src = work.video;
        vid.autoplay = true;
        vid.muted = true;
        vid.loop = true;
        vid.playsInline = true;
        holder.innerHTML = "";
        holder.appendChild(vid);
        return;
      }

      if (work.image) {
        const img = document.createElement("img");
        img.src = work.image;
        img.alt = work.title;
        img.loading = "lazy";
        holder.innerHTML = "";
        holder.appendChild(img);
        return;
      }

      const canvas = holder.querySelector("canvas");
      if (canvas) {
        const entry = {
          canvas,
          ctx: canvas.getContext("2d"),
          type: work.visualType || "minimalGrid",
          hovered: false,
          phase: 0,
          speed: 0.65
        };
        activeCanvases.push(entry);
        card.addEventListener("mouseenter", () => { entry.hovered = true; });
        card.addEventListener("mouseleave", () => { entry.hovered = false; });
      }
    });
  }

  function openDrawer(work) {
    const drawer = document.getElementById("project-drawer");
    const backdrop = document.getElementById("modal-backdrop");
    if (!drawer || !work) return;

    document.getElementById("drawer-meta").textContent = `${work.number || "01"} — ${work.category || work.subtitle || ""}`;
    document.getElementById("drawer-title").textContent = work.title || "";
    document.getElementById("drawer-desc").textContent = work.summary || work.cardDescription || "";

    const list = document.getElementById("drawer-points");
    list.innerHTML = "";
    (work.details || []).forEach((pt) => {
      if (!pt) return;
      const li = document.createElement("li");
      li.textContent = pt;
      list.appendChild(li);
    });

    const tags = document.getElementById("drawer-tags");
    tags.innerHTML = "";
    (work.tags || []).forEach((t) => {
      if (!t) return;
      const sp = document.createElement("span");
      sp.textContent = t;
      tags.appendChild(sp);
    });

    const link = document.getElementById("drawer-link");
    if (link) {
      if (work.link) {
        link.href = work.link;
        link.textContent = work.linkLabel || "View Project ↗";
        link.style.display = "inline-flex";
      } else {
        link.style.display = "none";
      }
    }

    drawer.classList.add("is-open");
    backdrop.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
  }

  function initDrawerEvents() {
    const drawer = document.getElementById("project-drawer");
    const backdrop = document.getElementById("modal-backdrop");
    const closeBtn = document.getElementById("drawer-close-btn");
    const close = () => {
      if (!drawer) return;
      drawer.classList.remove("is-open");
      backdrop.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
    };
    if (closeBtn) closeBtn.addEventListener("click", close);
    if (backdrop) backdrop.addEventListener("click", close);
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });
  }

  /* ------------------------------------------------------------------------
     3. GENERATIVE CARD SCHEMATIC LOOP (Continuous Phase Integration — Zero Jumps)
     ------------------------------------------------------------------------ */
  function startCanvasLoop() {
    let lastNow = performance.now();

    function render(now) {
      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;

      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      const strokeMain = isLight ? "rgba(17,17,20,0.5)" : "rgba(245,244,240,0.48)";
      const strokeFaint = isLight ? "rgba(17,17,20,0.14)" : "rgba(245,244,240,0.12)";
      const accent = isLight ? "#e03f1b" : "#ff5530";

      activeCanvases.forEach((item) => {
        const { canvas, ctx, type, hovered } = item;
        const targetSpeed = hovered ? 1.65 : 0.65;
        item.speed += (targetSpeed - item.speed) * 0.08;
        item.phase += dt * item.speed;

        const rect = canvas.getBoundingClientRect();
        if (rect.bottom < -50 || rect.top > window.innerHeight + 50) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = rect.width || 420;
        const h = rect.height || 260;
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        const time = item.phase;

        if (type === "storyEngine") {
          const padX = w * 0.12;
          const frameW = w * 0.2;
          const frameH = h * 0.34;
          const fy = h * 0.44;
          const xs = [padX, w * 0.5 - frameW / 2, w - padX - frameW];
          const labels = ["CHAR", "SCENE", "VIDEO"];

          ctx.strokeStyle = strokeFaint;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(xs[0] + frameW, fy + frameH / 2);
          ctx.lineTo(xs[1], fy + frameH / 2);
          ctx.moveTo(xs[1] + frameW, fy + frameH / 2);
          ctx.lineTo(xs[2], fy + frameH / 2);
          ctx.stroke();

          const pulsePos = (time * 0.55) % 1;
          const pulseX = xs[0] + pulsePos * (xs[2] + frameW - xs[0]);
          ctx.fillStyle = accent;
          ctx.beginPath();
          ctx.arc(pulseX, fy + frameH / 2, 3.2, 0, Math.PI * 2);
          ctx.fill();

          const activeFrame = Math.floor(time * 1.1) % 3;
          xs.forEach((fx, idx) => {
            ctx.strokeStyle = idx === activeFrame ? accent : strokeMain;
            ctx.lineWidth = idx === activeFrame ? 1.5 : 1;
            ctx.strokeRect(fx, fy, frameW, frameH);
            ctx.fillStyle = strokeMain;
            ctx.font = "9px monospace";
            ctx.fillText(labels[idx], fx + 8, fy + 15);
          });

          ctx.strokeStyle = accent;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          for (let i = 0; i <= 32; i++) {
            const p = i / 32;
            const tx = padX + p * (w - padX * 2);
            const ty = h * 0.3 - Math.pow(p, 1.8) * (h * 0.16) + Math.sin(p * 8 - time * 2) * 2.5;
            if (i === 0) ctx.moveTo(tx, ty);
            else ctx.lineTo(tx, ty);
          }
          ctx.stroke();
        } else if (type === "waveforms") {
          for (let i = 0; i < 42; i++) {
            const x = w * 0.14 + (i / 41) * (w * 0.72);
            const amp = 8 + Math.abs(Math.sin(i * 0.32 + time * 1.8)) * (h * 0.22);
            ctx.strokeStyle = i === 20 ? accent : strokeMain;
            ctx.lineWidth = i === 20 ? 2 : 1.2;
            ctx.beginPath();
            ctx.moveTo(x, h / 2 - amp / 2);
            ctx.lineTo(x, h / 2 + amp / 2);
            ctx.stroke();
          }
        } else if (type === "nodes") {
          const pts = [
            [0.22, 0.35], [0.22, 0.65],
            [0.5, 0.26], [0.5, 0.5], [0.5, 0.74],
            [0.78, 0.4], [0.78, 0.6]
          ].map(([px, py], i) => [w * px, h * py + Math.sin(time * 1.5 + i) * 4]);
          [[0,2],[0,3],[1,3],[1,4],[2,5],[3,5],[3,6],[4,6]].forEach(([a, b]) => {
            ctx.strokeStyle = strokeFaint;
            ctx.beginPath();
            ctx.moveTo(pts[a][0], pts[a][1]);
            ctx.lineTo(pts[b][0], pts[b][1]);
            ctx.stroke();
          });
          pts.forEach(([x, y], idx) => {
            ctx.fillStyle = idx === 3 ? accent : strokeMain;
            ctx.beginPath();
            ctx.arc(x, y, idx === 3 ? 4 : 2.6, 0, Math.PI * 2);
            ctx.fill();
          });
        } else if (type === "geometry") {
          const cx = w / 2, cy = h / 2;
          const r = Math.min(w, h) * 0.25;
          ctx.strokeStyle = strokeFaint;
          ctx.strokeRect(cx - r * 1.35, cy - r * 0.9, r * 2.7, r * 1.8);
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(time * 0.35);
          ctx.strokeStyle = strokeMain;
          ctx.strokeRect(-r * 0.55, -r * 0.55, r * 1.1, r * 1.1);
          ctx.restore();
          ctx.fillStyle = accent;
          ctx.beginPath();
          ctx.arc(cx, cy, 3, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === "flow") {
          const xs = [0.24, 0.5, 0.76].map((k) => w * k);
          const cy = h / 2;
          ctx.strokeStyle = strokeFaint;
          ctx.beginPath();
          ctx.moveTo(xs[0], cy);
          ctx.lineTo(xs[2], cy);
          ctx.stroke();
          const active = Math.floor(time) % 3;
          xs.forEach((x, i) => {
            ctx.strokeStyle = i === active ? accent : strokeMain;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(x, cy, 18, 0, Math.PI * 2);
            ctx.stroke();
          });
        } else if (type === "pulse") {
          const cx = w / 2, cy = h / 2;
          for (let i = 0; i < 3; i++) {
            const prog = (time * 0.45 + i / 3) % 1;
            const rad = 12 + prog * Math.min(w, h) * 0.32;
            ctx.strokeStyle = i === 0 ? accent : strokeMain;
            ctx.globalAlpha = 1 - prog;
            ctx.beginPath();
            ctx.arc(cx, cy, rad, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        } else {
          const padX = w * 0.2, padY = h * 0.22;
          const bw = w * 0.6, bh = h * 0.56;
          const split = 0.38 + Math.sin(time) * 0.06;
          ctx.strokeStyle = strokeMain;
          ctx.strokeRect(padX, padY, bw * split - 4, bh);
          ctx.strokeStyle = strokeFaint;
          ctx.strokeRect(padX + bw * split + 4, padY, bw * (1 - split) - 4, bh);
          ctx.fillStyle = accent;
          ctx.fillRect(padX + 10, padY + 10, 14, 3);
        }
      });

      requestAnimationFrame(render);
    }
    requestAnimationFrame(render);
  }

  /* ------------------------------------------------------------------------
     4. CURSOR, SCROLL, THEME & ADMIN SHORTCUTS
     ------------------------------------------------------------------------ */
  function bindHoverTargets() {
    document.querySelectorAll("a, button, .work-card, .contact-action-card").forEach((el) => {
      if (el.dataset.hoverBound) return;
      el.dataset.hoverBound = "1";
      el.addEventListener("mouseenter", () => document.body.classList.add("is-hovering"));
      el.addEventListener("mouseleave", () => document.body.classList.remove("is-hovering"));
    });
  }

  function initCursorAndScroll(bg3d) {
    const cursor = document.getElementById("cursor-follower");
    if (cursor && !window.matchMedia("(pointer: coarse)").matches) {
      let mx = -40, my = -40, cx = -40, cy = -40;
      window.addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
      const tick = () => {
        cx += (mx - cx) * 0.18;
        cy += (my - cy) * 0.18;
        cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }

    document.querySelectorAll(".magnetic").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.18;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
        el.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      el.addEventListener("mouseleave", () => {
        el.style.transform = "translate(0, 0)";
      });
    });

    const bar = document.getElementById("scroll-line");
    window.addEventListener("scroll", () => {
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      if (bar) bar.style.width = Math.min(100, Math.max(0, (window.scrollY / max) * 100)) + "%";
    }, { passive: true });

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("is-visible");
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

    const navLinks = document.querySelectorAll(".nav-menu a");
    const secObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            if (bg3d && bg3d.setSection) bg3d.setSection(id);
            navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + id));
          }
        });
      },
      { threshold: 0.28 }
    );
    document.querySelectorAll("section[id], footer[id], main[id]").forEach((s) => secObs.observe(s));
  }

  function initUtilities(bg3d) {
    const themeBtn = document.getElementById("theme-switch");
    if (themeBtn) {
      const savedTheme = localStorage.getItem("ms_portfolio_theme");
      if (savedTheme === "light" || savedTheme === "dark") {
        document.documentElement.setAttribute("data-theme", savedTheme);
        if (bg3d) bg3d.applyTheme(savedTheme);
      }
      themeBtn.addEventListener("click", () => {
        const cur = document.documentElement.getAttribute("data-theme") || "dark";
        const next = cur === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        try { localStorage.setItem("ms_portfolio_theme", next); } catch (_) {}
        if (bg3d) bg3d.applyTheme(next);
      });
    }

    // Desktop shortcut: Shift + E -> Content Studio
    window.addEventListener("keydown", (e) => {
      if (e.shiftKey && (e.key === "E" || e.key === "e") && !/INPUT|TEXTAREA/.test((e.target || {}).tagName || "")) {
        window.location.href = "./admin.html";
      }
    });

    // Mobile / Android APK gesture: Hold top-left brand name 0.7s OR triple-tap it -> Content Studio
    const brandTrigger = document.querySelector(".nav-name");
    if (brandTrigger) {
      let pressTimer = null;
      let tapCount = 0;
      let tapReset = null;

      brandTrigger.addEventListener("touchstart", () => {
        pressTimer = setTimeout(() => {
          window.location.href = "./admin.html";
        }, 700);
      }, { passive: true });

      brandTrigger.addEventListener("touchend", () => clearTimeout(pressTimer));
      brandTrigger.addEventListener("touchmove", () => clearTimeout(pressTimer));

      brandTrigger.addEventListener("click", () => {
        tapCount++;
        clearTimeout(tapReset);
        if (tapCount >= 3) {
          tapCount = 0;
          window.location.href = "./admin.html";
        } else {
          tapReset = setTimeout(() => { tapCount = 0; }, 600);
        }
      });
    }

    window.addEventListener("storage", (e) => {
      if (e.key === "ms_portfolio_updated_at" && window.PortfolioStore) {
        window.PortfolioStore.load().then(renderContent);
      }
    });

    if ("serviceWorker" in navigator && /^https?:/.test(window.location.protocol)) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
  }

  document.addEventListener("DOMContentLoaded", async () => {
    requestAnimationFrame(() => {
      setTimeout(() => document.body.classList.add("is-loaded"), 50);
      setTimeout(() => document.body.classList.add("is-settled"), 1350);
    });

    const bg3d = window.AmbientBackground3D ? new window.AmbientBackground3D("ambient-3d") : null;
    initDrawerEvents();
    initCursorAndScroll(bg3d);
    initUtilities(bg3d);
    startCanvasLoop();

    if (window.PortfolioStore) {
      const loaded = await window.PortfolioStore.load();
      renderContent(loaded);
    } else {
      renderContent(window.PORTFOLIO_CONFIG);
    }
  });
})();
