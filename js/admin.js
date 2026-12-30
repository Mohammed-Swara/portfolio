/**
 * MOHAMMED SWARA — CONTENT STUDIO CONTROLLER (`admin.html`)
 * =========================================================
 */

(function () {
  "use strict";

  let state = null;

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function notify(msg) {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("is-shown");
    clearTimeout(notify._timer);
    notify._timer = setTimeout(() => t.classList.remove("is-shown"), 2600);
  }

  function markDirty(dirty) {
    const badge = document.getElementById("save-state");
    if (!badge) return;
    badge.textContent = dirty ? "Unsaved changes" : "All changes saved";
    badge.classList.toggle("is-dirty", dirty);
  }

  function compressImageFile(file, maxDim, quality) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w > h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL("image/jpeg", quality || 0.86));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = reject;
      r.readAsDataURL(file);
    });
  }

  /* ------------------------------------------------------------------------
     SIMPLE FIELDS BINDING
     ------------------------------------------------------------------------ */
  function bindSimpleFields() {
    const p = (state.profile = state.profile || {});
    const ab = (state.about = state.about || {});
    const ws = (state.worksSection = state.worksSection || {});
    const es = (state.experienceSection = state.experienceSection || {});
    const ct = (state.contact = state.contact || {});

    const mappings = [
      ["f-name", p, "name"],
      ["f-availability", p, "availability"],
      ["f-roleHeadline", p, "roleHeadline"],
      ["f-bio", p, "bio"],
      ["f-primaryCtaText", p, "primaryCtaText"],
      ["f-secondaryCtaText", p, "secondaryCtaText"],
      ["f-cvButtonText", p, "cvButtonText"],
      ["f-portraitFit", p, "portraitFit"],
      ["f-portraitMonogram", p, "portraitMonogram"],
      ["f-portraitCaptionTopRight", p, "portraitCaptionTopRight"],
      ["f-portraitCaptionBottomLeft", p, "portraitCaptionBottomLeft"],
      ["f-portraitCaptionBottomRight", p, "portraitCaptionBottomRight"],
      ["f-aboutLabel", ab, "sectionLabel"],
      ["f-aboutLead", ab, "lead"],
      ["f-aboutStory", ab, "story"],
      ["f-worksLabel", ws, "sectionLabel"],
      ["f-worksHeading", ws, "heading"],
      ["f-expLabel", es, "sectionLabel"],
      ["f-expHeading", es, "heading"],
      ["f-contactLabel", ct, "sectionLabel"],
      ["f-contactHeading", ct, "heading"],
      ["f-contactEmail", ct, "email"],
      ["f-contactPhone", ct, "phone"],
      ["f-contactWhatsapp", ct, "whatsapp"],
      ["f-contactLocation", ct, "location"],
      ["f-footerLeft", ct, "footerLeft"],
      ["f-footerRight", ct, "footerRight"]
    ];

    mappings.forEach(([id, obj, key]) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.value = obj[key] || (key === "portraitFit" ? "cover" : "");
      const handler = () => {
        obj[key] = el.value;
        if (id === "f-portraitMonogram" || id === "f-portraitFit") updatePortraitPreview();
        markDirty(true);
      };
      el.oninput = handler;
      el.onchange = handler;
    });

    // Show/Hide Opening Page Photo Card Toggle
    const showPortraitChk = document.getElementById("f-showPortrait");
    if (showPortraitChk) {
      showPortraitChk.checked = Boolean(p.showPortrait);
      showPortraitChk.onchange = () => {
        p.showPortrait = showPortraitChk.checked;
        markDirty(true);
      };
    }

    // Keep URL inputs clean (don't dump 80KB base64 strings into single-line inputs)
    const portraitUrlInp = document.getElementById("f-portraitUrl");
    if (portraitUrlInp) {
      portraitUrlInp.value = /^data:/i.test(p.portraitUrl || "") ? "" : (p.portraitUrl || "");
      portraitUrlInp.oninput = () => {
        p.portraitUrl = portraitUrlInp.value.trim();
        if (p.portraitUrl && showPortraitChk && !showPortraitChk.checked) {
          p.showPortrait = true;
          showPortraitChk.checked = true;
        }
        updatePortraitPreview();
        markDirty(true);
      };
    }

    const cvUrlInp = document.getElementById("f-cvUrl");
    if (cvUrlInp) {
      cvUrlInp.value = /^data:/i.test(p.cvUrl || "") ? "[Uploaded PDF Attached]" : (p.cvUrl || "");
      cvUrlInp.oninput = () => {
        if (cvUrlInp.value !== "[Uploaded PDF Attached]") {
          p.cvUrl = cvUrlInp.value.trim();
          markDirty(true);
        }
      };
    }

    // Opening Page Bottom 3-Column Highlight Strip Editor
    const hlWrap = document.getElementById("hero-highlights-editor");
    if (hlWrap) {
      if (!Array.isArray(p.heroHighlights) || !p.heroHighlights.length) {
        p.heroHighlights = [
          { kicker: "01 // Engineering", text: "BEng Electronic & Software · Python, JS & Linux" },
          { kicker: "02 // AI & Motion", text: "Creator of Trendly · Broadcast & AI 3D Video at Yariga" },
          { kicker: "03 // Operations", text: "Workflow SOPs, Product QA & Cross-Team Liaison" }
        ];
      }
      hlWrap.innerHTML = p.heroHighlights
        .map(
          (h, idx) => `
          <div class="repeater-item" data-idx="${idx}">
            <div class="field-grid">
              <div class="field">
                <label>Column ${idx + 1} Kicker</label>
                <input type="text" data-k="kicker" value="${esc(h.kicker || "")}" />
              </div>
              <div class="field">
                <label>Column ${idx + 1} Summary</label>
                <input type="text" data-k="text" value="${esc(h.text || "")}" />
              </div>
            </div>
          </div>`
        )
        .join("");
      bindRepeaterEvents(hlWrap, p.heroHighlights, bindSimpleFields);
    }

    updatePortraitPreview();
  }

  function updatePortraitPreview() {
    const box = document.getElementById("admin-portrait-preview");
    const statusPill = document.getElementById("portrait-status-pill");
    if (!box) return;
    const url = state.profile && state.profile.portraitUrl;
    const fit = (state.profile && state.profile.portraitFit) || "cover";
    if (url) {
      box.innerHTML = `<img src="${esc(url)}" alt="Portrait preview" style="object-fit:${esc(fit)};" />`;
      if (statusPill) {
        statusPill.textContent = /^data:/i.test(url) ? "✓ Uploaded photo attached" : "✓ Linked photo active";
      }
    } else {
      box.textContent = (state.profile && state.profile.portraitMonogram) || "M.S.";
      if (statusPill) statusPill.textContent = "";
    }
  }

  /* ------------------------------------------------------------------------
     REPEATERS
     ------------------------------------------------------------------------ */
  function moveItem(arr, idx, dir) {
    const target = idx + dir;
    if (target < 0 || target >= arr.length) return;
    const tmp = arr[idx];
    arr[idx] = arr[target];
    arr[target] = tmp;
    markDirty(true);
  }

  function renderCapabilities() {
    const list = (state.about.capabilities = state.about.capabilities || []);
    const wrap = document.getElementById("capabilities-editor-list");
    if (!wrap) return;

    wrap.innerHTML = list
      .map(
        (c, i) => `
      <div class="repeater-item" data-idx="${i}">
        <div class="repeater-bar">
          <div class="repeater-title">${esc(c.number || String(i + 1).padStart(2, "0"))} — ${esc(c.title || "Capability")}</div>
          <div class="repeater-controls">
            <button type="button" class="btn btn-sm" data-act="up">↑</button>
            <button type="button" class="btn btn-sm" data-act="down">↓</button>
            <button type="button" class="btn btn-sm btn-danger" data-act="del">Delete</button>
          </div>
        </div>
        <div class="field-grid">
          <div class="field">
            <label>Number</label>
            <input type="text" data-k="number" value="${esc(c.number || "")}" />
          </div>
          <div class="field">
            <label>Title</label>
            <input type="text" data-k="title" value="${esc(c.title || "")}" />
          </div>
          <div class="field full">
            <label>Description</label>
            <textarea data-k="description">${esc(c.description || "")}</textarea>
          </div>
          <div class="field full">
            <label>Tools &amp; Skills Line</label>
            <input type="text" data-k="tools" value="${esc(c.tools || "")}" />
          </div>
        </div>
      </div>`
      )
      .join("");

    bindRepeaterEvents(wrap, list, renderCapabilities);
  }

  function renderWorks() {
    const list = (state.works = state.works || []);
    const wrap = document.getElementById("works-editor-list");
    if (!wrap) return;

    list.forEach((w, i) => {
      w.number = String(i + 1).padStart(2, "0");
    });

    wrap.innerHTML = list
      .map((w, i) => {
        const isUploadedImg = /^data:/i.test(w.image || "");
        const displayImgVal = isUploadedImg ? "[Uploaded Image Attached]" : (w.image || "");
        return `
      <div class="repeater-item" data-idx="${i}">
        <div class="repeater-bar">
          <div class="repeater-title">
            <span>${esc(w.number)} — ${esc(w.title || "Untitled Project")}</span>
            ${w.featured ? '<span class="badge-featured">Featured Full-Width</span>' : ""}
          </div>
          <div class="repeater-controls">
            <button type="button" class="btn btn-sm" data-act="up" title="Move up">↑</button>
            <button type="button" class="btn btn-sm" data-act="down" title="Move down">↓</button>
            <button type="button" class="btn btn-sm btn-danger" data-act="del">Delete</button>
          </div>
        </div>

        <div class="field-grid">
          <div class="field">
            <label>Project Title</label>
            <input type="text" data-k="title" value="${esc(w.title || "")}" />
          </div>
          <div class="field">
            <label>Category Subtitle</label>
            <input type="text" data-k="category" value="${esc(w.category || w.subtitle || "")}" />
          </div>
          <div class="field">
            <label>Year</label>
            <input type="text" data-k="year" value="${esc(w.year || "2026")}" />
          </div>
          <div class="field" style="justify-content: flex-end;">
            <label class="checkbox-row">
              <input type="checkbox" data-k-bool="featured" ${w.featured ? "checked" : ""} />
              <span>Feature Full-Width at Top</span>
            </label>
          </div>

          <div class="field full">
            <label>Card Short Description (Shown on Grid)</label>
            <textarea data-k="cardDescription" style="min-height: 68px;">${esc(w.cardDescription || w.summary || "")}</textarea>
          </div>

          <div class="field full">
            <label>Drawer Full Overview Summary</label>
            <textarea data-k="summary" style="min-height: 76px;">${esc(w.summary || "")}</textarea>
          </div>

          <div class="field full">
            <label>Key Highlights / Bullet Points (One per line)</label>
            <textarea data-k-lines="details" style="min-height: 92px;">${esc((w.details || []).join("\n"))}</textarea>
          </div>

          <div class="field full">
            <label>Tags / Feature Pills (Comma separated)</label>
            <input type="text" data-k-csv="tags" value="${esc((w.tags || []).join(", "))}" />
          </div>

          <div class="field">
            <label>Project Thumbnail Image</label>
            <div style="display: flex; gap: 0.45rem;">
              <input type="text" data-work-img-url="${i}" value="${esc(displayImgVal)}" placeholder="Empty = animated schematic" />
              <span class="btn btn-sm" style="white-space: nowrap;">
                Upload
                <input type="file" class="file-overlay-input" data-work-img="${i}" accept="image/*" />
              </span>
              ${w.image ? `<button type="button" class="btn btn-sm btn-danger" data-clear-work-img="${i}">✕</button>` : ""}
            </div>
          </div>

          <div class="field">
            <label>Optional Loop Video URL (.mp4 / .webm)</label>
            <input type="text" data-k="video" value="${esc(w.video || "")}" placeholder="Optional silent preview video URL" />
          </div>

          <div class="field">
            <label>External Link URL (GitHub / Live App / Reel)</label>
            <input type="text" data-k="link" value="${esc(w.link || "")}" placeholder="https://..." />
          </div>

          <div class="field">
            <label>External Link Button Label</label>
            <input type="text" data-k="linkLabel" value="${esc(w.linkLabel || "View Project ↗")}" />
          </div>
        </div>
      </div>`;
      })
      .join("");

    bindRepeaterEvents(wrap, list, renderWorks);

    wrap.querySelectorAll("[data-work-img-url]").forEach((inp) => {
      inp.addEventListener("input", () => {
        const idx = Number(inp.getAttribute("data-work-img-url"));
        if (inp.value !== "[Uploaded Image Attached]") {
          list[idx].image = inp.value.trim();
          markDirty(true);
        }
      });
    });

    wrap.querySelectorAll("[data-clear-work-img]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-clear-work-img"));
        list[idx].image = "";
        markDirty(true);
        renderWorks();
      });
    });

    wrap.querySelectorAll("[data-work-img]").forEach((inp) => {
      inp.addEventListener("change", async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const idx = Number(inp.getAttribute("data-work-img"));
        try {
          const dataUrl = await compressImageFile(file, 1200, 0.85);
          list[idx].image = dataUrl;
          markDirty(true);
          renderWorks();
          notify("Project image uploaded");
        } catch (_) {
          notify("Could not process image");
        }
      });
    });
  }

  function renderExperience() {
    const list = (state.experience = state.experience || []);
    const wrap = document.getElementById("exp-editor-list");
    if (!wrap) return;

    wrap.innerHTML = list
      .map(
        (e, i) => `
      <div class="repeater-item" data-idx="${i}">
        <div class="repeater-bar">
          <div class="repeater-title">${esc(e.role || "Role")} — ${esc(e.company || "Company")}</div>
          <div class="repeater-controls">
            <button type="button" class="btn btn-sm" data-act="up">↑</button>
            <button type="button" class="btn btn-sm" data-act="down">↓</button>
            <button type="button" class="btn btn-sm btn-danger" data-act="del">Delete</button>
          </div>
        </div>
        <div class="field-grid">
          <div class="field">
            <label>Role / Job Title</label>
            <input type="text" data-k="role" value="${esc(e.role || "")}" />
          </div>
          <div class="field">
            <label>Company / Organization</label>
            <input type="text" data-k="company" value="${esc(e.company || "")}" />
          </div>
          <div class="field">
            <label>Date Period</label>
            <input type="text" data-k="period" value="${esc(e.period || "")}" />
          </div>
          <div class="field full">
            <label>Summary Description</label>
            <textarea data-k="description">${esc(e.description || "")}</textarea>
          </div>
        </div>
      </div>`
      )
      .join("");

    bindRepeaterEvents(wrap, list, renderExperience);
  }

  function renderFoundations() {
    const f = (state.foundations = state.foundations || {});
    f.education = f.education || [];
    f.languages = f.languages || [];
    f.certifications = f.certifications || [];

    const langWrap = document.getElementById("lang-editor-list");
    if (langWrap) {
      langWrap.innerHTML = f.languages
        .map(
          (l, i) => `
        <div class="repeater-item" data-idx="${i}">
          <div class="repeater-bar">
            <div class="repeater-title">${esc(l.name || "Language")} (${esc(l.badge || "")})</div>
            <div class="repeater-controls">
              <button type="button" class="btn btn-sm" data-act="up">↑</button>
              <button type="button" class="btn btn-sm" data-act="down">↓</button>
              <button type="button" class="btn btn-sm btn-danger" data-act="del">Delete</button>
            </div>
          </div>
          <div class="field-grid">
            <div class="field">
              <label>Language Name</label>
              <input type="text" data-k="name" value="${esc(l.name || "")}" placeholder="English" />
            </div>
            <div class="field">
              <label>Level Tag (Top-Right)</label>
              <input type="text" data-k="badge" value="${esc(l.badge || "")}" placeholder="NATIVE / C1 / B2 / A2" />
            </div>
            <div class="field">
              <label>Subtitle</label>
              <input type="text" data-k="level" value="${esc(l.level || "")}" placeholder="Advanced Professional" />
            </div>
            <div class="field">
              <label>Bottom Line Bar % (5–100)</label>
              <input type="number" min="5" max="100" data-k-num="percent" value="${Number(l.percent) || 80}" />
            </div>
          </div>
        </div>`
        )
        .join("");
      bindRepeaterEvents(langWrap, f.languages, renderFoundations);
    }

    const eduWrap = document.getElementById("edu-editor-list");
    if (eduWrap) {
      eduWrap.innerHTML = f.education
        .map(
          (ed, i) => `
        <div class="repeater-item" data-idx="${i}">
          <div class="repeater-bar">
            <div class="repeater-title">${esc(ed.degree || "Degree")}</div>
            <div class="repeater-controls">
              <button type="button" class="btn btn-sm btn-danger" data-act="del">Delete</button>
            </div>
          </div>
          <div class="field-grid">
            <div class="field">
              <label>Degree</label>
              <input type="text" data-k="degree" value="${esc(ed.degree || "")}" />
            </div>
            <div class="field">
              <label>University &amp; Years</label>
              <input type="text" data-k="school" value="${esc(ed.school || "")}" />
            </div>
          </div>
        </div>`
        )
        .join("");
      bindRepeaterEvents(eduWrap, f.education, renderFoundations);
    }

    const certWrap = document.getElementById("cert-editor-list");
    if (certWrap) {
      certWrap.innerHTML = f.certifications
        .map(
          (c, i) => `
        <div class="repeater-item" data-idx="${i}">
          <div class="repeater-bar">
            <div class="repeater-title">${esc(c.name || "Certification")}</div>
            <div class="repeater-controls">
              <button type="button" class="btn btn-sm" data-act="up">↑</button>
              <button type="button" class="btn btn-sm" data-act="down">↓</button>
              <button type="button" class="btn btn-sm btn-danger" data-act="del">✕</button>
            </div>
          </div>
          <div class="field-grid">
            <div class="field">
              <label>Certification / Organization</label>
              <input type="text" data-k="name" value="${esc(c.name || "")}" />
            </div>
            <div class="field">
              <label>Issuer / Year</label>
              <input type="text" data-k="issuer" value="${esc(c.issuer || "")}" />
            </div>
            <div class="field">
              <label>Badge Tag (Optional)</label>
              <input type="text" data-k="tag" value="${esc(c.tag || "")}" placeholder="AI / ICT / MEDIA" />
            </div>
          </div>
        </div>`
        )
        .join("");
      bindRepeaterEvents(certWrap, f.certifications, renderFoundations);
    }
  }

  function renderSocials() {
    const list = (state.contact.socials = state.contact.socials || []);
    const wrap = document.getElementById("socials-editor-list");
    if (!wrap) return;

    wrap.innerHTML = list
      .map(
        (s, i) => `
      <div class="repeater-item" data-idx="${i}">
        <div class="field-grid" style="align-items: end;">
          <div class="field">
            <label>Platform Name</label>
            <input type="text" data-k="label" value="${esc(s.label || "")}" placeholder="LinkedIn / Instagram / GitHub" />
          </div>
          <div class="field">
            <label>Profile URL</label>
            <div style="display: flex; gap: 0.45rem;">
              <input type="url" data-k="url" value="${esc(s.url || "")}" placeholder="https://..." />
              <button type="button" class="btn btn-sm" data-act="up">↑</button>
              <button type="button" class="btn btn-sm" data-act="down">↓</button>
              <button type="button" class="btn btn-sm btn-danger" data-act="del">✕</button>
            </div>
          </div>
        </div>
      </div>`
      )
      .join("");

    bindRepeaterEvents(wrap, list, renderSocials);
  }

  function bindRepeaterEvents(container, list, rerender) {
    container.querySelectorAll(".repeater-item").forEach((box) => {
      const idx = Number(box.getAttribute("data-idx"));
      const item = list[idx];
      if (!item) return;

      box.querySelectorAll("[data-k]").forEach((inp) => {
        inp.addEventListener("input", () => {
          item[inp.getAttribute("data-k")] = inp.value;
          markDirty(true);
        });
      });

      box.querySelectorAll("[data-k-num]").forEach((inp) => {
        inp.addEventListener("input", () => {
          item[inp.getAttribute("data-k-num")] = Math.max(5, Math.min(100, Number(inp.value) || 0));
          markDirty(true);
        });
      });

      box.querySelectorAll("[data-k-bool]").forEach((chk) => {
        chk.addEventListener("change", () => {
          item[chk.getAttribute("data-k-bool")] = chk.checked;
          markDirty(true);
          rerender();
        });
      });

      box.querySelectorAll("[data-k-lines]").forEach((ta) => {
        ta.addEventListener("input", () => {
          item[ta.getAttribute("data-k-lines")] = ta.value
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean);
          markDirty(true);
        });
      });

      box.querySelectorAll("[data-k-csv]").forEach((inp) => {
        inp.addEventListener("input", () => {
          item[inp.getAttribute("data-k-csv")] = inp.value
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
          markDirty(true);
        });
      });

      box.querySelectorAll("[data-act]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const act = btn.getAttribute("data-act");
          if (act === "up") moveItem(list, idx, -1);
          else if (act === "down") moveItem(list, idx, 1);
          else if (act === "del") {
            list.splice(idx, 1);
            markDirty(true);
          }
          rerender();
        });
      });
    });
  }

  function renderAll() {
    bindSimpleFields();
    renderCapabilities();
    renderWorks();
    renderExperience();
    renderFoundations();
    renderSocials();
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  document.addEventListener("DOMContentLoaded", async () => {
    state = await window.PortfolioStore.load();
    renderAll();

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab");
        document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
        document.querySelectorAll(".tab-pane").forEach((p) => p.classList.toggle("is-active", p.id === target));
      });
    });

    // Portrait Photo Upload
    const portraitInp = document.getElementById("portrait-file-input");
    if (portraitInp) {
      portraitInp.addEventListener("change", async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const dataUrl = await compressImageFile(file, 1100, 0.88);
          state.profile.portraitUrl = dataUrl;
          state.profile.showPortrait = true;
          const showChk = document.getElementById("f-showPortrait");
          if (showChk) showChk.checked = true;
          const urlBox = document.getElementById("f-portraitUrl");
          if (urlBox) urlBox.value = "";
          updatePortraitPreview();
          markDirty(true);
          notify("Profile photo attached & Photo Card turned ON — tap Save Changes!");
        } catch (_) {
          notify("Could not process image file");
        }
      });
    }

    const removePortraitBtn = document.getElementById("remove-portrait-btn");
    if (removePortraitBtn) {
      removePortraitBtn.addEventListener("click", () => {
        state.profile.portraitUrl = "";
        const urlBox = document.getElementById("f-portraitUrl");
        if (urlBox) urlBox.value = "";
        updatePortraitPreview();
        markDirty(true);
      });
    }

    // CV PDF Upload
    const cvInp = document.getElementById("cv-file-input");
    if (cvInp) {
      cvInp.addEventListener("change", async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const dataUrl = await readFileAsDataURL(file);
          state.profile.cvUrl = dataUrl;
          const cvBox = document.getElementById("f-cvUrl");
          if (cvBox) cvBox.value = "[Uploaded PDF Attached]";
          markDirty(true);
          notify("CV PDF attached — tap Save Changes!");
        } catch (_) {
          notify("Could not attach PDF");
        }
      });
    }

    // Add item handlers
    document.getElementById("add-cap-btn").addEventListener("click", () => {
      state.about.capabilities.push({
        id: "cap-" + Date.now(),
        number: String(state.about.capabilities.length + 1).padStart(2, "0"),
        title: "New Capability",
        description: "",
        tools: ""
      });
      markDirty(true);
      renderCapabilities();
    });

    document.getElementById("add-work-btn").addEventListener("click", () => {
      state.works.unshift({
        id: "work-" + Date.now(),
        number: "01",
        title: "New Project",
        category: "Software & Media",
        year: "2026",
        featured: false,
        image: "",
        video: "",
        visualType: "minimalGrid",
        cardDescription: "Short project summary displayed on the portfolio card.",
        summary: "Detailed overview displayed when visitors open the project.",
        details: ["Key achievement or technical highlight"],
        tags: ["Design", "Engineering"],
        link: "",
        linkLabel: "View Project ↗"
      });
      markDirty(true);
      renderWorks();
      notify("Added new project at top of list");
    });

    document.getElementById("add-exp-btn").addEventListener("click", () => {
      state.experience.unshift({
        id: "exp-" + Date.now(),
        period: "2026 — Present",
        role: "New Role",
        company: "Company",
        description: ""
      });
      markDirty(true);
      renderExperience();
    });

    document.getElementById("add-lang-btn").addEventListener("click", () => {
      state.foundations.languages.push({
        name: "New Language",
        nativeScript: "LG",
        badge: "B2",
        level: "Upper Intermediate",
        percent: 75
      });
      markDirty(true);
      renderFoundations();
    });

    document.getElementById("add-edu-btn").addEventListener("click", () => {
      state.foundations.education.push({ degree: "Degree / Program", school: "Institution · Year" });
      markDirty(true);
      renderFoundations();
    });

    document.getElementById("add-cert-btn").addEventListener("click", () => {
      state.foundations.certifications.push({ name: "Certification Name", issuer: "Organization", tag: "CERT" });
      markDirty(true);
      renderFoundations();
    });

    document.getElementById("add-social-btn").addEventListener("click", () => {
      state.contact.socials.push({ label: "Instagram", url: "https://" });
      markDirty(true);
      renderSocials();
    });

    // Save Live
    document.getElementById("save-live-btn").addEventListener("click", async () => {
      await window.PortfolioStore.save(state);
      markDirty(false);
      notify("Saved! Live portfolio updated.");
    });

    window.addEventListener("keydown", async (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        await window.PortfolioStore.save(state);
        markDirty(false);
        notify("Saved! Live portfolio updated.");
      }
    });

    // Export permanent config.js
    document.getElementById("export-config-btn").addEventListener("click", async () => {
      await window.PortfolioStore.save(state);
      markDirty(false);
      const jsContent = window.PortfolioStore.generateConfigJs(state);
      downloadFile("config.js", jsContent, "application/javascript;charset=utf-8");
      notify("Downloaded config.js — upload to js/config.js");
    });

    // JSON Backup Export & Import
    document.getElementById("export-json-btn").addEventListener("click", () => {
      downloadFile("mohammed-swara-portfolio-backup.json", JSON.stringify(state, null, 2), "application/json");
      notify("Exported JSON backup");
    });

    document.getElementById("import-json-input").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const parsed = JSON.parse(reader.result);
          state = await window.PortfolioStore.save(parsed);
          renderAll();
          markDirty(false);
          notify("Imported backup & saved live!");
        } catch (_) {
          notify("Invalid JSON backup file");
        }
      };
      reader.readAsText(file);
    });

    document.getElementById("reset-defaults-btn").addEventListener("click", async () => {
      if (!confirm("Reset all edits back to the original config.js defaults?")) return;
      state = await window.PortfolioStore.reset();
      renderAll();
      markDirty(false);
      notify("Restored original defaults");
    });
  });
})();
