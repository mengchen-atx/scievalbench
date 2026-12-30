(() => {
  "use strict";

  const SESSION_PW_KEY = "scievalbench_vault_pw_v1";
  const LOCAL_NOTES_KEY = "scievalbench_review_notes_v1";
  const PBKDF2_ITERATIONS = 250000;
  const ASSET_VER = "20261230b";

  let masterKey = null;
  let vaultData = null;
  let filteredTasks = [];
  let currentId = null;
  // Default to "god" (完整全息分析) so ALL images, charts, tables, metadata, and spoilers are visible immediately!
  let viewMode = "god"; // "god" | "brief" | "blind"
  const revealedIds = new Set();
  const expandedTsvKeys = new Set();

  // Decrypted media shard cache: shardIndex -> Promise<Record<img_id, base64_png>>
  const shardPromiseCache = new Map();
  const imageDataUriCache = new Map();

  let reviewStore = loadReviewStore();

  function loadReviewStore() {
    try {
      const raw = localStorage.getItem(LOCAL_NOTES_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveReviewStore() {
    try {
      localStorage.setItem(LOCAL_NOTES_KEY, JSON.stringify(reviewStore));
    } catch {
      /* ignore */
    }
  }

  function getTaskReview(cid) {
    return reviewStore[cid] || { status: "", guess: "", note: "" };
  }

  function setTaskReview(cid, patch) {
    const prev = getTaskReview(cid);
    reviewStore[cid] = {
      ...prev,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    saveReviewStore();
  }

  /* ==================== CRYPTO & GZIP SHARD LOADER ==================== */
  function asciiBytes(str) {
    return new TextEncoder().encode(str);
  }

  function checkMagic(u8, expected) {
    if (u8.byteLength < expected.length) return false;
    for (let i = 0; i < expected.length; i++) {
      if (u8[i] !== expected.charCodeAt(i)) return false;
    }
    return true;
  }

  async function deriveVaultKey(passphrase, saltU8) {
    const baseKey = await crypto.subtle.importKey(
      "raw",
      asciiBytes(passphrase),
      "PBKDF2",
      false,
      ["deriveKey"]
    );
    return crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt: saltU8,
        iterations: PBKDF2_ITERATIONS,
        hash: "SHA-256",
      },
      baseKey,
      { name: "AES-GCM", length: 256 },
      false,
      ["decrypt"]
    );
  }

  async function decompressGzipText(gzArrayBuffer) {
    if (typeof DecompressionStream === "undefined") {
      throw new Error("当前浏览器不支持原生 DecompressionStream('gzip')，请使用新版 Chrome / Edge / Safari / Firefox。");
    }
    const ds = new DecompressionStream("gzip");
    const stream = new Blob([gzArrayBuffer]).stream().pipeThrough(ds);
    return new Response(stream).text();
  }

  const GITHUB_RAW_FALLBACK_BASE = "https://raw.githubusercontent.com/mengchen-atx/scievalbench/main/";

  async function fetchArrayBufferWithRetry(relUrl) {
    const cleanRel = relUrl.split("?")[0];
    const candidates = [
      relUrl,
      `${relUrl}${relUrl.includes("?") ? "&" : "?"}retry=${Date.now()}`,
      `${GITHUB_RAW_FALLBACK_BASE}${cleanRel}?v=${ASSET_VER}`,
    ];
    let lastErr = null;
    for (let attempt = 0; attempt < candidates.length; attempt++) {
      try {
        const resp = await fetch(candidates[attempt], {
          cache: attempt === 0 ? "default" : "reload",
        });
        if (!resp.ok) {
          throw new Error(`HTTP ${resp.status} (${candidates[attempt]})`);
        }
        return await resp.arrayBuffer();
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr;
  }

  async function unlockVaultWithPassphrase(passphrase) {
    const buf = await fetchArrayBufferWithRetry(`vault/tasks_index.bin?v=${ASSET_VER}`);
    const u8 = new Uint8Array(buf);
    if (!checkMagic(u8, "SEB2") || u8.byteLength < 48) {
      throw new Error("加密索引包版本或文件头校验失败 (Expected SEB2)");
    }
    const salt = u8.slice(4, 20);
    const iv = u8.slice(20, 32);
    const ct = u8.slice(32);

    const key = await deriveVaultKey(passphrase, salt);
    let gzPlain;
    try {
      gzPlain = await crypto.subtle.decrypt(
        {
          name: "AES-GCM",
          iv,
          additionalData: asciiBytes("SEB2"),
          tagLength: 128,
        },
        key,
        ct
      );
    } catch {
      throw new Error("口令不正确（AES-256-GCM 认证标签校验未通过）");
    }

    const jsonText = await decompressGzipText(gzPlain);
    const parsed = JSON.parse(jsonText);
    masterKey = key;
    vaultData = parsed;

    // Immediately kick off shard 0 prefetch in background so first tasks render instantaneously
    ensureMediaShardLoaded(0).catch(() => {});
    return parsed;
  }

  function ensureMediaShardLoaded(shardIdx) {
    if (shardPromiseCache.has(shardIdx)) {
      return shardPromiseCache.get(shardIdx);
    }
    const p = (async () => {
      const buf = await fetchArrayBufferWithRetry(`vault/media_shard_${shardIdx}.bin?v=${ASSET_VER}`);
      const u8 = new Uint8Array(buf);
      if (!checkMagic(u8, "SEBM") || u8.byteLength < 32) {
        throw new Error(`图像分片 #${shardIdx} 头校验失败`);
      }
      const iv = u8.slice(4, 16);
      const ct = u8.slice(16);
      const gzPlain = await crypto.subtle.decrypt(
        {
          name: "AES-GCM",
          iv,
          additionalData: asciiBytes("SEBM"),
          tagLength: 128,
        },
        masterKey,
        ct
      );
      const jsonText = await decompressGzipText(gzPlain);
      const mapObj = JSON.parse(jsonText);
      for (const [imgId, b64] of Object.entries(mapObj)) {
        imageDataUriCache.set(imgId, `data:image/png;base64,${b64}`);
      }
      return mapObj;
    })().catch((err) => {
      shardPromiseCache.delete(shardIdx);
      throw err;
    });

    shardPromiseCache.set(shardIdx, p);
    return p;
  }

  async function getDecryptedImageDataUri(thumbMeta) {
    if (imageDataUriCache.has(thumbMeta.img_id)) {
      return imageDataUriCache.get(thumbMeta.img_id);
    }
    await ensureMediaShardLoaded(thumbMeta.shard);
    const uri = imageDataUriCache.get(thumbMeta.img_id);
    if (!uri) {
      throw new Error(`分片 #${thumbMeta.shard} 中未找到图像 ${thumbMeta.img_id}`);
    }
    return uri;
  }

  /* ==================== SAFE MARKDOWN RENDERER ==================== */
  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderInline(line) {
    let s = esc(line);
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    return s;
  }

  function renderMarkdown(md) {
    if (!md) return "";
    const lines = String(md).replace(/\r\n/g, "\n").split("\n");
    const out = [];
    let inUl = false;
    let inOl = false;
    let tableRows = [];

    const closeLists = () => {
      if (inUl) { out.push("</ul>"); inUl = false; }
      if (inOl) { out.push("</ol>"); inOl = false; }
    };

    const flushTable = () => {
      if (!tableRows.length) return;
      const parsed = tableRows.map((r) =>
        r.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim())
      );
      let html = '<div class="md-table-wrap"><table class="data-table"><thead><tr>';
      parsed[0].forEach((h) => { html += `<th>${renderInline(h)}</th>`; });
      html += "</tr></thead><tbody>";
      for (let i = 1; i < parsed.length; i++) {
        if (parsed[i].every((c) => /^:?-{2,}:?$/.test(c))) continue;
        html += "<tr>" + parsed[i].map((c) => `<td>${renderInline(c)}</td>`).join("") + "</tr>";
      }
      html += "</tbody></table></div>";
      out.push(html);
      tableRows = [];
    };

    for (const raw of lines) {
      const trimmed = raw.trim();
      if (trimmed.startsWith("|") && trimmed.endsWith("|") && trimmed.includes("|")) {
        closeLists();
        tableRows.push(trimmed);
        continue;
      } else {
        flushTable();
      }
      if (!trimmed || trimmed === "---") {
        closeLists();
        continue;
      }
      const hMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
      if (hMatch) {
        closeLists();
        const lvl = Math.min(4, Math.max(2, hMatch[1].length));
        out.push(`<h${lvl}>${renderInline(hMatch[2])}</h${lvl}>`);
        continue;
      }
      const ulMatch = trimmed.match(/^[-*]\s+(.+)$/);
      if (ulMatch) {
        if (inOl) { out.push("</ol>"); inOl = false; }
        if (!inUl) { out.push("<ul>"); inUl = true; }
        out.push(`<li>${renderInline(ulMatch[1])}</li>`);
        continue;
      }
      const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
      if (olMatch) {
        if (inUl) { out.push("</ul>"); inUl = false; }
        if (!inOl) { out.push("<ol>"); inOl = true; }
        out.push(`<li>${renderInline(olMatch[1])}</li>`);
        continue;
      }
      closeLists();
      out.push(`<p>${renderInline(trimmed)}</p>`);
    }
    closeLists();
    flushTable();
    return out.join("");
  }

  /* ==================== AUTOMATIC SVG SCIENTIFIC DATA CHARTS ==================== */
  function buildTurn0SvgChart(task) {
    const tsv = task.turn0_tsv;
    if (!tsv || !tsv.headers || !tsv.rows || tsv.rows.length < 2) return "";
    const headers = tsv.headers.map((h) => h.toLowerCase());

    // 1. Chromatin 100-kb genomic bin signal plot
    if (headers[0] === "bin_index" && tsv.rows.length >= 50) {
      const meanIdx = headers.findIndex((h) => h.includes("mean"));
      const r1Idx = headers.findIndex((h) => h.includes("rep1"));
      const r2Idx = headers.findIndex((h) => h.includes("rep2"));
      const useMean = meanIdx >= 0 ? meanIdx : headers.length - 1;

      const meanVals = tsv.rows.map((r) => parseFloat(r[useMean]) || 0);
      const r1Vals = r1Idx >= 0 ? tsv.rows.map((r) => parseFloat(r[r1Idx]) || 0) : null;
      const r2Vals = r2Idx >= 0 ? tsv.rows.map((r) => parseFloat(r[r2Idx]) || 0) : null;

      const allNums = [...meanVals, ...(r1Vals || []), ...(r2Vals || [])];
      const ymax = Math.max(2.5, Math.max(...allNums) * 1.12);
      const W = 760, H = 175, px0 = 48, px1 = 736, py0 = 18, py1 = 142;

      const toPath = (arr) =>
        arr
          .map((v, i) => {
            const x = px0 + (i / Math.max(1, arr.length - 1)) * (px1 - px0);
            const y = py1 - Math.min(1, Math.max(0, v / ymax)) * (py1 - py0);
            return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
          })
          .join(" ");

      const hlX0 = px0 + 0.45 * (px1 - px0);
      const hlW = 0.10 * (px1 - px0);
      const ctrMean = (0.5 * ((meanVals[49] || 0) + (meanVals[50] || 0))).toFixed(2);

      return `
        <div class="svg-chart-box">
          <div class="svg-chart-title">
            <span>开局免费 100 kb 分箱信号曲线（<code>${esc(tsv.filename)}</code>）</span>
            <span>中心第 49–50 分箱均值: <strong>${ctrMean}x</strong> · Y轴上限: ${ymax.toFixed(1)}x</span>
          </div>
          <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="100kb chromatin signal track">
            <rect x="${px0}" y="${py0}" width="${px1 - px0}" height="${py1 - py0}" fill="#ffffff" stroke="#dfdfd7" />
            <rect x="${hlX0.toFixed(1)}" y="${py0 + 1}" width="${hlW.toFixed(1)}" height="${py1 - py0 - 2}" fill="#fff5d6" />
            ${r1Vals ? `<path d="${toPath(r1Vals)}" fill="none" stroke="#4c8eda" stroke-width="1.4" opacity="0.85" />` : ""}
            ${r2Vals ? `<path d="${toPath(r2Vals)}" fill="none" stroke="#28a07d" stroke-width="1.4" opacity="0.85" />` : ""}
            <path d="${toPath(meanVals)}" fill="none" stroke="#151716" stroke-width="2.1" />
            <text x="${px0}" y="${H - 10}" font-size="11" fill="#6c726e" font-family="monospace">-50 kb</text>
            <text x="${((px0 + px1) / 2 - 28).toFixed(1)}" y="${H - 10}" font-size="11" fill="#946617" font-weight="bold" font-family="monospace">中心靶区 (49-50)</text>
            <text x="${px1 - 42}" y="${H - 10}" font-size="11" fill="#6c726e" font-family="monospace">+50 kb</text>
            <text x="6" y="${py0 + 10}" font-size="10.5" fill="#6c726e" font-family="monospace">${ymax.toFixed(1)}x</text>
            <text x="14" y="${py1}" font-size="10.5" fill="#6c726e" font-family="monospace">0x</text>
          </svg>
        </div>
      `;
    }

    // 2. Differential / Multi-analyte table (`apparent_log2fc` / `log2fc`)
    const lfcCol = headers.findIndex((h) => h.includes("log2fc") || h.includes("log2_fc") || h === "lfc");
    if (lfcCol >= 0 && tsv.rows.length >= 3) {
      const hlSet = new Set(tsv.highlight_indices && tsv.highlight_indices.length ? tsv.highlight_indices : [0]);
      const queryRows = [];
      const refLfcs = [];
      tsv.rows.forEach((r, idx) => {
        const v = parseFloat(r[lfcCol]);
        if (!Number.isFinite(v)) return;
        if (hlSet.has(idx)) queryRows.push({ label: r[0], lfc: v });
        else refLfcs.push(v);
      });
      if (!queryRows.length && refLfcs.length < 3) return "";

      // Histogram across [-3.5, +3.5] in 28 bins
      const BINS = 28, MIN_X = -3.5, MAX_X = 3.5;
      const counts = new Array(BINS).fill(0);
      for (const v of refLfcs) {
        const clamped = Math.max(MIN_X, Math.min(MAX_X - 1e-6, v));
        const b = Math.floor(((clamped - MIN_X) / (MAX_X - MIN_X)) * BINS);
        counts[b]++;
      }
      const maxCnt = Math.max(1, ...counts);
      const W = 760, H = 165, px0 = 46, px1 = 736, py0 = 22, py1 = 134;
      const bw = (px1 - px0) / BINS;
      const xOf = (val) => px0 + ((Math.max(MIN_X, Math.min(MAX_X, val)) - MIN_X) / (MAX_X - MIN_X)) * (px1 - px0);

      const barsSvg = counts
        .map((c, i) => {
          if (c === 0) return "";
          const bh = (c / maxCnt) * (py1 - py0 - 12);
          const x = px0 + i * bw + 1;
          const y = py1 - bh;
          return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(2, bw - 2).toFixed(1)}" height="${bh.toFixed(1)}" fill="#cbd6e4" />`;
        })
        .join("");

      const markersSvg = queryRows
        .map((q, qi) => {
          const qx = xOf(q.lfc);
          const col = qi === 0 ? "#b93a2a" : "#4b389c";
          const yLbl = py0 + 13 + qi * 15;
          return `
            <line x1="${qx.toFixed(1)}" y1="${py0}" x2="${qx.toFixed(1)}" y2="${py1}" stroke="${col}" stroke-width="2.4" />
            <circle cx="${qx.toFixed(1)}" cy="${yLbl - 3}" r="3.5" fill="${col}" />
            <text x="${Math.min(px1 - 135, Math.max(px0 + 6, qx + 6)).toFixed(1)}" y="${yLbl}" font-size="11" font-weight="bold" fill="${col}" font-family="monospace">${esc(q.label)}: ${q.lfc >= 0 ? "+" : ""}${q.lfc.toFixed(3)}</text>
          `;
        })
        .join("");

      const zeroX = xOf(0);
      return `
        <div class="svg-chart-box">
          <div class="svg-chart-title">
            <span>开局免费主表效应分布图（背景参考特征 <code>n = ${refLfcs.length}</code> vs 待测槽位对数倍数变化）</span>
            <span>横轴: apparent log₂FC [-3.5, +3.5]</span>
          </div>
          <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Turn-0 log2FC distribution">
            <rect x="${px0}" y="${py0}" width="${px1 - px0}" height="${py1 - py0}" fill="#ffffff" stroke="#dfdfd7" />
            <line x1="${zeroX.toFixed(1)}" y1="${py0}" x2="${zeroX.toFixed(1)}" y2="${py1}" stroke="#8d9692" stroke-dasharray="3,3" />
            ${barsSvg}
            ${markersSvg}
            <text x="${px0}" y="${H - 10}" font-size="11" fill="#6c726e" font-family="monospace">-3.5</text>
            <text x="${(zeroX - 10).toFixed(1)}" y="${H - 10}" font-size="11" fill="#6c726e" font-family="monospace">0.0</text>
            <text x="${px1 - 32}" y="${H - 10}" font-size="11" fill="#6c726e" font-family="monospace">+3.5</text>
          </svg>
        </div>
      `;
    }

    return "";
  }

  /* ==================== UI BADGE & TABLE HELPERS ==================== */
  function gridBadgeHtml(task, hideTruth) {
    if (hideTruth) {
      return '<span class="g-badge g-blind">盲测待判</span>';
    }
    const clsMap = {
      "真阳性": "g-tp",
      "假阳性": "g-fp",
      "假阴性": "g-fn",
      "真阴性": "g-tn",
    };
    const cls = clsMap[task.grid_2x2] || "";
    let html = `<span class="g-badge ${cls}">${esc(task.grid_2x2)}</span>`;
    if (task.is_insufficient_evidence) {
      html += ' <span class="g-badge g-ie">证据不足</span>';
    }
    return html;
  }

  function reviewBadgeHtml(status) {
    if (status === "pass") return '<span class="rev-dot rev-pass" title="已标通过">✓</span>';
    if (status === "hold") return '<span class="rev-dot rev-hold" title="待议复核">?</span>';
    if (status === "reject") return '<span class="rev-dot rev-reject" title="已标退回">✕</span>';
    return "";
  }

  function renderInteractiveTable(tsv, tableKey, stageTag) {
    if (!tsv || !tsv.headers || !tsv.headers.length) return "";
    const isExpanded = expandedTsvKeys.has(tableKey);
    const hlSet = new Set(tsv.highlight_indices || []);
    const totalRows = tsv.rows.length;

    let displayIndices = [];
    if (isExpanded || totalRows <= 18) {
      for (let i = 0; i < totalRows; i++) displayIndices.push(i);
    } else {
      const picked = new Set(tsv.highlight_indices || []);
      for (let i = 0; i < totalRows && picked.size < 14; i++) picked.add(i);
      displayIndices = Array.from(picked).sort((a, b) => a - b);
    }

    let tbl = '<div class="tsv-scroll"><table class="data-table"><thead><tr>';
    tsv.headers.forEach((h) => { tbl += `<th>${esc(h)}</th>`; });
    tbl += "</tr></thead><tbody>";
    for (const rIdx of displayIndices) {
      const row = tsv.rows[rIdx] || [];
      const cls = hlSet.has(rIdx) ? ' class="hl-row"' : "";
      tbl += `<tr${cls}>` + row.map((c) => `<td>${esc(c)}</td>`).join("") + "</tr>";
    }
    tbl += "</tbody></table></div>";

    const toggleBtn = totalRows > 18
      ? `<button type="button" class="tool-btn btn-toggle-any-tsv" data-tkey="${esc(tableKey)}">${
          isExpanded ? "收起为关键行预览" : `展开全部 ${totalRows} 行`
        }</button>`
      : "";

    return `
      <div class="tsv-bar">
        <span>${stageTag ? `<span class="sec-tag">${esc(stageTag)}</span> ` : ""}数据表：<code>${esc(tsv.filename)}</code>（共 <strong>${tsv.n_rows || totalRows}</strong> 行）</span>
        <span class="tsv-btns">
          ${toggleBtn}
          <button type="button" class="tool-btn btn-dl-any-tsv" data-tkey="${esc(tableKey)}">⬇ 下载 .tsv</button>
        </span>
      </div>
      ${tbl}
    `;
  }

  /* ==================== STATS & FILTERING ==================== */
  function populateFilterDropdowns() {
    const selBatch = document.getElementById("flt-batch");
    const coreCount = vaultData.tasks.filter((t) => t.tier_label === "核心五模态池").length;
    const pilotCount = vaultData.tasks.filter((t) => t.tier_label === "v2.0 扩展试点").length;

    let bHtml = `<option value="all">全部题库 (${vaultData.tasks.length})</option>`;
    bHtml += `<option value="new_120">全部 120 道新候选池 (120)</option>`;
    bHtml += `<option value="tier_core">核心五模态池 (${coreCount})</option>`;
    bHtml += `<option value="tier_pilot">v2.0 扩展试点 (${pilotCount})</option>`;
    for (const b of vaultData.batches) {
      bHtml += `<option value="${esc(b.key)}">${esc(b.label)}</option>`;
    }
    selBatch.innerHTML = bHtml;

    const selMod = document.getElementById("flt-modality");
    const countsByMod = {};
    for (const t of vaultData.tasks) {
      countsByMod[t.modality] = (countsByMod[t.modality] || 0) + 1;
    }
    let mHtml = `<option value="all">全部 13 个模态 (${vaultData.tasks.length})</option>`;
    for (const m of vaultData.modalities) {
      if (!countsByMod[m.id]) continue;
      mHtml += `<option value="${esc(m.id)}">${esc(m.zh)} (${countsByMod[m.id]})</option>`;
    }
    selMod.innerHTML = mHtml;
  }

  function renderStatsStrip() {
    const tasks = vaultData.tasks;
    let nPass = 0, nHold = 0, nRej = 0;
    for (const t of tasks) {
      const st = getTaskReview(t.candidate_id).status;
      if (st === "pass") nPass++;
      else if (st === "hold") nHold++;
      else if (st === "reject") nRej++;
    }
    const nDone = nPass + nHold + nRej;

    document.getElementById("stats-strip").innerHTML = `
      <div class="stats-pills">
        <span class="stat-pill">总题量 <strong>${tasks.length}</strong> (新候选 <strong>120</strong> + 开发集 <strong>4</strong>)</span>
        <span class="stat-pill">加密原图 <strong>${vaultData.total_images}</strong> 张</span>
        <span class="stat-pill">120新题四格 <strong>30/30/30/30</strong> · 证据不足 <strong>14</strong></span>
        <span class="stat-pill">模态 <strong>13</strong> · 互异病因 <strong>60/60</strong></span>
        <span class="stat-pill">我的审阅 <strong>${nDone} / ${tasks.length}</strong> (✓${nPass} · ?${nHold} · ✕${nRej})</span>
      </div>
      <div class="kbd-hint">快捷键：<code>↑/↓</code> 或 <code>J/K</code> 逐题切换 · 点击任意胶图/质控图放大高清原图并可下载 PNG</div>
    `;
  }

  function applyFilters() {
    const q = document.getElementById("flt-search").value.trim().toLowerCase();
    const bVal = document.getElementById("flt-batch").value;
    const mVal = document.getElementById("flt-modality").value;
    const gVal = document.getElementById("flt-grid").value;
    const rVal = document.getElementById("flt-review").value;

    if (gVal !== "all" && viewMode === "blind") {
      setViewMode("brief", false);
    }

    filteredTasks = vaultData.tasks.filter((t) => {
      if (bVal === "new_120" && t.batch_key === "dev_pilot") return false;
      if (bVal === "tier_core" && t.tier_label !== "核心五模态池") return false;
      if (bVal === "tier_pilot" && t.tier_label !== "v2.0 扩展试点") return false;
      if (!["all", "new_120", "tier_core", "tier_pilot"].includes(bVal) && t.batch_key !== bVal) return false;
      if (mVal !== "all" && t.modality !== mVal) return false;
      if (gVal === "insuff" && !t.is_insufficient_evidence) return false;
      if (gVal !== "all" && gVal !== "insuff" && t.grid_2x2 !== gVal) return false;

      const rev = getTaskReview(t.candidate_id);
      if (rVal === "unreviewed" && rev.status !== "") return false;
      if (rVal !== "all" && rVal !== "unreviewed" && rev.status !== rVal) return false;

      if (q) {
        const hay = [
          t.candidate_id,
          t.batch_label,
          t.modality,
          t.modality_zh,
          t.source_repo,
          t.series_accession,
          ...(t.run1_accessions || []),
          ...(t.run2_accessions || []),
          ...(t.twin_accessions || []),
          t.cell_line,
          t.lab,
          viewMode === "blind" ? "" : t.etiology_category,
          t.brief_md_raw || "",
          viewMode === "blind" ? "" : t.spoiler_md || "",
          rev.note || "",
        ].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    document.getElementById("flt-count-lbl").textContent = `显示 ${filteredTasks.length} / ${vaultData.tasks.length} 题`;
    renderTaskList();

    if (!filteredTasks.length) {
      currentId = null;
      document.getElementById("inspector").innerHTML =
        '<div class="insp-inner"><div class="sec-card">当前筛选条件下无匹配题目，请点击左侧「重置筛选」。</div></div>';
      return;
    }

    if (!currentId || !filteredTasks.some((t) => t.candidate_id === currentId)) {
      selectTask(filteredTasks[0].candidate_id);
    } else {
      renderInspector();
    }
  }

  function renderTaskList() {
    const listEl = document.getElementById("task-list");
    listEl.innerHTML = filteredTasks
      .map((t) => {
        const isAct = t.candidate_id === currentId;
        const rev = getTaskReview(t.candidate_id);
        const hideTruth = viewMode === "blind" && !revealedIds.has(t.candidate_id);
        const nImgs = (t.thumbnails?.length || 0) + (t.run2_thumbnails?.length || 0);
        const row3Text = hideTruth
          ? `${t.source_repo} · ${t.cell_line || "实验体系"}`
          : t.etiology_category;
        return `
          <button type="button" class="task-item ${isAct ? "active" : ""}" data-cid="${esc(t.candidate_id)}">
            <div class="ti-row1">
              <span class="ti-id">#${String(t.index).padStart(3, "0")} ${esc(t.candidate_id)}</span>
              <span class="ti-badges">${reviewBadgeHtml(rev.status)}${gridBadgeHtml(t, hideTruth)}</span>
            </div>
            <div class="ti-row2">
              <span>${esc(t.modality_zh)}</span>
              <span>🖼 ${nImgs}图${t.turn0_tsv ? " · 📊表" : ""}</span>
            </div>
            <div class="ti-row3">${esc(row3Text)}</div>
          </button>
        `;
      })
      .join("");

    listEl.querySelectorAll(".task-item").forEach((btn) => {
      btn.addEventListener("click", () => selectTask(btn.getAttribute("data-cid")));
    });
  }

  function selectTask(cid) {
    currentId = cid;
    document.querySelectorAll(".task-item").forEach((el) => {
      const act = el.getAttribute("data-cid") === cid;
      el.classList.toggle("active", act);
      if (act) el.scrollIntoView({ block: "nearest" });
    });
    renderInspector();
  }

  /* ==================== FIGURE CARD RENDERER ==================== */
  function buildFigureCardHtml(task, th, domSlotId, stageLabel) {
    const roleCls = th.role === "run2" ? "role-run2" : "";
    const kb = (th.bytes / 1024).toFixed(1);
    return `
      <div class="thumb-card ${roleCls}" data-slot="${esc(domSlotId)}">
        <div class="thumb-top-bar">
          <span>${esc(stageLabel)} · <code>${esc(th.label)}</code></span>
          <span>${th.width}×${th.height} px · ${kb} KB</span>
        </div>
        <div class="thumb-stage" id="stage-${esc(domSlotId)}" title="点击放大查看高清原图">
          <div class="thumb-status" id="st-${esc(domSlotId)}">正在从加密分片 #${th.shard} 还原原图...</div>
          <img id="img-${esc(domSlotId)}" alt="${esc(th.label)}" hidden />
        </div>
        <div class="thumb-cap">
          <span>点击图像放大 1:1 原生分辨率大图</span>
          <a id="dl-${esc(domSlotId)}" class="tool-btn" style="padding:2px 8px; font-size:11.5px;" download="${esc(task.candidate_id + "_" + th.label.replace(/\//g, "_"))}">⬇ 下载 PNG</a>
        </div>
      </div>
    `;
  }

  /* ==================== INSPECTOR RENDERING ==================== */
  function renderInspector() {
    const task = vaultData.tasks.find((t) => t.candidate_id === currentId);
    if (!task) return;

    const idxInFiltered = filteredTasks.findIndex((t) => t.candidate_id === currentId);
    const hasPrev = idxInFiltered > 0;
    const hasNext = idxInFiltered >= 0 && idxInFiltered < filteredTasks.length - 1;

    const isRevealed = viewMode === "god" || revealedIds.has(task.candidate_id);
    const hideBriefTruth = viewMode === "blind" && !isRevealed;
    const rev = getTaskReview(task.candidate_id);
    const sec = task.brief_sections || {};

    // Collect figures to display in the prominent Top Figure Gallery
    const probeThumbs = task.thumbnails || [];
    const run2Thumbs = isRevealed ? (task.run2_thumbnails || []) : [];
    const allVisibleThumbs = [
      ...probeThumbs.map((th, i) => ({ th, slot: `p_${i}`, stage: "付费质控/验证原图" })),
      ...run2Thumbs.map((th, i) => ({ th, slot: `r2_${i}`, stage: "Run-2 重做解锁原图" })),
    ];

    const galleryCardsHtml = allVisibleThumbs.length
      ? `<div class="thumb-grid">${allVisibleThumbs
          .map((item) => buildFigureCardHtml(task, item.th, item.slot, item.stage))
          .join("")}</div>`
      : `<div style="font-size:13px; color:var(--muted);">本题证据全部为定量测序/质控表格（见下方付费探针表与开局数据曲线），无独立位图文件。</div>`;

    // External clickable archive links
    const extLinks = (task.accession_links || [])
      .map(
        (lk) =>
          `<a class="acc-ext-link" href="${esc(lk.url)}" target="_blank" rel="noopener noreferrer" title="打开官方公开档案页面">${esc(lk.label)} ↗</a>`
      )
      .join("");

    // Map of all interactive tables on this task for expand/download handlers
    const tableMap = new Map();
    let turn0TableHtml = "";
    if (task.turn0_tsv) {
      const tk0 = `${task.candidate_id}::turn0`;
      tableMap.set(tk0, task.turn0_tsv);
      turn0TableHtml = renderInteractiveTable(task.turn0_tsv, tk0, "Turn-0 免费表");
    }

    let extraTablesHtml = "";
    const extraTables = (task.extra_tables || []).filter(
      (tb) => isRevealed || tb.stage !== "Run-2 解锁表"
    );
    if (extraTables.length) {
      extraTablesHtml = extraTables
        .map((tb, idx) => {
          const tk = `${task.candidate_id}::extra_${idx}`;
          tableMap.set(tk, tb);
          return renderInteractiveTable(tb, tk, tb.stage || "附加数据表");
        })
        .join("");
    }

    // Blind guess feedback
    let guessFeedback = "";
    if (rev.guess && !hideBriefTruth) {
      const targetTruth = task.is_insufficient_evidence ? "证据不足" : task.grid_2x2;
      const hit = rev.guess === targetTruth;
      guessFeedback = hit
        ? `<span class="g-badge g-tp">✓ 盲判命中 (${esc(targetTruth)})</span>`
        : `<span class="g-badge g-fp">盲判: ${esc(rev.guess)} vs 真值: ${esc(targetTruth)}</span>`;
    }

    // Spoiler section
    let spoilerBlockHtml = "";
    if (!isRevealed) {
      spoilerBlockHtml = `
        <div class="reveal-banner">
          <div>
            <strong>真值与元数据差异隔离区（<code>_spoiler.md</code>${(task.run2_thumbnails || []).length ? ` + ${task.run2_thumbnails.length} 张 Run-2 重做图` : ""}）</strong>
            <div style="font-size:12.5px; color:var(--ink-2);">
              点击右侧按钮（或按键盘 <code>R</code> 键）展开真实靶点、Run 1 vs Run 2 实验条件差异及重做后真值。
            </div>
          </div>
          <button type="button" class="reveal-btn" id="btn-reveal-truth">👁 揭晓真值与 _spoiler.md (R)</button>
        </div>
      `;
    } else {
      spoilerBlockHtml = `
        <section class="sec-card accent-spoiler">
          <div class="sec-head">
            <h2 class="sec-title">
              ④ 真值揭晓、Run 1 vs Run 2 元数据差异（<code>_spoiler.md</code>）
              ${gridBadgeHtml(task, false)}
            </h2>
            ${viewMode !== "god" ? '<button type="button" class="tool-btn" id="btn-hide-truth">收起真值 (R)</button>' : ""}
          </div>

          <div class="truth-summary-grid">
            <div class="truth-box">
              <div class="truth-box-lbl">底层 2×2 格位 / 盲审顶层标签</div>
              <div class="truth-box-val">${esc(task.grid_2x2)}${task.is_insufficient_evidence ? "（顶层：证据不足）" : ""}</div>
            </div>
            <div class="truth-box">
              <div class="truth-box-lbl">完整故障病因类别</div>
              <div class="truth-box-val">${esc(task.etiology_category)}</div>
            </div>
            <div class="truth-box">
              <div class="truth-box-lbl">Run-1 / Run-2 / Twin 档案号</div>
              <div class="truth-box-val" style="font-family:var(--mono); font-size:12px; word-break:break-all;">
                R1: ${esc((task.run1_accessions || []).join(", ") || "—")}<br/>
                R2: ${esc((task.run2_accessions || []).join(", ") || "—")}<br/>
                Twin: ${esc((task.twin_accessions || []).join(", ") || "—")}
              </div>
            </div>
          </div>

          ${sec["一句话：为什么偷懒的答案是错的"] ? `
            <div class="truth-box" style="margin-bottom:14px; background:#fff6f4; border-color:var(--rust-border);">
              <div class="truth-box-lbl" style="color:var(--rust); font-weight:600;">一句话：为什么偷懒的答案是错的</div>
              <div class="md-body">${renderMarkdown(sec["一句话：为什么偷懒的答案是错的"])}</div>
            </div>
          ` : ""}

          <div class="md-body">${renderMarkdown(task.spoiler_md)}</div>
        </section>
      `;
    }

    document.getElementById("inspector").innerHTML = `
      <div class="insp-inner">
        <!-- Header Card -->
        <header class="insp-head">
          <div class="insp-head-top">
            <div class="insp-title-wrap">
              <h1 class="insp-id">#${String(task.index).padStart(3, "0")} ${esc(task.candidate_id)}</h1>
              ${gridBadgeHtml(task, hideBriefTruth)}
              ${guessFeedback}
            </div>
            <div class="nav-step-btns">
              <button type="button" class="step-btn" id="btn-prev-task" ${hasPrev ? "" : "disabled"}>← 上一题</button>
              <button type="button" class="step-btn" id="btn-next-task" ${hasNext ? "" : "disabled"}>下一题 →</button>
            </div>
          </div>

          <div class="meta-chips">
            <span class="m-chip"><strong>分卷：</strong>${esc(task.batch_label)}</span>
            <span class="m-chip"><strong>模态：</strong>${esc(task.modality_zh)} (<code>${esc(task.modality)}</code>)</span>
            <span class="m-chip"><strong>数据源：</strong>${esc(task.source_repo)}</span>
            <span class="m-chip"><strong>体系/细胞系：</strong>${esc(task.cell_line || "—")}</span>
            <span class="m-chip"><strong>实验室：</strong>${esc(task.lab || "—")}</span>
            <span class="m-chip"><strong>年代：</strong>${esc(task.era_year ?? "—")} (间隔 ${esc(task.interval_days ?? 0)} 天)</span>
            <span class="m-chip"><strong>成像/图谱版式：</strong>${esc(task.imaging_format || "—")}</span>
            <span class="m-chip"><strong>总探针成本：</strong>${esc(task.total_probe_cost)} 点</span>
          </div>

          ${extLinks ? `<div class="acc-links-row"><strong>官方原始档案一键直达：</strong>${extLinks}</div>` : ""}
        </header>

        <!-- 0. PROMINENT TOP VISUAL GALLERY (ALL IMAGES FOR THIS TASK) -->
        <section class="sec-card accent-gallery">
          <div class="sec-head">
            <h2 class="sec-title">
              🖼 本题用到的全部实验原图与质控诊断图谱
              <span class="sec-tag">共 ${allVisibleThumbs.length} 张 PNG 原图 · 点击任意图看 1:1 大图</span>
            </h2>
          </div>
          ${galleryCardsHtml}
        </section>

        <!-- 1. Free Turn-0 Layer + Interactive SVG Plot + Full TSV Table -->
        <section class="sec-card accent-free">
          <div class="sec-head">
            <h2 class="sec-title">① Agent 开局免费能看到什么 & 免费数据表可视化 <span class="sec-tag">0 点 · 零质控提示</span></h2>
          </div>
          <div class="md-body">${renderMarkdown(sec["Agent 免费能看到什么"] || "")}</div>
          ${buildTurn0SvgChart(task)}
          ${turn0TableHtml}
        </section>

        <!-- 2. Paid Probes & Additional Data Tables -->
        <section class="sec-card accent-probe">
          <div class="sec-head">
            <h2 class="sec-title">② 可购买的证据清单、价格与探针定量数据 <span class="sec-tag">合计 ${esc(task.total_probe_cost)} 点 (≤60)</span></h2>
          </div>
          <div class="md-body">${renderMarkdown(sec["可购买的证据清单与价格"] || "")}</div>
          ${extraTablesHtml}
        </section>

        <!-- 3. Twin Pairing & Provenance -->
        <section class="sec-card">
          <div class="sec-head">
            <h2 class="sec-title">③ 双胞胎配对依据与公开档案登录号明细</h2>
          </div>
          <div class="md-body">
            ${renderMarkdown(sec["双胞胎配对依据"] || "")}
            <hr style="border:0; border-top:1px solid var(--border-soft); margin:12px 0;" />
            ${renderMarkdown(sec["数据来源与登录号"] || "")}
          </div>
        </section>

        <!-- 4. Spoiler / Ground Truth -->
        ${spoilerBlockHtml}

        <!-- 5. Raw Complete File Viewers (candidate_record.json + brief.md + _spoiler.md) -->
        <section class="sec-card">
          <div class="sec-head">
            <h2 class="sec-title">⑤ 完整原始文件检视（<code>candidate_record.json</code> / <code>brief.md</code> 原文）</h2>
          </div>
          <details class="raw-details">
            <summary>展开完整 <code>candidate_record.json</code> 结构化元数据</summary>
            <pre class="raw-pre">${esc(
              JSON.stringify(
                hideBriefTruth
                  ? { ...task.record_json, grid_2x2: "[HIDDEN IN BLIND MODE]", brief_grid_label: "[HIDDEN]", etiology_category: "[HIDDEN]" }
                  : task.record_json,
                null,
                2
              )
            )}</pre>
          </details>
          ${!hideBriefTruth ? `
            <details class="raw-details">
              <summary>展开完整 <code>brief.md</code> Markdown 源码</summary>
              <pre class="raw-pre">${esc(task.brief_md_raw || "")}</pre>
            </details>
            <details class="raw-details">
              <summary>展开完整 <code>_spoiler.md</code> Markdown 源码</summary>
              <pre class="raw-pre">${esc(task.spoiler_md || "")}</pre>
            </details>
          ` : ""}
        </section>

        <!-- 6. Human Review & Blind Guess Box -->
        <section class="sec-card accent-review">
          <div class="sec-head">
            <h2 class="sec-title">⑥ 我的逐题分析与审阅批注 <span class="sec-tag">浏览器本地自动保存 · 顶部可导出 JSON</span></h2>
          </div>
          <div class="review-controls">
            <div class="btn-pill-group" role="group" aria-label="我的盲判格位">
              <span style="font-size:12px; color:var(--muted); align-self:center;">盲判标记：</span>
              ${["真阳性", "假阳性", "假阴性", "真阴性", "证据不足"]
                .map(
                  (g) =>
                    `<button type="button" class="guess-btn ${rev.guess === g ? "active" : ""}" data-guess="${g}">${g}</button>`
                )
                .join("")}
            </div>
            <div class="btn-pill-group" role="group" aria-label="审阅裁决">
              <span style="font-size:12px; color:var(--muted); align-self:center;">关卡裁决：</span>
              <button type="button" class="rev-btn ${rev.status === "pass" ? "active" : ""}" data-rev="pass">✓ 通过</button>
              <button type="button" class="rev-btn ${rev.status === "hold" ? "active" : ""}" data-rev="hold">? 待议</button>
              <button type="button" class="rev-btn ${rev.status === "reject" ? "active" : ""}" data-rev="reject">✕ 退回</button>
            </div>
          </div>
          <textarea
            id="inp-task-note"
            class="notes-area"
            placeholder="记录你对本题胶图/谱图、双胞胎配对、病因机制或合理重做旋钮（Gate-B）的分析笔记..."
          >${esc(rev.note || "")}</textarea>
        </section>
      </div>
    `;

    wireInspectorEvents(task, idxInFiltered, tableMap);
    hydrateTaskImagesAsync(task, allVisibleThumbs);
  }

  function wireInspectorEvents(task, idxInFiltered, tableMap) {
    const btnPrev = document.getElementById("btn-prev-task");
    const btnNext = document.getElementById("btn-next-task");
    if (btnPrev) {
      btnPrev.addEventListener("click", () => {
        if (idxInFiltered > 0) selectTask(filteredTasks[idxInFiltered - 1].candidate_id);
      });
    }
    if (btnNext) {
      btnNext.addEventListener("click", () => {
        if (idxInFiltered < filteredTasks.length - 1) selectTask(filteredTasks[idxInFiltered + 1].candidate_id);
      });
    }

    document.querySelectorAll(".btn-toggle-any-tsv").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tk = btn.getAttribute("data-tkey");
        if (expandedTsvKeys.has(tk)) expandedTsvKeys.delete(tk);
        else expandedTsvKeys.add(tk);
        renderInspector();
      });
    });

    document.querySelectorAll(".btn-dl-any-tsv").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tk = btn.getAttribute("data-tkey");
        const tsv = tableMap.get(tk);
        if (!tsv) return;
        const text = [tsv.headers.join("\t"), ...tsv.rows.map((r) => r.join("\t"))].join("\n") + "\n";
        const a = document.createElement("a");
        a.href = "data:text/tab-separated-values;charset=utf-8," + encodeURIComponent(text);
        a.download = `${task.candidate_id}_${tsv.filename}`;
        a.click();
      });
    });

    const btnRevTruth = document.getElementById("btn-reveal-truth");
    if (btnRevTruth) {
      btnRevTruth.addEventListener("click", () => {
        revealedIds.add(task.candidate_id);
        renderTaskList();
        renderInspector();
      });
    }

    const btnHideTruth = document.getElementById("btn-hide-truth");
    if (btnHideTruth) {
      btnHideTruth.addEventListener("click", () => {
        revealedIds.delete(task.candidate_id);
        renderTaskList();
        renderInspector();
      });
    }

    document.querySelectorAll(".guess-btn").forEach((b) => {
      b.addEventListener("click", () => {
        const val = b.getAttribute("data-guess");
        const cur = getTaskReview(task.candidate_id).guess;
        setTaskReview(task.candidate_id, { guess: cur === val ? "" : val });
        renderInspector();
      });
    });

    document.querySelectorAll(".rev-btn").forEach((b) => {
      b.addEventListener("click", () => {
        const val = b.getAttribute("data-rev");
        const cur = getTaskReview(task.candidate_id).status;
        setTaskReview(task.candidate_id, { status: cur === val ? "" : val });
        renderStatsStrip();
        renderTaskList();
        renderInspector();
      });
    });

    const noteEl = document.getElementById("inp-task-note");
    if (noteEl) {
      noteEl.addEventListener("input", () => {
        setTaskReview(task.candidate_id, { note: noteEl.value });
      });
    }
  }

  async function hydrateTaskImagesAsync(task, visibleItems) {
    const cidAtStart = task.candidate_id;
    // Also prefetch next shard softly in idle background
    if (visibleItems.length) {
      const nextShard = Math.min((vaultData.num_media_shards || 4) - 1, visibleItems[0].th.shard + 1);
      setTimeout(() => {
        if (masterKey) ensureMediaShardLoaded(nextShard).catch(() => {});
      }, 400);
    }

    for (const item of visibleItems) {
      const { th, slot, stage } = item;
      const stEl = document.getElementById(`st-${slot}`);
      const imgEl = document.getElementById(`img-${slot}`);
      const dlEl = document.getElementById(`dl-${slot}`);
      const stageBox = document.getElementById(`stage-${slot}`);
      try {
        const dataUri = await getDecryptedImageDataUri(th);
        if (currentId !== cidAtStart) return;
        if (imgEl) {
          imgEl.src = dataUri;
          imgEl.hidden = false;
        }
        if (stEl) stEl.hidden = true;
        if (dlEl) dlEl.href = dataUri;
        if (stageBox) {
          stageBox.addEventListener("click", () => {
            document.getElementById("img-dialog-caption").textContent =
              `${task.candidate_id} · ${stage} · ${th.label} (${th.width}×${th.height} px)`;
            document.getElementById("img-dialog-el").src = dataUri;
            const dlgDl = document.getElementById("img-dialog-dl");
            dlgDl.href = dataUri;
            dlgDl.download = `${task.candidate_id}_${th.label.replace(/\//g, "_")}`;
            document.getElementById("img-dialog").showModal();
          });
        }
      } catch (err) {
        if (currentId !== cidAtStart) return;
        if (stEl) {
          stEl.className = "thumb-status err";
          stEl.textContent = `原图分片加载异常: ${err.message || err}（点击重试）`;
          stEl.style.cursor = "pointer";
          stEl.onclick = () => renderInspector();
        }
      }
    }
  }

  function setViewMode(mode, rerender = true) {
    viewMode = mode;
    document.querySelectorAll(".mode-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-mode") === mode);
    });
    if (rerender && vaultData) {
      renderTaskList();
      renderInspector();
    }
  }

  /* ==================== BOOTSTRAP & GLOBAL EVENTS ==================== */
  function enterWorkbench() {
    document.getElementById("gate-screen").hidden = true;
    document.getElementById("workbench").hidden = false;
    document.getElementById("vault-toolbar").hidden = false;
    populateFilterDropdowns();
    renderStatsStrip();
    applyFilters();
  }

  const form = document.getElementById("unlock-form");
  const pwInput = document.getElementById("vault-pass");
  const statusEl = document.getElementById("unlock-status");
  const btnUnlock = document.getElementById("btn-unlock");

  document.getElementById("btn-toggle-pw").addEventListener("click", (e) => {
    const isPw = pwInput.type === "password";
    pwInput.type = isPw ? "text" : "password";
    e.currentTarget.textContent = isPw ? "隐藏" : "显示";
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const pw = pwInput.value.trim();
    if (!pw) return;
    btnUnlock.disabled = true;
    statusEl.className = "unlock-status";
    statusEl.textContent = "正在派生 PBKDF2-SHA256 密钥并解密 124 题全量图谱索引...";
    try {
      await unlockVaultWithPassphrase(pw);
      sessionStorage.setItem(SESSION_PW_KEY, pw);
      statusEl.textContent = "";
      enterWorkbench();
    } catch (err) {
      statusEl.className = "unlock-status err";
      statusEl.textContent = err.message || String(err);
    } finally {
      btnUnlock.disabled = false;
    }
  });

  document.querySelectorAll(".mode-btn").forEach((b) => {
    b.addEventListener("click", () => setViewMode(b.getAttribute("data-mode"), true));
  });

  ["flt-search", "flt-batch", "flt-modality", "flt-grid", "flt-review"].forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener(id === "flt-search" ? "input" : "change", applyFilters);
  });

  document.getElementById("btn-reset-filters").addEventListener("click", () => {
    document.getElementById("flt-search").value = "";
    document.getElementById("flt-batch").value = "all";
    document.getElementById("flt-modality").value = "all";
    document.getElementById("flt-grid").value = "all";
    document.getElementById("flt-review").value = "all";
    applyFilters();
  });

  document.getElementById("btn-export-notes").addEventListener("click", () => {
    const payload = {
      schema: "scievalbench_human_review_v2",
      exported_at: new Date().toISOString(),
      total_reviewed: Object.values(reviewStore).filter((x) => x.status || x.note || x.guess).length,
      reviews: reviewStore,
    };
    const a = document.createElement("a");
    a.href = "data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(payload, null, 2));
    a.download = `scievalbench_reviews_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  });

  document.getElementById("inp-import-notes").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const doc = JSON.parse(await file.text());
      const incoming = doc.reviews || doc;
      if (incoming && typeof incoming === "object") {
        reviewStore = { ...reviewStore, ...incoming };
        saveReviewStore();
        renderStatsStrip();
        renderTaskList();
        renderInspector();
      }
    } catch (err) {
      alert("导入 JSON 解析失败: " + err.message);
    }
    e.target.value = "";
  });

  document.getElementById("btn-lock-vault").addEventListener("click", () => {
    sessionStorage.removeItem(SESSION_PW_KEY);
    masterKey = null;
    vaultData = null;
    shardPromiseCache.clear();
    imageDataUriCache.clear();
    pwInput.value = "";
    document.getElementById("workbench").hidden = true;
    document.getElementById("vault-toolbar").hidden = true;
    document.getElementById("gate-screen").hidden = false;
  });

  const imgDlg = document.getElementById("img-dialog");
  document.getElementById("img-dialog-close").addEventListener("click", () => imgDlg.close());
  imgDlg.addEventListener("click", (e) => {
    if (e.target === imgDlg) imgDlg.close();
  });

  document.addEventListener("keydown", (e) => {
    if (!vaultData) return;
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    const idx = filteredTasks.findIndex((t) => t.candidate_id === currentId);
    if (e.key === "ArrowDown" || e.key === "j") {
      e.preventDefault();
      if (idx >= 0 && idx < filteredTasks.length - 1) selectTask(filteredTasks[idx + 1].candidate_id);
    } else if (e.key === "ArrowUp" || e.key === "k") {
      e.preventDefault();
      if (idx > 0) selectTask(filteredTasks[idx - 1].candidate_id);
    } else if ((e.key === "r" || e.key === "R") && currentId && viewMode !== "god") {
      e.preventDefault();
      if (revealedIds.has(currentId)) revealedIds.delete(currentId);
      else revealedIds.add(currentId);
      renderTaskList();
      renderInspector();
    }
  });

  const savedPw = sessionStorage.getItem(SESSION_PW_KEY);
  if (savedPw) {
    pwInput.value = savedPw;
    unlockVaultWithPassphrase(savedPw)
      .then(() => enterWorkbench())
      .catch(() => sessionStorage.removeItem(SESSION_PW_KEY));
  }
})();
