const MEDIA_DIR = "thumb/";

const CREATORS = ["Miles_Fur", "banbondir", "Legendary", "ewasion", "tanker"];

const DEMON_ICONS = {
  M: "https://static.wikia.nocookie.net/geometry-dash-unofficial/images/d/d8/Medium_Demon.png/revision/latest?cb=20180707082309",
  H: "https://static.wikia.nocookie.net/geometry-dash-unofficial/images/4/48/Hard_Demon.png/revision/latest?cb=20180130191113",
  I: "https://upload.wikimedia.org/wikipedia/commons/a/ae/Insane_Demon_Icon.webp?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=original"
};

const DIFF_LABELS = {
  M: "Medium Demon",
  H: "Hard Demon",
  I: "Insane Demon"
};

const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v)(\?.*)?$/i;
const DIRECT_MEDIA_RE = /\.(mp4|webm|mov|m4v|jpg|jpeg|png|webp)(\?.*)?$/i;

function esc(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getSorted(list) {
  return [...list].sort((a, b) => (b.points || 0) - (a.points || 0));
}

function getTier(rank) {
  if (rank <= 5) return "HELL";
  if (rank <= 10) return "GOLD";
  if (rank <= 15) return "SILVER";
  if (rank <= 20) return "BRONZE";
  return "ROCK";
}

function formatAttempts(val) {
  if (val === null || val === undefined || val === "") return "";
  return typeof val === "number" ? val.toLocaleString("en-US") : String(val);
}

function idButtonHtml(id) {
  if (!id) return `<span class="tag-pill">ID: TBA</span>`;
  return `<button class="id-btn" type="button" data-copy="${esc(id)}">ID: ${esc(id)}</button>`;
}

function buildThumbCandidates(lvl) {
  const list = [];
  const safeName = encodeURIComponent(String(lvl.name || "").trim());

  if (lvl.thumb && /_thumb\./i.test(lvl.thumb) && !VIDEO_EXT_RE.test(lvl.thumb)) {
    list.push(encodeURI(lvl.thumb));
  }
  if (safeName) {
    list.push(`${MEDIA_DIR}${safeName}_thumb.png`, `${MEDIA_DIR}${safeName}_thumb.jpg`);
  }
  if (lvl.thumb && !VIDEO_EXT_RE.test(lvl.thumb) && !/_video\./i.test(lvl.thumb)) {
    if (DIRECT_MEDIA_RE.test(lvl.thumb)) {
      list.push(encodeURI(lvl.thumb));
    } else {
      list.push(encodeURI(`${lvl.thumb}.png`), encodeURI(`${lvl.thumb}.jpg`));
    }
  }
  return [...new Set(list)];
}

function buildBgCandidates(lvl) {
  const list = [];
  const safeName = encodeURIComponent(String(lvl.name || "").trim());

  if (lvl.bg) {
    list.push(encodeURI(lvl.bg));
  }
  if (safeName) {
    list.push(
      `${MEDIA_DIR}${safeName}_video.mp4`,
      `${MEDIA_DIR}${safeName}_video.png`,
      `${MEDIA_DIR}${safeName}_video.jpg`
    );
  }
  if (lvl.video && DIRECT_MEDIA_RE.test(lvl.video)) {
    list.push(encodeURI(lvl.video));
  }
  if (lvl.thumb && !/_thumb\./i.test(lvl.thumb) && DIRECT_MEDIA_RE.test(lvl.thumb)) {
    list.push(encodeURI(lvl.thumb));
  }
  return [...new Set(list)];
}

function loadFirstThumb(thumbBox, candidates, altText) {
    let idx = 0;

    function tryNext() {
        if (idx >= candidates.length) {
            thumbBox.hidden = true;
            return;
        }
        const src = candidates[idx++];
        const img = new Image();
        img.alt = altText;
        img.addEventListener(
            "load",
            () => {
                thumbBox.replaceChildren(img);
                thumbBox.hidden = false;
            },
            { once: true },
        );
        img.addEventListener("error", tryNext, { once: true });
        img.src = src;
    }

    tryNext();
}

function loadFirstBg(bgBox, candidates) {
    let idx = 0;

    function tryNext() {
        if (idx >= candidates.length) {
            bgBox.remove();
            return;
        }
        const src = candidates[idx++];
        const isVideo = VIDEO_EXT_RE.test(src);

        if (isVideo) {
            const video = document.createElement("video");
            video.className = "card-bg-media";
            video.autoplay = true;
            video.loop = true;
            video.muted = true;
            video.playsInline = true;
            video.preload = "metadata";
            video.addEventListener(
                "loadeddata",
                () => {
                    const scrim = bgBox.querySelector(".card-bg-scrim");
                    bgBox.insertBefore(video, scrim);
                },
                { once: true },
            );
            video.addEventListener("error", tryNext, { once: true });
            video.src = src;
        } else {
            const img = new Image();
            img.className = "card-bg-media";
            img.alt = "";
            img.addEventListener(
                "load",
                () => {
                    const scrim = bgBox.querySelector(".card-bg-scrim");
                    bgBox.insertBefore(img, scrim);
                },
                { once: true },
            );
            img.addEventListener("error", tryNext, { once: true });
            img.src = src;
        }
    }

    tryNext();
}

function loadFirstBg(bgBox, candidates) {
    let idx = 0;

    function tryNext() {
        if (idx >= candidates.length) {
            bgBox.remove();
            return;
        }
        const src = candidates[idx++];
        const isVideo = VIDEO_EXT_RE.test(src);
        const scrim = bgBox.querySelector(".card-bg-scrim");

        if (isVideo) {
            const video = document.createElement("video");
            video.className = "card-bg-media";
            video.autoplay = true;
            video.loop = true;
            video.muted = true;
            video.playsInline = true;
            video.preload = "auto";
            video.style.opacity = "0";
            bgBox.insertBefore(video, scrim);

            video.addEventListener(
                "loadeddata",
                () => {
                    video.style.opacity = "";
                },
                { once: true },
            );
            video.addEventListener(
                "error",
                () => {
                    video.remove();
                    tryNext();
                },
                { once: true },
            );
            video.src = src;
        } else {
            const img = new Image();
            img.className = "card-bg-media";
            img.alt = "";
            img.addEventListener(
                "load",
                () => {
                    bgBox.insertBefore(img, scrim);
                },
                { once: true },
            );
            img.addEventListener("error", tryNext, { once: true });
            img.src = src;
        }
    }

    tryNext();
}
function attachCardMedia(containerEl, itemsByKey) {
  containerEl.querySelectorAll("[data-media-key]").forEach((el) => {
    const key = el.getAttribute("data-media-key");
    const lvl = itemsByKey.get(key);
    if (!lvl) return;

    const thumbBox = el.querySelector(".card-thumb");
    if (thumbBox) {
      loadFirstThumb(thumbBox, buildThumbCandidates(lvl), lvl.name || "");
    }

    const bgBox = el.querySelector(".card-bg");
    if (bgBox) {
      loadFirstBg(bgBox, buildBgCandidates(lvl));
    }
  });
}

const playerModal = (() => {
  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop";
  backdrop.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true">
      <button type="button" class="modal-close" aria-label="Закрыть">&times;</button>
      <div class="modal-title" id="pm-name"></div>
      <div class="modal-sub" id="pm-sub"></div>
      <div class="modal-stats" id="pm-stats"></div>
      <div id="pm-body"></div>
    </div>
  `;
  document.body.appendChild(backdrop);

  const close = () => backdrop.classList.remove("open");
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop || e.target.closest(".modal-close")) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });

  return {
    open(player) {
      const total = player.mainPts + player.zoinkPts;
      document.getElementById("pm-name").textContent = player.name;
      document.getElementById("pm-sub").textContent = `Total Score: ${total.toLocaleString("en-US")} pts`;

      document.getElementById("pm-stats").innerHTML = [
        { label: "Main Pts", value: player.mainPts.toLocaleString("en-US") },
        { label: "Zoink Pts", value: player.zoinkPts.toLocaleString("en-US") },
        { label: "Clears", value: player.clears },
        { label: "Beaten", value: player.beaten }
      ].map((s) => `
        <div class="modal-stat">
          <span>${esc(s.label)}</span>
          <strong>${esc(s.value)}</strong>
        </div>
      `).join("");

      const sections = [];
      if (player.mainRuns.length) {
        sections.push(`
          <div class="modal-section">
            <h3>Main Top (${player.mainRuns.length})</h3>
            <ul class="modal-list">
              ${player.mainRuns.map((r) => `<li><span>${esc(r.name)}</span><span class="muted">${esc(r.note)}</span></li>`).join("")}
            </ul>
          </div>
        `);
      }
      if (player.zoinkRuns.length) {
        sections.push(`
          <div class="modal-section">
            <h3>Zoink Skill (${player.zoinkRuns.length})</h3>
            <ul class="modal-list">
              ${player.zoinkRuns.map((r) => `<li><span>${esc(r.name)}</span><span class="muted">${esc(r.note)}</span></li>`).join("")}
            </ul>
          </div>
        `);
      }
      if (player.beatenList.length) {
        sections.push(`
          <div class="modal-section">
            <h3>Beaten Demons (${player.beatenList.length})</h3>
            <ul class="modal-list">
              ${player.beatenList.map((n) => `<li><span>${esc(n)}</span></li>`).join("")}
            </ul>
          </div>
        `);
      }
      if (player.createdList.length) {
        sections.push(`
          <div class="modal-section">
            <h3>Created Levels (${player.createdList.length})</h3>
            <ul class="modal-list">
              ${player.createdList.map((n) => `<li><span>${esc(n)}</span></li>`).join("")}
            </ul>
          </div>
        `);
      }

      document.getElementById("pm-body").innerHTML = sections.join("") || `<p class="muted">Нет записей</p>`;
      backdrop.classList.add("open");
    }
  };
})();

document.addEventListener("click", (e) => {
  const copyBtn = e.target.closest("[data-copy]");
  if (copyBtn) {
    const id = copyBtn.getAttribute("data-copy");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(id).catch(() => {});
    }
    copyBtn.textContent = "Copied";
    copyBtn.classList.add("copied");
    setTimeout(() => {
      copyBtn.textContent = `ID: ${id}`;
      copyBtn.classList.remove("copied");
    }, 950);
    return;
  }

  const detBtn = e.target.closest("[data-details]");
  if (detBtn) {
    const card = detBtn.closest(".level-card");
    if (!card) return;
    const isOpen = card.classList.toggle("open");
    detBtn.textContent = isOpen ? "Hide details" : "Show details";
    return;
  }

  const playerTrigger = e.target.closest("[data-player-card]");
  if (playerTrigger && window._PLAYER_STATS) {
    const name = playerTrigger.getAttribute("data-player-card");
    const player = window._PLAYER_STATS[name];
    if (player) playerModal.open(player);
  }
});

function initHome() {
  const tbody = document.getElementById("leaderboard-body");
  if (!tbody) return;

  const stats = {};
  const createRecord = (name) => ({
    name,
    mainPts: 0,
    zoinkPts: 0,
    clears: 0,
    beaten: 0,
    created: 0,
    mainRuns: [],
    zoinkRuns: [],
    beatenList: [],
    createdList: []
  });

  CREATORS.forEach((name) => {
    stats[name] = createRecord(name);
  });

  function ensurePlayer(name) {
    if (!name || name === "everyone") return null;
    if (!stats[name]) stats[name] = createRecord(name);
    return stats[name];
  }

  getSorted(window.MAIN_LIST || []).forEach((lvl) => {
    const cr = ensurePlayer(lvl.creator);
    if (cr) {
      cr.created += 1;
      cr.createdList.push(lvl.name);
    }

    const cleared = new Set();
    const isEveryone = lvl.verifier === "everyone" || (Array.isArray(lvl.victors) && lvl.victors.includes("everyone"));

    if (lvl.verifier && lvl.verifier !== "everyone") cleared.add(lvl.verifier);
    if (Array.isArray(lvl.victors)) {
      lvl.victors.forEach((v) => {
        if (v !== "everyone") cleared.add(v);
      });
    }
    if (isEveryone) CREATORS.forEach((c) => cleared.add(c));

    cleared.forEach((player) => {
      const p = ensurePlayer(player);
      if (p) {
        const pts = lvl.points || 0;
        p.mainPts += pts;
        p.clears += 1;
        p.mainRuns.push({ name: lvl.name, note: `100% (${pts} pts)` });
      }
    });

    if (!lvl.verifier && lvl.best && lvl.best.player && !cleared.has(lvl.best.player)) {
      const p = ensurePlayer(lvl.best.player);
      if (p) {
        const pts = Math.round((lvl.points || 0) * (lvl.best.percent / 100));
        p.mainPts += pts;
        p.mainRuns.push({ name: lvl.name, note: `${lvl.best.percent}% (${pts} pts)` });
      }
    }
  });

  getSorted(window.ZOINK_LIST || []).forEach((lvl) => {
    const cr = ensurePlayer(lvl.creator);
    if (cr) {
      cr.created += 1;
      cr.createdList.push(lvl.name);
    }
    if (lvl.best && lvl.best.player) {
      const p = ensurePlayer(lvl.best.player);
      if (p) {
        const pts = Math.round((lvl.points || 0) * (lvl.best.percent / 100));
        p.zoinkPts += pts;
        p.zoinkRuns.push({ name: lvl.name, note: `${lvl.best.percent}% (${pts.toLocaleString("en-US")} pts)` });
      }
    }
  });

  (window.IMPOS_LIST || []).forEach((lvl) => {
    const cr = ensurePlayer(lvl.creator);
    if (cr) {
      cr.created += 1;
      cr.createdList.push(lvl.name);
    }
  });

  (window.BEATEN_LIST || []).forEach((lvl) => {
    if (!Array.isArray(lvl.victors)) return;
    const beaters = new Set();
    lvl.victors.forEach((v) => {
      if (v === "everyone") CREATORS.forEach((c) => beaters.add(c));
      else beaters.add(v);
    });
    beaters.forEach((v) => {
      const p = ensurePlayer(v);
      if (p) {
        p.beaten += 1;
        p.beatenList.push(lvl.name);
      }
    });
  });

  window._PLAYER_STATS = stats;

  const rows = Object.values(stats)
    .map((p) => ({ ...p, total: p.mainPts + p.zoinkPts }))
    .sort((a, b) => b.total - a.total || b.clears - a.clears || b.beaten - a.beaten);

  tbody.innerHTML = rows.map((p, i) => `
    <tr data-player-card="${esc(p.name)}">
      <td class="rank-cell">#${i + 1}</td>
      <td><strong>${esc(p.name)}</strong></td>
      <td class="pts-cell">${p.mainPts.toLocaleString("en-US")}</td>
      <td class="pts-cell">${p.zoinkPts.toLocaleString("en-US")}</td>
      <td class="pts-cell total-cell">${p.total.toLocaleString("en-US")}</td>
      <td>${p.clears}</td>
      <td>${p.beaten}</td>
      <td>${p.created}</td>
    </tr>
  `).join("");
}

function initListPage() {
  const view = document.getElementById("list-view");
  if (!view) return;

  const titleEl = document.getElementById("list-title");
  const subEl = document.getElementById("list-subtitle");
  const containerEl = document.getElementById("list-container");
  const searchEl = document.getElementById("search-box");
  const filtersEl = document.getElementById("tier-filters");
  const tabBtns = document.querySelectorAll("[data-tab]");
  const navLinks = document.querySelectorAll("[data-nav]");

  let activeTab = "main";
  let activeTier = "ALL";
  let query = "";

  const META = {
    main: { title: "Main Top", sub: "Баллы: 0 - 1,000. Верификация от 0-60%, длительность от 5 сек, до 14 CPS." },
    zoink: { title: "Zoink Skill Top", sub: "Баллы: 1,000 - 10,000. Без смены TPS, до 16 CPS, наличие макроса." },
    impossible: { title: "Impossible Top", sub: "Баллы: 10,000 - 100,000. Лимит до 6000 TPS и записанный макрос." },
    unfinished: { title: "Unfinished List", sub: "Уровни в разработке или на верификации. Баллы примерные (Estimated Points)." },
    beaten: { title: "Beaten by Us", sub: "Официальные демоны, пройденные участниками листа." }
  };

  function getTabFromHash() {
    const h = location.hash.replace("#", "").toLowerCase();
    return META[h] ? h : "main";
  }

  function renderFilters() {
    if (activeTab !== "main") {
      filtersEl.innerHTML = "";
      return;
    }
    const tiers = ["ALL", "HELL", "GOLD", "SILVER", "BRONZE", "ROCK"];
    filtersEl.innerHTML = tiers.map((t) =>
      `<button type="button" class="tab-btn ${activeTier === t ? "active" : ""}" data-tier="${t}">${t}</button>`
    ).join("");
  }

  function buildCardHtml(opts) {
    const {
      mediaKey,
      rank,
      name,
      creator,
      id,
      points,
      ptsText,
      tier,
      topClass,
      wrText,
      wrVerified,
      rightTop,
      tagsHtml,
      detailsHtml
    } = opts;

    const gdbBlock = id
      ? `<div class="detail-item"><span class="detail-label">GDBrowser</span><a href="https://gdbrowser.com/${esc(id)}" target="_blank" rel="noopener noreferrer">gdbrowser.com/${esc(id)}</a></div>`
      : "";

    return `
      <article class="level-card${tier ? ` tier-${tier}` : ""}${topClass ? ` ${topClass}` : ""}" data-media-key="${esc(mediaKey)}">
        <div class="card-bg"><div class="card-bg-scrim"></div></div>
        <div class="card-main">
          <div class="card-thumb" hidden></div>
          <div class="card-body">
            <div class="card-title-row">
              <span class="card-title">#${rank} ${esc(name)}</span>
              ${wrText ? `<span class="wr-badge${wrVerified ? " verified" : ""}">${esc(wrText)}</span>` : ""}
            </div>
            <div class="card-creator">by ${esc(creator)}</div>
            <div class="card-tags">
              ${tagsHtml || ""}
              ${idButtonHtml(id)}
            </div>
          </div>
          <div class="card-right">
            <div>
              <div class="card-stat-top">${esc(rightTop)}</div>
              <div class="card-pts">${esc(ptsText || `${points.toLocaleString("en-US")} pts`)}</div>
            </div>
            <button class="details-btn" type="button" data-details>Show details</button>
          </div>
        </div>
        <div class="card-details">
          ${detailsHtml}
          ${gdbBlock}
        </div>
      </article>
    `;
  }

  function renderCards() {
    const meta = META[activeTab];
    titleEl.textContent = meta.title;
    subEl.textContent = meta.sub;

    tabBtns.forEach((b) => b.classList.toggle("active", b.dataset.tab === activeTab));
    navLinks.forEach((a) => a.classList.toggle("active", a.dataset.nav === activeTab));

    const q = query.trim().toLowerCase();
    const mediaMap = new Map();

    if (activeTab === "main") {
      const rows = getSorted(window.MAIN_LIST || [])
        .map((lvl, idx) => ({ ...lvl, rank: idx + 1, tier: getTier(idx + 1) }))
        .filter((lvl) => {
          if (activeTier !== "ALL" && lvl.tier !== activeTier) return false;
          if (!q) return true;
          return [lvl.name, lvl.id, lvl.creator, lvl.verifier, ...(lvl.victors || [])].join(" ").toLowerCase().includes(q);
        });

      containerEl.innerHTML = rows.length ? rows.map((lvl) => {
        const key = `main_${lvl.rank}`;
        mediaMap.set(key, lvl);
        const wrText = lvl.verifier
          ? `Verified: ${lvl.verifier}`
          : (lvl.best ? `Best: ${lvl.best.percent}% (${lvl.best.player})` : "Unverified");
        const victorsText = Array.isArray(lvl.victors) && lvl.victors.length ? lvl.victors.join(", ") : "None";
        const attText = lvl.rank <= 5 ? formatAttempts(lvl.attempts) : "";
        const attHolder = lvl.verifier || (lvl.best && lvl.best.player) || "";

        const tags = [
          `<button type="button" class="tag-pill tier-btn tag-${lvl.tier}" data-tier-jump="${lvl.tier}">${lvl.tier}</button>`,
          lvl.skip ? `<span class="tag-pill tag-skip">Skip Allowed</span>` : "",
          attText ? `<span class="tag-pill tag-att">Attempts: ${esc(attText)}</span>` : "",
          Array.isArray(lvl.victors) && lvl.victors.length ? `<span class="tag-pill">Victors: ${esc(victorsText)}</span>` : ""
        ].join("");

        const details = `
          <div class="detail-item"><span class="detail-label">Verifier</span><span>${esc(lvl.verifier || "Unverified")}</span></div>
          <div class="detail-item"><span class="detail-label">Victors</span><span>${esc(victorsText)}</span></div>
          ${attText ? `<div class="detail-item"><span class="detail-label">Verifier Attempts</span><span>${esc(attText)}${attHolder ? ` (${esc(attHolder)})` : ""}</span></div>` : ""}
          <div class="detail-item"><span class="detail-label">Rule 1 Skip</span><span>${lvl.skip ? "Allowed" : "No"}</span></div>
          ${lvl.video ? `<div class="detail-item"><span class="detail-label">Video</span><a href="${esc(lvl.video)}" target="_blank" rel="noopener noreferrer">Watch</a></div>` : ""}
        `;

        return buildCardHtml({
          mediaKey: key,
          rank: lvl.rank,
          name: lvl.name,
          creator: lvl.creator,
          id: lvl.id,
          points: lvl.points || 0,
          tier: lvl.tier,
          topClass: lvl.rank === 1 ? "top-1" : "",
          wrText,
          wrVerified: Boolean(lvl.verifier),
          rightTop: lvl.verifier ? "VERIFIED" : (lvl.best ? `${lvl.best.percent}%` : "OPEN"),
          tagsHtml: tags,
          detailsHtml: details
        });
      }).join("") : `<div class="panel">Ничего не найдено</div>`;

      attachCardMedia(containerEl, mediaMap);
      return;
    }

    if (activeTab === "zoink") {
      const rows = getSorted(window.ZOINK_LIST || [])
        .map((lvl, idx) => ({ ...lvl, rank: idx + 1 }))
        .filter((lvl) => {
          if (!q) return true;
          return [lvl.name, lvl.id, lvl.creator, lvl.best ? lvl.best.player : ""].join(" ").toLowerCase().includes(q);
        });

      containerEl.innerHTML = rows.length ? rows.map((lvl) => {
        const key = `zoink_${lvl.rank}`;
        mediaMap.set(key, lvl);
        const wrText = lvl.best ? `WR: ${lvl.best.percent}% (${lvl.best.player})` : "No progress";
        const attText = lvl.rank <= 5 ? formatAttempts(lvl.attempts) : "";
        const attHolder = (lvl.best && lvl.best.player) || "";

        const tags = [
          `<span class="tag-pill">Standard TPS</span>`,
          `<span class="tag-pill">&le; 16 CPS</span>`,
          attText ? `<span class="tag-pill tag-att">Attempts: ${esc(attText)}</span>` : "",
          lvl.skip ? `<span class="tag-pill tag-skip">Skip Allowed</span>` : ""
        ].join("");

        const details = `
          <div class="detail-item"><span class="detail-label">Best Run</span><span>${esc(wrText)}</span></div>
          ${attText ? `<div class="detail-item"><span class="detail-label">Attempts</span><span>${esc(attText)}${attHolder ? ` (${esc(attHolder)})` : ""}</span></div>` : ""}
          <div class="detail-item"><span class="detail-label">Rule 1 Skip</span><span>${lvl.skip ? "Allowed" : "No"}</span></div>
          ${lvl.video ? `<div class="detail-item"><span class="detail-label">Macro / Video</span><a href="${esc(lvl.video)}" target="_blank" rel="noopener noreferrer">Watch</a></div>` : ""}
        `;

        return buildCardHtml({
          mediaKey: key,
          rank: lvl.rank,
          name: lvl.name,
          creator: lvl.creator,
          id: lvl.id,
          points: lvl.points || 0,
          topClass: lvl.rank === 1 ? "top-1" : "",
          wrText,
          wrVerified: false,
          rightTop: lvl.best ? `${lvl.best.percent}%` : "0%",
          tagsHtml: tags,
          detailsHtml: details
        });
      }).join("") : `<div class="panel">Ничего не найдено</div>`;

      attachCardMedia(containerEl, mediaMap);
      return;
    }

    if (activeTab === "impossible") {
      const rows = getSorted(window.IMPOS_LIST || [])
        .map((lvl, idx) => ({ ...lvl, rank: idx + 1 }))
        .filter((lvl) => {
          if (!q) return true;
          return [lvl.name, lvl.id, lvl.creator].join(" ").toLowerCase().includes(q);
        });

      containerEl.innerHTML = rows.length ? rows.map((lvl) => {
        const key = `impos_${lvl.rank}`;
        mediaMap.set(key, lvl);
        const tpsText = lvl.tps ? `${lvl.tps} TPS` : "Macro";
        const tags = [
          `<span class="tag-pill">&le; 6000 TPS</span>`,
          `<span class="tag-pill">Macro Verified</span>`
        ].join("");

        const details = `
          <div class="detail-item"><span class="detail-label">TPS</span><span>${esc(tpsText)}</span></div>
          ${lvl.video ? `<div class="detail-item"><span class="detail-label">Macro</span><a href="${esc(lvl.video)}" target="_blank" rel="noopener noreferrer">Watch</a></div>` : ""}
        `;

        return buildCardHtml({
          mediaKey: key,
          rank: lvl.rank,
          name: lvl.name,
          creator: lvl.creator,
          id: lvl.id,
          points: lvl.points || 0,
          topClass: lvl.rank === 1 ? "top-1" : "",
          wrText: "Impossible List",
          wrVerified: false,
          rightTop: tpsText,
          tagsHtml: tags,
          detailsHtml: details
        });
      }).join("") : `<div class="panel">Ничего не найдено</div>`;

      attachCardMedia(containerEl, mediaMap);
      return;
    }

    if (activeTab === "unfinished") {
      const rows = getSorted(window.UNFINISHED_LIST || [])
        .map((lvl, idx) => ({ ...lvl, rank: idx + 1 }))
        .filter((lvl) => {
          if (!q) return true;
          return [lvl.name, lvl.id, lvl.creator, lvl.status, lvl.builder, lvl.verifier].join(" ").toLowerCase().includes(q);
        });

      containerEl.innerHTML = rows.length ? rows.map((lvl) => {
        const key = `unfin_${lvl.rank}`;
        mediaMap.set(key, lvl);
        const isVerifying = String(lvl.status || "").toLowerCase() === "verifying";
        const holder = isVerifying ? (lvl.verifier || lvl.creator) : (lvl.builder || lvl.creator);
        const wrText = isVerifying
          ? `Verifying: ${holder} (${lvl.percent || 0}%)`
          : `Building (${holder})`;
        const rightTop = isVerifying ? `${lvl.percent || 0}%` : "BUILDING";
        const attText = lvl.rank <= 5 ? formatAttempts(lvl.attempts) : "";

        const tags = [
          `<span class="tag-pill ${isVerifying ? "tag-verifying" : "tag-building"}">${esc(lvl.status || "Building")}</span>`,
          attText ? `<span class="tag-pill tag-att">Attempts: ${esc(attText)}</span>` : "",
          `<span class="tag-pill">Unfinished</span>`
        ].join("");

        const details = `
          <div class="detail-item"><span class="detail-label">Stage</span><span>${esc(lvl.status || "Building")}</span></div>
          <div class="detail-item"><span class="detail-label">${isVerifying ? "Verifier" : "Builder"}</span><span>${esc(holder)}</span></div>
          ${isVerifying ? `<div class="detail-item"><span class="detail-label">Progress</span><span>${lvl.percent || 0}%</span></div>` : ""}
          ${attText ? `<div class="detail-item"><span class="detail-label">Verifier Attempts</span><span>${esc(attText)} (${esc(holder)})</span></div>` : ""}
          ${lvl.video ? `<div class="detail-item"><span class="detail-label">Preview</span><a href="${esc(lvl.video)}" target="_blank" rel="noopener noreferrer">Watch</a></div>` : ""}
        `;

        return buildCardHtml({
          mediaKey: key,
          rank: lvl.rank,
          name: lvl.name,
          creator: lvl.creator,
          id: lvl.id || "",
          points: lvl.points || 0,
          ptsText: `~${(lvl.points || 0).toLocaleString("en-US")} est. pts`,
          topClass: lvl.rank === 1 ? "top-1" : "",
          wrText,
          wrVerified: false,
          rightTop,
          tagsHtml: tags,
          detailsHtml: details
        });
      }).join("") : `<div class="panel">Ничего не найдено</div>`;

      attachCardMedia(containerEl, mediaMap);
      return;
    }

    const rows = (window.BEATEN_LIST || [])
      .map((lvl, idx) => ({ ...lvl, rank: idx + 1 }))
      .filter((lvl) => {
        if (!q) return true;
        return [lvl.name, lvl.id, DIFF_LABELS[lvl.diff] || "", ...(lvl.victors || [])].join(" ").toLowerCase().includes(q);
      });

    containerEl.innerHTML = rows.length ? rows.map((lvl) => {
      const key = `beaten_${lvl.rank}`;
      mediaMap.set(key, lvl);
      const attPills = lvl.attempts && typeof lvl.attempts === "object"
        ? Object.entries(lvl.attempts).map(([player, val]) => {
            const text = formatAttempts(val);
            const suffix = typeof val === "number" ? " att" : "";
            return `<span class="tag-pill tag-att">${esc(player)}: ${esc(text)}${suffix}</span>`;
          }).join("")
        : "";

      return `
        <article class="level-card" data-media-key="${esc(key)}">
          <div class="card-bg"><div class="card-bg-scrim"></div></div>
          <div class="card-main">
            <div class="demon-slot">
              <img class="demon-icon" referrerpolicy="no-referrer" src="${esc(DEMON_ICONS[lvl.diff] || "")}" alt="${esc(DIFF_LABELS[lvl.diff] || lvl.diff)}" title="${esc(DIFF_LABELS[lvl.diff] || lvl.diff)}">
            </div>
            <div class="card-thumb" hidden></div>
            <div class="card-body">
              <div class="card-title-row">
                <span class="card-title">${esc(lvl.name)}</span>
                <span class="wr-badge verified">${esc(DIFF_LABELS[lvl.diff] || lvl.diff)}</span>
              </div>
              <div class="card-creator">Beaten by: ${esc((lvl.victors || []).join(", "))}</div>
              ${attPills ? `<div class="card-tags">${attPills}</div>` : ""}
            </div>
            <div class="card-right">
              ${idButtonHtml(lvl.id)}
            </div>
          </div>
        </article>
      `;
    }).join("") : `<div class="panel">Ничего не найдено</div>`;

    attachCardMedia(containerEl, mediaMap);
  }

  function switchTab(tab) {
    activeTab = tab;
    activeTier = "ALL";
    if (location.hash !== "#" + tab) history.replaceState(null, "", "#" + tab);
    renderFilters();
    renderCards();
  }

  tabBtns.forEach((btn) => btn.addEventListener("click", () => switchTab(btn.dataset.tab)));
  filtersEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-tier]");
    if (!btn) return;
    activeTier = btn.dataset.tier;
    renderFilters();
    renderCards();
  });
  containerEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-tier-jump]");
    if (!btn) return;
    activeTier = activeTier === btn.dataset.tierJump ? "ALL" : btn.dataset.tierJump;
    renderFilters();
    renderCards();
  });
  searchEl.addEventListener("input", (e) => {
    query = e.target.value;
    renderCards();
  });
  window.addEventListener("hashchange", () => switchTab(getTabFromHash()));

  switchTab(getTabFromHash());
}

function initRoulette() {
  const view = document.getElementById("roulette-view");
  if (!view) return;

  const poolSel = document.getElementById("r-pool");
  const startBtn = document.getElementById("r-start");
  const stageEl = document.getElementById("r-stage");
  const logEl = document.getElementById("r-log");
  const scoreEl = document.getElementById("r-score");
  const STORAGE_KEY = "ewasion_roulette_v1";

  function buildPool(kind) {
    const main = getSorted(window.MAIN_LIST || []).map((l, i) => ({ ...l, source: `Main #${i + 1}` }));
    const zoink = getSorted(window.ZOINK_LIST || []).map((l, i) => ({ ...l, source: `Zoink #${i + 1}` }));
    const beaten = (window.BEATEN_LIST || []).map((l) => ({ ...l, source: "Beaten" }));
    if (kind === "main") return main;
    if (kind === "zoink") return zoink;
    if (kind === "beaten") return beaten;
    return [...main, ...beaten];
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  let state = null;

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function startNewRun() {
    const kind = poolSel.value;
    const items = shuffle(buildPool(kind));
    state = {
      kind,
      queue: items,
      index: 0,
      target: 1,
      score: 0,
      finished: items.length === 0,
      log: []
    };
    saveState();
    render();
  }

  function stepNext(done, percentVal) {
    if (!state || state.finished) return;
    const current = state.queue[state.index];
    if (done) {
      const achieved = Math.max(state.target, Math.min(100, percentVal));
      state.score += 1;
      state.log.unshift({ name: current.name, id: current.id, status: `${achieved}%`, ok: true });
      if (achieved >= 100 || state.index + 1 >= state.queue.length) {
        state.finished = true;
      } else {
        state.index += 1;
        state.target = achieved + 1;
      }
    } else {
      state.log.unshift({ name: current.name, id: current.id, status: `SKIP (${state.target}%)`, ok: false });
      if (state.index + 1 >= state.queue.length) {
        state.finished = true;
      } else {
        state.index += 1;
      }
    }
    saveState();
    render();
  }

  function render() {
    if (!state) return;
    scoreEl.textContent = `Score: ${state.score}`;

    logEl.innerHTML = state.log.length
      ? state.log.map((item) => `
        <li>
          <span>${esc(item.name)} <span class="muted">(${esc(item.id)})</span></span>
          <span class="${item.ok ? "status-ok" : "status-skip"}">${esc(item.status)}</span>
        </li>`).join("")
      : `<li class="muted">Уровни еще не пройдены</li>`;

    if (state.finished) {
      stageEl.innerHTML = `
        <div class="panel-head"><span>Забег завершен</span><span class="meta-label">${state.score} cleared</span></div>
        <div class="r-target">${state.target >= 100 ? "100% WIN" : "STOP"}</div>
        <p class="muted">Нажми «Новый забег», чтобы крутить дальше.</p>
      `;
      return;
    }

    const lvl = state.queue[state.index];
    const stepHint = Math.min(100, state.target);
    const key = `roulette_${state.index}`;

    stageEl.innerHTML = `
      <div data-media-key="${key}">
        <div class="card-bg"><div class="card-bg-scrim"></div></div>
        <div class="r-stage-inner">
          <div class="panel-head">
            <span>${esc(lvl.source)}</span>
            <span class="meta-label">${state.index + 1} / ${state.queue.length}</span>
          </div>
          <div class="r-head-media">
            <div class="card-thumb" hidden></div>
            <div>
              <h2 style="font-size: 22px; font-weight: 700; margin-bottom: 8px;">${esc(lvl.name)}</h2>
              <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
                ${idButtonHtml(lvl.id)}
                ${lvl.creator ? `<span class="card-creator">by ${esc(lvl.creator)}</span>` : ""}
                ${lvl.skip ? `<span class="tag-pill tag-skip">SKIP ALLOWED</span>` : ""}
              </div>
            </div>
          </div>
          <div class="muted">Нужно сделать минимум:</div>
          <div class="r-target">${state.target}%</div>
          <div class="r-actions">
            <input id="r-percent-input" type="number" class="num-input" min="${state.target}" max="100" value="${stepHint}" style="width: 96px;">
            <button type="button" id="r-done-btn" class="btn btn-primary">Сделал (%)</button>
            <button type="button" id="r-skip-btn" class="btn">Скипнуть</button>
          </div>
        </div>
      </div>
    `;

    attachCardMedia(stageEl, new Map([[key, lvl]]));

    const pctInput = document.getElementById("r-percent-input");
    const submitDone = () => {
      const val = parseInt(pctInput.value, 10);
      if (Number.isNaN(val) || val < state.target || val > 100) return;
      stepNext(true, val);
    };

    document.getElementById("r-done-btn").addEventListener("click", submitDone);
    pctInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") submitDone();
    });
    document.getElementById("r-skip-btn").addEventListener("click", () => stepNext(false, 0));
  }

  startBtn.addEventListener("click", startNewRun);

  const saved = loadState();
  if (saved && Array.isArray(saved.queue) && saved.queue.length) {
    state = saved;
    poolSel.value = saved.kind || "main";
    render();
  } else {
    startNewRun();
  }
}

initHome();
initListPage();
initRoulette();
