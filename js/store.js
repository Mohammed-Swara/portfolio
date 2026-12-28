/**
 * MOHAMMED SWARA — SHARED CONTENT STORAGE LAYER (IndexedDB + LocalStorage + Config)
 * =================================================================================
 * Powers instant live editing between `admin.html` and `index.html` (including
 * high-res uploaded portrait & project photos without hitting 5MB localStorage limits)
 * AND generates downloadable `config.js` files for permanent static hosting / APK builds.
 */

(function () {
  "use strict";

  const DB_NAME = "MohammedSwaraPortfolioDB";
  const STORE_NAME = "content";
  const RECORD_KEY = "active_portfolio_data";
  const LS_FALLBACK_KEY = "ms_portfolio_content_v1";

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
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
        // Preserve code-only background3D from config.js while applying all content edits
        saved.background3D = defaults.background3D;
        return Object.assign(defaults, saved);
      }
    } catch (e) {
      try {
        const raw = localStorage.getItem(LS_FALLBACK_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          parsed.background3D = defaults.background3D;
          return Object.assign(defaults, parsed);
        }
      } catch (_) {}
    }
    return defaults;
  }

  async function saveContent(data) {
    const payload = deepClone(data);
    // Keep code-only 3D config intact from window.PORTFOLIO_CONFIG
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

    // Broadcast change so open tabs refresh live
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

  /**
   * Formats plain text securely while converting *italic* markers into
   * editorial `<span class="serif">italic</span>` spans.
   */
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
