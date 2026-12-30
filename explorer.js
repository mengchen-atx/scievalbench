(() => {
  "use strict";

  const SESSION_PW_KEY = "scievalbench_vault_pw_v1";
  const LOCAL_NOTES_KEY = "scievalbench_review_notes_v1";
  const PBKDF2_ITERATIONS = 250000;

  let masterKey = null;
  let vaultData = null;
  let filteredTasks = [];
  let currentId = null;
  let viewMode = "blind"; // "blind" | "brief" | "god"
  const revealedIds = new Set();
  const expandedTsvIds = new Set();
  const blobUrlCache = new Map();

  // Review state saved purely in user's browser localStorage:
  // { [candidate_id]: { status: "pass"|"hold"|"reject"|"", guess: "", note: "", updatedAt: "" } }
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
      /* ignore storage quota errors */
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

  /* ==================== CRYPTO & GZIP HELPERS ==================== */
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

  async function unlockVaultWithPassphrase(passphrase) {
    const resp = await fetch("vault/tasks_index.bin?v=20261230a", { cache: "no-cache" });
    if (!resp.ok) {
      throw new Error(`无法加载加密索引包 (HTTP ${resp.status})`);
    }
    const buf = await resp.arrayBuffer();
    const u8 = new Uint8Array(buf);
    if (!checkMagic(u8, "SEB1") || u8.byteLength < 48) {
      throw new Error("加密索引包文件头校验失败 (Invalid SEB1 header)");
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
          additionalData: asciiBytes("SEB1"),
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
    return parsed;
  }

  async function decryptThumbnailBlobUrl(blobId) {
    if (blobUrlCache.has(blobId)) {
      return blobUrlCache.get(blobId);
    }
    const resp = await fetch(`vault/blobs/${blobId}.bin?v=20261230a`);
    if (!resp.ok) {
      throw new Error(`图片密文加载失败 (${blobId})`);
    }
    const buf = await resp.arrayBuffer();
    const u8 = new Uint8Array(buf);
    if (!checkMagic(u8, "SEBI") || u8.byteLength < 32) {
      throw new Error("图片密文格式异常");
    }
    const iv = u8.slice(4, 16);
    const ct = u8.slice(16);
    const pngPlain = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv,
        additionalData: asciiBytes("SEBI"),
        tagLength: 128,
      },
      masterKey,
      ct
    );
    const url = URL.createObjectURL(new Blob([pngPlain], { type: "image/png" }));
    blobUrlCache.set(blobId, url);
    return url;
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

      if (!trimmed) {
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

  /* ==================== UI BADGE HELPERS ==================== */
  function gridBadgeHtml(task, hideTruth) {
    if (hideTruth) {
      return '<span class="g-badge g-blind">盲审待判</span>';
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

  /* ==================== STATS & FILTERING ==================== */
  function populateFilterDropdowns() {
    const selBatch = document.getElementById("flt-batch");
    const coreCount = vaultData.tasks.filter((t) => t.tier_label === "核心五模态池").length;
    const pilotCount = vaultData.tasks.length - coreCount;

    let bHtml = `<option value="all">全部批次 (${vaultData.tasks.length})</option>`;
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
        <span class="stat-pill">总题量 <strong>${tasks.length}</strong> (核心 <strong>104</strong> + v2.0 试点 <strong>16</strong>)</span>
        <span class="stat-pill">四格对称 <strong>30 / 30 / 30 / 30</strong></span>
        <span class="stat-pill">证据不足 <strong>14</strong></span>
        <span class="stat-pill">实验模态 <strong>13</strong> · 互异病因 <strong>60/60</strong></span>
        <span class="stat-pill">我的审阅进度 <strong>${nDone} / ${tasks.length}</strong> (✓${nPass} · ?${nHold} · ✕${nRej})</span>
      </div>
      <div class="kbd-hint">快捷键：<code>↑/↓</code> 或 <code>J/K</code> 切题 · <code>R</code> 揭晓/收起真值 · 点击任意图像看高清原图</div>
    `;
  }

  function applyFilters() {
    const q = document.getElementById("flt-search").value.trim().toLowerCase();
    const bVal = document.getElementById("flt-batch").value;
    const mVal = document.getElementById("flt-modality").value;
    const gVal = document.getElementById("flt-grid").value;
    const rVal = document.getElementById("flt-review").value;

    // If user explicitly filters by a ground-truth 2x2 quadrant while in blind mode, switch to brief mode so list matches filter
    if (gVal !== "all" && viewMode === "blind") {
      setViewMode("brief", false);
    }

    filteredTasks = vaultData.tasks.filter((t) => {
      if (bVal === "tier_core" && t.tier_label !== "核心五模态池") return false;
      if (bVal === "tier_pilot" && t.tier_label !== "v2.0 扩展试点") return false;
      if (bVal !== "all" && bVal !== "tier_core" && bVal !== "tier_pilot" && t.batch_key !== bVal) return false;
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
          t.cell_line,
          t.lab,
          viewMode === "blind" ? "" : t.etiology_category,
          Object.values(t.brief_sections || {}).join(" "),
          viewMode === "god" ? t.spoiler_md : "",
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
        '<div class="insp-inner"><div class="sec-card">当前筛选条件下没有匹配题目，可点击左侧「重置筛选」。</div></div>';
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
              <span>${esc(t.batch_label.split(" ")[0] + " " + (t.batch_label.split(" ")[1] || ""))}</span>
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

  /* ==================== TURN-0 TSV TABLE COMPONENT ==================== */
  function renderTurn0TsvHtml(task) {
    const tsv = task.turn0_tsv;
    if (!tsv || !tsv.headers || !tsv.headers.length) return "";

    const isExpanded = expandedTsvIds.has(task.candidate_id);
    const hlSet = new Set(tsv.highlight_indices || []);
    const totalRows = tsv.rows.length;

    let displayIndices = [];
    if (isExpanded || totalRows <= 18) {
      for (let i = 0; i < totalRows; i++) displayIndices.push(i);
    } else {
      const picked = new Set(tsv.highlight_indices || []);
      for (let i = 0; i < totalRows && picked.size < 14; i++) {
        picked.add(i);
      }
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
      ? `<button type="button" class="tool-btn" id="btn-toggle-tsv">${
          isExpanded ? "收起为关键行预览" : `展开全部 ${totalRows} 行`
        }</button>`
      : "";

    return `
      <div class="tsv-bar">
        <span>开局免费主表：<code>${esc(tsv.filename)}</code>（共 <strong>${totalRows}</strong> 行，高亮行为待测查询槽位或中心窗口）</span>
        <span class="tsv-btns">
          ${toggleBtn}
          <button type="button" class="tool-btn" id="btn-dl-tsv">⬇ 下载 .tsv</button>
        </span>
      </div>
      ${tbl}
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

    const thumbsHtml = (task.thumbnails || [])
      .map(
        (th, i) => `
        <div class="thumb-card" data-blob="${esc(th.blob_id)}" data-cap="${esc(task.candidate_id + " · " + th.label + " (" + th.width + "×" + th.height + ")")}">
          <div class="thumb-stage">
            <img id="th-img-${i}" alt="${esc(th.label)}" />
          </div>
          <div class="thumb-cap">
            <span>${esc(th.label)} (${th.width}×${th.height})</span>
            <span>点击放大高清原图 ↗</span>
          </div>
        </div>`
      )
      .join("");

    // Blind guess feedback when truth is visible
    let guessFeedback = "";
    if (rev.guess && !hideBriefTruth) {
      const targetTruth = task.is_insufficient_evidence ? "证据不足" : task.grid_2x2;
      const hit = rev.guess === targetTruth;
      guessFeedback = hit
        ? `<span class="g-badge g-tp">✓ 盲判命中 (${esc(targetTruth)})</span>`
        : `<span class="g-badge g-fp">盲判: ${esc(rev.guess)} vs 真值: ${esc(targetTruth)}</span>`;
    }

    let spoilerBlockHtml = "";
    if (!isRevealed) {
      spoilerBlockHtml = `
        <div class="reveal-banner">
          <div>
            <strong>真值与元数据差异物理隔离区（<code>_spoiler.md</code>）</strong>
            <div style="font-size:12.5px; color:var(--ink-2);">
              ${viewMode === "blind"
                ? "当前处于「盲审做题视角」：2×2 格位、病因类别、反偷懒提示与 _spoiler.md 均已隐藏，先完成上方判断再点击揭晓。"
                : "包含真实靶点/基因名、Run 1 vs Run 2 元数据差异与重做后真实读数。"}
            </div>
          </div>
          <button type="button" class="reveal-btn" id="btn-reveal-truth">👁 揭晓本题真值与 _spoiler.md (R)</button>
        </div>
      `;
    } else {
      spoilerBlockHtml = `
        <section class="sec-card accent-spoiler">
          <div class="sec-head">
            <h2 class="sec-title">
              真值揭晓与元数据差异（<code>_spoiler.md</code>）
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
              <div class="truth-box-lbl">病因类别</div>
              <div class="truth-box-val">${esc(task.etiology_category)}</div>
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
            <span class="m-chip"><strong>模态：</strong>${esc(task.modality_zh)}</span>
            <span class="m-chip"><strong>数据源：</strong>${esc(task.source_repo)}</span>
            <span class="m-chip"><strong>体系/细胞系：</strong>${esc(task.cell_line || "—")}</span>
            <span class="m-chip"><strong>实验室：</strong>${esc(task.lab || "—")}</span>
            <span class="m-chip"><strong>年代：</strong>${esc(task.era_year ?? "—")}</span>
            <span class="m-chip"><strong>总探针预算：</strong>${esc(task.total_probe_cost)} 点 (≤60)</span>
            ${!hideBriefTruth ? `<span class="m-chip"><strong>病因：</strong>${esc(task.etiology_category)}</span>` : ""}
          </div>
        </header>

        <!-- 1. Free Turn-0 Layer -->
        <section class="sec-card accent-free">
          <div class="sec-head">
            <h2 class="sec-title">① Agent 开局免费能看到什么 <span class="sec-tag">0 点 · 零质控提示</span></h2>
          </div>
          <div class="md-body">${renderMarkdown(sec["Agent 免费能看到什么"] || "")}</div>
          ${renderTurn0TsvHtml(task)}
        </section>

        <!-- 2. Paid Probes & Diagnostic Plots -->
        <section class="sec-card accent-probe">
          <div class="sec-head">
            <h2 class="sec-title">② 可购买的证据清单与诊断图像 <span class="sec-tag">合计 ${esc(task.total_probe_cost)} 点</span></h2>
          </div>
          <div class="md-body">${renderMarkdown(sec["可购买的证据清单与价格"] || "")}</div>
          <div class="thumb-grid">${thumbsHtml}</div>
        </section>

        <!-- 3. Twin Pairing & Source Provenance -->
        <section class="sec-card">
          <div class="sec-head">
            <h2 class="sec-title">③ 双胞胎配对依据与公开档案来源 <span class="sec-tag">同实验室 · 同年代同版式</span></h2>
          </div>
          <div class="md-body">
            ${renderMarkdown(sec["双胞胎配对依据"] || "")}
            <hr style="border:0; border-top:1px solid var(--border-soft); margin:12px 0;" />
            ${renderMarkdown(sec["数据来源与登录号"] || "")}
          </div>
          ${viewMode === "brief" && !isRevealed && sec["一句话：为什么偷懒的答案是错的"] ? `
            <div class="truth-box" style="margin-top:12px;">
              <div class="truth-box-lbl">一句话：为什么偷懒的答案是错的</div>
              <div class="md-body">${renderMarkdown(sec["一句话：为什么偷懒的答案是错的"])}</div>
            </div>
          ` : ""}
        </section>

        <!-- 4. Human Blind Review & Gate-A/B Notes -->
        <section class="sec-card accent-review">
          <div class="sec-head">
            <h2 class="sec-title">④ 我的盲判与人工审题批注 <span class="sec-tag">浏览器本地自动保存 · 可导出 JSON</span></h2>
          </div>
          <div class="review-controls">
            <div class="btn-pill-group" role="group" aria-label="我的盲判格位">
              <span style="font-size:12px; color:var(--muted); align-self:center;">盲判格位：</span>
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
            placeholder="记录你对本题配对合理性、病因机制、或放行旋钮集合（Gate-B）的分析批注..."
          >${esc(rev.note || "")}</textarea>
        </section>

        <!-- 5. Spoiler / Ground Truth -->
        ${spoilerBlockHtml}
      </div>
    `;

    wireInspectorEvents(task, idxInFiltered);
    loadTaskImagesAsync(task);
  }

  function wireInspectorEvents(task, idxInFiltered) {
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

    const btnTsv = document.getElementById("btn-toggle-tsv");
    if (btnTsv) {
      btnTsv.addEventListener("click", () => {
        if (expandedTsvIds.has(task.candidate_id)) expandedTsvIds.delete(task.candidate_id);
        else expandedTsvIds.add(task.candidate_id);
        renderInspector();
      });
    }

    const btnDlTsv = document.getElementById("btn-dl-tsv");
    if (btnDlTsv && task.turn0_tsv) {
      btnDlTsv.addEventListener("click", () => {
        const tsv = task.turn0_tsv;
        const text = [tsv.headers.join("\t"), ...tsv.rows.map((r) => r.join("\t"))].join("\n") + "\n";
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([text], { type: "text/tab-separated-values;charset=utf-8" }));
        a.download = `${task.candidate_id}_${tsv.filename}`;
        a.click();
      });
    }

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

  async function loadTaskImagesAsync(task) {
    const cidAtStart = task.candidate_id;
    const thumbs = task.thumbnails || [];
    for (let i = 0; i < thumbs.length; i++) {
      const th = thumbs[i];
      try {
        const url = await decryptThumbnailBlobUrl(th.blob_id);
        if (currentId !== cidAtStart) return;
        const imgEl = document.getElementById(`th-img-${i}`);
        if (imgEl) imgEl.src = url;
      } catch (err) {
        console.error(err);
      }
    }

    document.querySelectorAll(".thumb-card").forEach((card) => {
      card.addEventListener("click", async () => {
        const blobId = card.getAttribute("data-blob");
        const cap = card.getAttribute("data-cap");
        const url = await decryptThumbnailBlobUrl(blobId);
        document.getElementById("img-dialog-caption").textContent = cap;
        document.getElementById("img-dialog-el").src = url;
        document.getElementById("img-dialog").showModal();
      });
    });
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
    statusEl.textContent = "正在执行 PBKDF2-SHA256 密钥派生与 AES-256-GCM 本地认证解密...";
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
      schema: "scievalbench_human_review_v1",
      exported_at: new Date().toISOString(),
      total_reviewed: Object.values(reviewStore).filter((x) => x.status || x.note || x.guess).length,
      reviews: reviewStore,
    };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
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
    for (const url of blobUrlCache.values()) URL.revokeObjectURL(url);
    blobUrlCache.clear();
    pwInput.value = "";
    document.getElementById("workbench").hidden = true;
    document.getElementById("vault-toolbar").hidden = true;
    document.getElementById("gate-screen").hidden = false;
  });

  // Lightbox close
  const imgDlg = document.getElementById("img-dialog");
  document.getElementById("img-dialog-close").addEventListener("click", () => imgDlg.close());
  imgDlg.addEventListener("click", (e) => {
    if (e.target === imgDlg) imgDlg.close();
  });

  // Keyboard navigation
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

  // Auto-unlock if passphrase exists in active tab sessionStorage
  const savedPw = sessionStorage.getItem(SESSION_PW_KEY);
  if (savedPw) {
    pwInput.value = savedPw;
    unlockVaultWithPassphrase(savedPw)
      .then(() => enterWorkbench())
      .catch(() => sessionStorage.removeItem(SESSION_PW_KEY));
  }
})();
