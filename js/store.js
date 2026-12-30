/**
 * MOHAMMED SWARA — SHARED CONTENT STORAGE LAYER (IndexedDB + LocalStorage + Config)
 * =================================================================================
 */

(function () {
  "use strict";

  const DB_NAME = "MohammedSwaraPortfolioDB";
  const STORE_NAME = "content";
  const RECORD_KEY = "active_portfolio_data";
  const LS_FALLBACK_KEY = "ms_portfolio_content_v2";

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function normalizeLoadedData(defaults, saved) {
    if (!saved || typeof saved !== "object") return defaults;
    const merged = Object.assign(deepClone(defaults), saved);
    merged.profile = Object.assign(deepClone(defaults.profile || {}), saved.profile || {});
    if (typeof saved.profile?.showPortrait !== "boolean") {
      // Default to ON only if user has actually uploaded/linked a portrait photo, otherwise OFF
      merged.profile.showPortrait = Boolean(merged.profile.portraitUrl);
    }
    if (!Array.isArray(merged.profile.heroHighlights) || !merged.profile.heroHighlights.length) {
      merged.profile.heroHighlights = deepClone(defaults.profile.heroHighlights || []);
    }
    merged.about = Object.assign(deepClone(defaults.about || {}), saved.about || {});
    merged.contact = Object.assign(deepClone(defaults.contact || {}), saved.contact || {});
    merged.foundations = Object.assign(deepClone(defaults.foundations || {}), saved.foundations || {});
    merged.background3D = deepClone(defaults.background3D || {});

    // Upgrade legacy language objects ({ name, level }) to rich radial-ring schema
    const defaultLangMap = {
      kurdish: { nativeScript: "کوردی", badge: "NATIVE", percent: 100 },
      english: { nativeScript: "EN", badge: "C1", percent: 92 },
      arabic: { nativeScript: "العربية", badge: "B2", percent: 76 },
      persian: { nativeScript: "فارسی", badge: "A2", percent: 42 }
    };

    if (Array.isArray(merged.foundations.languages)) {
      merged.foundations.languages = merged.foundations.languages.map((l) => {
        const key = String(l.name || "").trim().toLowerCase();
        const fb = defaultLangMap[key] || { nativeScript: (l.name || "LG").slice(0, 2).toUpperCase(), badge: "PRO", percent: 80 };
        const pct = typeof l.percent === "number" && !isNaN(l.percent) ? l.percent : Number(l.percent || fb.percent);
        return {
          name: l.name || "Language",
          nativeScript: l.nativeScript || fb.nativeScript,
          badge: l.badge || fb.badge,
          level: l.level || "",
          percent: Math.max(5, Math.min(100, isNaN(pct) ? fb.percent : pct))
        };
      });
    }

    // Strip duplicate tel:/mailto: from generic socials if now displayed as dedicated contact cards
    if (Array.isArray(merged.contact.socials)) {
      merged.contact.socials = merged.contact.socials.filter(
        (s) => s && s.url && !/^tel:|^mailto:/i.test(s.url)
      );
    }

    return merged;
  }

  function openDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error("IndexedDB unavailable"));
        return;
      }
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function loadContent() {
    const defaults = deepClone(window.PORTFOLIO_CONFIG || {});
    try {
      const db = await openDB();
      const saved = await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const store = tx.objectStore(STORE_NAME);
        const getReq = store.get(RECORD_KEY);
        getReq.onsuccess = () => resolve(getReq.result);
        getReq.onerror = () => reject(getReq.error);
      });
      db.close();
      if (saved && typeof saved === "object") {
        return normalizeLoadedData(defaults, saved);
      }
    } catch (e) {
      try {
        const raw = localStorage.getItem(LS_FALLBACK_KEY);
        if (raw) {
          return normalizeLoadedData(defaults, JSON.parse(raw));
        }
      } catch (_) {}
    }
    return defaults;
  }

  async function saveContent(data) {
    const payload = deepClone(data);
    if (window.PORTFOLIO_CONFIG && window.PORTFOLIO_CONFIG.background3D) {
      payload.background3D = deepClone(window.PORTFOLIO_CONFIG.background3D);
    }
    try {
      const db = await openDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const store = tx.objectStore(STORE_NAME);
        const putReq = store.put(payload, RECORD_KEY);
        putReq.onsuccess = () => resolve();
        putReq.onerror = () => reject(putReq.error);
      });
      db.close();
    } catch (e) {
      localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(payload));
    }

    try {
      localStorage.setItem("ms_portfolio_updated_at", String(Date.now()));
    } catch (_) {}
    return payload;
  }

  async function resetContent() {
    try {
      const db = await openDB();
      await new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).delete(RECORD_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
      db.close();
    } catch (_) {}
    try {
      localStorage.removeItem(LS_FALLBACK_KEY);
    } catch (_) {}
    return deepClone(window.PORTFOLIO_CONFIG || {});
  }

  function generateConfigJsFile(data) {
    const clean = deepClone(data);
    if (window.PORTFOLIO_CONFIG && window.PORTFOLIO_CONFIG.background3D) {
      clean.background3D = deepClone(window.PORTFOLIO_CONFIG.background3D);
    }
    return (
      "/**\n" +
      " * MOHAMMED SWARA — PORTFOLIO MASTER CONTENT & 3D CONFIG\n" +
      " * Generated via Portfolio Content Admin Studio\n" +
      " */\n\n" +
      "window.PORTFOLIO_CONFIG = " +
      JSON.stringify(clean, null, 2) +
      ";\n"
    );
  }

  function formatRichHeading(text) {
    const div = document.createElement("div");
    div.textContent = text || "";
    const escaped = div.innerHTML;
    return escaped.replace(/\*([^*]+)\*/g, '<span class="serif">$1</span>');
  }

  window.PortfolioStore = {
    load: loadContent,
    save: saveContent,
    reset: resetContent,
    generateConfigJs: generateConfigJsFile,
    formatHeading: formatRichHeading
  };
})();
