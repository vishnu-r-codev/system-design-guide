(function () {
    "use strict";

    const STORAGE_KEY = "sysdesign_field_guide_v1";

    const defaultState = {
        theme: window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
        reducedMotion: false,
        completed: {}, // { [id]: true }
        notes: {},     // { [id]: string }
        quizAnswers: {}, // { [questionId]: optionIndex }
        navCollapsed: {}, // { [groupId]: true }
        sidebarCollapsed: false,
        searchQuery: "",
        glossaryCategory: "all"
    };

    let state = loadState();

    function loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return { ...defaultState };
            return { ...defaultState, ...JSON.parse(raw) };
        } catch {
            return { ...defaultState };
        }
    }

    function saveState() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch {
            // Ignore storage quota errors in private mode
        }
    }

    // DOM References
    const roadmapMount = document.getElementById("roadmap-mount");
    const playbookMount = document.getElementById("playbook-mount");
    const hldMount = document.getElementById("hld-mount");
    const lldMount = document.getElementById("lld-mount");
    const casesGrid = document.getElementById("cases-grid");
    const glossaryGrid = document.getElementById("glossary-grid");
    const quizMount = document.getElementById("quiz-mount");
    const searchInput = document.getElementById("global-search");
    const glossarySelect = document.getElementById("glossary-category");
    const termModalEl = document.getElementById("term-modal");
    const termModalCloseBtn = document.getElementById("term-modal-close-btn");

    // Term lookup map for auto-linking plain-language definitions
    const termMap = new Map();
    (window.GLOSSARY_TERMS || []).forEach((item) => {
        termMap.set(item.term.toLowerCase(), item);
    });

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    // Theme & Motion Initialization
    function applyPreferences() {
        document.documentElement.setAttribute("data-theme", state.theme);
        const themeIcon = document.getElementById("theme-icon");
        const themeLabel = document.getElementById("theme-label");
        if (state.theme === "dark") {
            themeIcon.textContent = "☀";
            themeLabel.textContent = "Light";
        } else {
            themeIcon.textContent = "☾";
            themeLabel.textContent = "Dark";
        }

        document.body.classList.toggle("reduced-motion", Boolean(state.reducedMotion));
        const motionBtn = document.getElementById("motion-toggle");
        const motionLabel = document.getElementById("motion-label");
        motionBtn.setAttribute("aria-pressed", String(Boolean(state.reducedMotion)));
        motionLabel.textContent = state.reducedMotion ? "Reduced" : "Auto";

        document.body.classList.toggle("sidebar-collapsed", Boolean(state.sidebarCollapsed));
        const menuBtn = document.getElementById("mobile-nav-btn");
        if (menuBtn) {
            const mobile = window.matchMedia && window.matchMedia("(max-width: 960px)").matches;
            const sideEl = document.getElementById("side-nav");
            menuBtn.setAttribute("aria-expanded", mobile ? String(Boolean(sideEl && sideEl.classList.contains("open"))) : String(!state.sidebarCollapsed));
        }
    }

    document.getElementById("theme-toggle").addEventListener("click", () => {
        state.theme = state.theme === "dark" ? "light" : "dark";
        saveState();
        applyPreferences();
    });

    document.getElementById("motion-toggle").addEventListener("click", () => {
        state.reducedMotion = !state.reducedMotion;
        saveState();
        applyPreferences();
    });

    // Progress Tracking
    function updateProgress() {
        const total =
            (window.HLD_MODULES || []).length +
            (window.LLD_MODULES || []).length +
            (window.CASE_STUDIES || []).length;
        const doneCount = Object.values(state.completed).filter(Boolean).length;
        const pct = total > 0 ? Math.min(100, Math.round((doneCount / total) * 100)) : 0;
        document.getElementById("progress-text").textContent = `${doneCount} / ${total} Done (${pct}%)`;
        document.getElementById("progress-fill").style.width = `${pct}%`;
    }

    function toggleCompleted(id) {
        state.completed[id] = !state.completed[id];
        if (!state.completed[id]) delete state.completed[id];
        saveState();
        updateProgress();
        renderAll();
    }

    function matchesFilter(_item, searchableText) {
        const q = state.searchQuery.trim().toLowerCase();
        if (!q) return true;
        return searchableText.toLowerCase().includes(q);
    }

    // Render Term Badges as clickable buttons opening the term detail modal
    function renderTermBadges(terms) {
        if (!terms || !terms.length) return "";
        return terms
            .map((t) => `<button type="button" class="term-ref" data-term="${escapeHtml(t)}">${escapeHtml(t)}</button>`)
            .join(" · ");
    }

    // Render Curriculum Module Card (HLD & LLD)
    function createModuleCard(mod, index) {
        const isDone = Boolean(state.completed[mod.id]);
        const card = document.createElement("article");
        card.className = `card module-card ${isDone ? "completed" : ""}`;

        const metricsHtml = (mod.metrics || [])
            .map((m) => `<span class="badge badge-metric">${escapeHtml(m)}</span>`)
            .join("");
        const tagsHtml = (mod.tags || [])
            .map((t) => `<span class="badge">${escapeHtml(t)}</span>`)
            .join("");

        const tableHtml = mod.comparison
            ? `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>${mod.comparison.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr>
          </thead>
          <tbody>
            ${mod.comparison.rows
                .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`)
                .join("")}
          </tbody>
        </table>
      </div>`
            : "";

        card.innerHTML = `
      <div class="module-header">
        <div class="module-title-group">
          <div class="badge-row">
            <span class="badge">Module ${index + 1}</span>
            ${isDone ? '<span class="badge badge-done">✓ Completed</span>' : ""}
            ${tagsHtml}
            ${metricsHtml}
          </div>
          <h3>${escapeHtml(mod.title)}</h3>
          <p class="module-summary">${escapeHtml(mod.summary)}</p>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-ghost btn-sm toggle-done-btn">
            ${isDone ? "✓ Completed" : "Mark Complete"}
          </button>
          <button type="button" class="btn btn-primary btn-sm toggle-expand-btn" aria-expanded="true">
            Collapse
          </button>
        </div>
      </div>

      <div class="module-body">
        <div class="detail-grid">
          <div class="info-box">
            <h4>How It Works (Step-by-Step)</h4>
            <ol>${mod.howItWorks.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>
          </div>
          <div class="info-box">
            <h4>Why Chosen &amp; When It Fails</h4>
            <p><strong>Why Chosen:</strong> ${escapeHtml(mod.whyChosen)}</p>
            <p style="margin-top:8px;"><strong>Failure Trigger:</strong> ${escapeHtml(mod.whenItFails)}</p>
            <p style="margin-top:8px;"><strong>Key Terms (click for details):</strong> ${renderTermBadges(mod.keyTerms)}</p>
          </div>
        </div>
        ${tableHtml}
      </div>
    `;

        card.querySelector(".toggle-done-btn").addEventListener("click", () => toggleCompleted(mod.id));

        const bodyEl = card.querySelector(".module-body");
        const expandBtn = card.querySelector(".toggle-expand-btn");
        expandBtn.addEventListener("click", () => {
            const collapsed = bodyEl.classList.toggle("collapsed");
            expandBtn.textContent = collapsed ? "Expand Deep Dive" : "Collapse";
            expandBtn.setAttribute("aria-expanded", String(!collapsed));
        });

        return card;
    }

    function getPageHldPool() {
        const all = window.HLD_MODULES || [];
        if (!hldMount || !hldMount.dataset.hldIds) return all;
        const idSet = new Set(hldMount.dataset.hldIds.split(",").map((s) => s.trim()).filter(Boolean));
        return all.filter((m) => idSet.has(m.id));
    }

    function renderCurriculum() {
        if (hldMount) {
            const pool = getPageHldPool();
            const hldList = pool.filter((m) => matchesFilter(m, JSON.stringify(m)));
            hldMount.innerHTML = "";
            hldList.forEach((m, i) => {
                const globalIdx = (window.HLD_MODULES || []).findIndex((x) => x.id === m.id);
                hldMount.appendChild(createModuleCard(m, globalIdx >= 0 ? globalIdx : i));
            });
            const hldCountEl = document.getElementById("hld-count");
            if (hldCountEl) hldCountEl.textContent = `${hldList.length} of ${pool.length} modules`;
        }

        if (lldMount) {
            const pool = window.LLD_MODULES || [];
            const lldList = pool.filter((m) => matchesFilter(m, JSON.stringify(m)));
            lldMount.innerHTML = "";
            lldList.forEach((m, i) => lldMount.appendChild(createModuleCard(m, i)));
            const lldCountEl = document.getElementById("lld-count");
            if (lldCountEl) lldCountEl.textContent = `${lldList.length} of ${pool.length} modules`;
        }
    }

    // =========================================================================
    // CAPACITY & LATENCY ESTIMATOR
    // =========================================================================
    const PRESETS = {
        shortener: { dau: 100000000, writes: 0.1, rw: 100, peak: 3, writeBytes: 500, readBytes: 500, hit: 90, p99: 15, rf: 3, years: 5 },
        feed: { dau: 50000000, writes: 2, rw: 10, peak: 3.5, writeBytes: 1024, readBytes: 16384, hit: 92, p99: 120, rf: 3, years: 5 },
        chat: { dau: 100000000, writes: 100, rw: 1.2, peak: 3, writeBytes: 256, readBytes: 256, hit: 80, p99: 50, rf: 3, years: 5 },
        metrics: { dau: 100000, writes: 86400, rw: 0.05, peak: 2, writeBytes: 64, readBytes: 4096, hit: 70, p99: 200, rf: 3, years: 2 }
    };

    function formatNumber(n) {
        if (n >= 1e12) return (n / 1e12).toFixed(2) + " T";
        if (n >= 1e9) return (n / 1e9).toFixed(2) + " B";
        if (n >= 1e6) return (n / 1e6).toFixed(2) + " M";
        if (n >= 1e3) return (n / 1e3).toFixed(2) + " K";
        return n.toFixed(1);
    }

    function formatBytes(bytes) {
        const units = ["B", "KB", "MB", "GB", "TB", "PB"];
        let idx = 0;
        let val = bytes;
        while (val >= 1024 && idx < units.length - 1) {
            val /= 1024;
            idx++;
        }
        return `${val.toFixed(2)} ${units[idx]}`;
    }

    function calculateCapacity() {
        if (!document.getElementById("estimator-form")) return;
        const dau = Math.max(1, Number(document.getElementById("est-dau").value) || 0);
        const writesPerUser = Math.max(0, Number(document.getElementById("est-writes").value) || 0);
        const rwRatio = Math.max(0.01, Number(document.getElementById("est-rw").value) || 1);
        const peakMult = Math.max(1, Number(document.getElementById("est-peak").value) || 1);
        const writeBytes = Math.max(1, Number(document.getElementById("est-write-bytes").value) || 1);
        const readBytes = Math.max(1, Number(document.getElementById("est-read-bytes").value) || 1);
        const hitPct = Math.min(99.9, Math.max(0, Number(document.getElementById("est-hit").value) || 0));
        const p99Ms = Math.max(1, Number(document.getElementById("est-p99").value) || 10);
        const rf = Math.max(1, Number(document.getElementById("est-rf").value) || 1);
        const years = Math.max(0.1, Number(document.getElementById("est-years").value) || 1);

        const dailyWrites = dau * writesPerUser;
        const avgWriteQps = dailyWrites / 86400;
        const peakWriteQps = avgWriteQps * peakMult;

        const dailyReads = dailyWrites * rwRatio;
        const avgReadQps = dailyReads / 86400;
        const peakReadQps = avgReadQps * peakMult;

        const totalPeakQps = peakWriteQps + peakReadQps;
        const dbOriginReadQps = peakReadQps * (1 - hitPct / 100);

        // Little's Law: L = lambda * W
        const concurrentInFlight = totalPeakQps * (p99Ms / 1000);

        // Bandwidth
        const peakIngressBps = peakWriteQps * writeBytes;
        const peakEgressBps = peakReadQps * readBytes;

        // Storage & Working-Set Cache (20% of daily read footprint)
        const dailyRawStorage = dailyWrites * writeBytes;
        const horizonStorage = dailyRawStorage * 365 * years * rf * 1.25; // +25% index/fragmentation overhead
        const hotCacheRam = Math.min(dailyRawStorage * 0.25, (dailyReads * 0.2 * readBytes) / 20);

        const metrics = [
            { label: "Avg / Peak Write QPS", val: `${formatNumber(avgWriteQps)} / ${formatNumber(peakWriteQps)}`, sub: `${formatNumber(dailyWrites)} writes/day` },
            { label: "Avg / Peak Read QPS", val: `${formatNumber(avgReadQps)} / ${formatNumber(peakReadQps)}`, sub: `${formatNumber(dailyReads)} reads/day` },
            { label: "DB Origin Read QPS", val: `${formatNumber(dbOriginReadQps)} QPS`, sub: `After ${hitPct}% cache hit offload` },
            { label: "Little's Law Concurrency", val: `${Math.ceil(concurrentInFlight).toLocaleString()} reqs`, sub: `L = λ (${formatNumber(totalPeakQps)}) × W (${p99Ms}ms)` },
            { label: "Peak Egress Bandwidth", val: `${formatBytes(peakEgressBps)}/s`, sub: `${((peakEgressBps * 8) / 1e9).toFixed(2)} Gbps outbound` },
            { label: `${years}-Yr Replicated Storage`, val: formatBytes(horizonStorage), sub: `RF=${rf} + 25% index overhead` },
            { label: "Est. Hot Cache RAM", val: formatBytes(Math.max(256 * 1024 * 1024, hotCacheRam)), sub: "20% Pareto working set" },
            { label: "Est. DB Write Shards", val: `${Math.max(1, Math.ceil(peakWriteQps / 15000))} shards`, sub: "Assuming ~15k sustained writes/shard" }
        ];

        document.getElementById("estimator-results").innerHTML = metrics
            .map(
                (m) => `
        <div class="metric-tile">
          <div class="m-label">${escapeHtml(m.label)}</div>
          <div class="m-val">${escapeHtml(m.val)}</div>
          <div class="m-sub">${escapeHtml(m.sub)}</div>
        </div>`
            )
            .join("");

        const notesEl = document.getElementById("estimator-notes");
        notesEl.innerHTML = (window.CAPACITY_FORMULAS || [])
            .map((f) => `<p><strong>${escapeHtml(f.name)}:</strong> <code>${escapeHtml(f.formula)}</code> — ${escapeHtml(f.note)}</p>`)
            .join("");
    }

    const estimatorFormEl = document.getElementById("estimator-form");
    if (estimatorFormEl) {
        estimatorFormEl.addEventListener("input", calculateCapacity);
        document.querySelectorAll(".preset-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                const p = PRESETS[btn.dataset.preset];
                if (!p) return;
                document.getElementById("est-dau").value = p.dau;
                document.getElementById("est-writes").value = p.writes;
                document.getElementById("est-rw").value = p.rw;
                document.getElementById("est-peak").value = p.peak;
                document.getElementById("est-write-bytes").value = p.writeBytes;
                document.getElementById("est-read-bytes").value = p.readBytes;
                document.getElementById("est-hit").value = p.hit;
                document.getElementById("est-p99").value = p.p99;
                document.getElementById("est-rf").value = p.rf;
                document.getElementById("est-years").value = p.years;
                calculateCapacity();
            });
        });
    }

    // =========================================================================
    // INTERACTIVE ARCHITECTURE & FAILURE-MODE SANDBOX
    // =========================================================================
    const SANDBOX_NODES = [
        {
            id: "edge",
            tier: "Tier 1 · Edge",
            name: "Anycast CDN & WAF",
            stat: "RTT 8ms · 92% static hit",
            desc: "Terminates TLS at nearest global PoP, absorbs L3/L4 DDoS, serves cached assets, and holds warm HTTP/3 connections to origin.",
            internals: "BGP Anycast + TLS 1.3 session resumption + Edge rate limiting."
        },
        {
            id: "gateway",
            tier: "Tier 2 · Ingress",
            name: "L7 API Gateway (Envoy)",
            stat: "RTT 1.2ms · Token Bucket",
            desc: "Authenticates JWTs, enforces Redis Lua token-bucket rate limits, applies circuit breakers, and routes gRPC/HTTP to stateless services.",
            internals: "Non-blocking event loop, outlier detection, and hedged read timeouts."
        },
        {
            id: "service",
            tier: "Tier 3 · Compute",
            name: "Stateless App Cluster",
            stat: "Auto-scaled · 24 Pods",
            desc: "Executes core business logic, idempotency checks, and orchestrates cache-aside reads + transactional outbox writes.",
            internals: "Bounded worker pools sized via Little's Law; singleflight request coalescing."
        },
        {
            id: "cache",
            tier: "Tier 4 · Memory",
            name: "Redis Cluster (Cache)",
            stat: "0.4ms · 88% Hit Ratio",
            desc: "Consistent-hashed in-memory cluster holding hot entities, negative-lookup sentinels, and short-lived distributed leases.",
            internals: "16 primary shards + 16 replicas; randomized TTL jitter (±20%)."
        },
        {
            id: "primary_db",
            tier: "Tier 5 · Durable ACID",
            name: "Sharded Primary DB + Outbox",
            stat: "4.5ms · R+W>N Quorum",
            desc: "Stores authoritative relational/document records alongside the Transactional Outbox table inside the same local ACID transaction.",
            internals: "Write-Ahead Log (WAL) + B-Tree/LSM indexes + automatic failover."
        },
        {
            id: "kafka",
            tier: "Tier 6 · Async Backbone",
            name: "Kafka Event Log & Workers",
            stat: "Lag: 120 msgs · DLQ Ready",
            desc: "CDC connector tails DB outbox into partitioned Kafka topics; idempotent consumers update search indexes, feeds, and notifications.",
            internals: "Partitioned by entity_id; exponential backoff with jitter + Dead-Letter Queue."
        }
    ];

    const FAILURE_SCENARIOS = {
        none: {
            title: "Healthy Baseline Topology",
            severity: "ok",
            summary: "All 6 tiers operating within SLO: p99 read latency = 14 ms, write commit + async outbox propagation = 38 ms.",
            affected: {},
            blastRadius: "None — Redis absorbs 88% of read QPS, keeping Primary DB CPU at 28%.",
            mitigation: "Continuous synthetic probes, randomized TTL jitter, and bounded connection pools active."
        },
        stampede: {
            title: "Failure Mode: Hot-Key Cache Stampede",
            severity: "danger",
            summary: "A celebrity profile key expires at 50,000 QPS; thousands of concurrent threads miss Redis simultaneously and hammer Primary DB.",
            affected: { cache: "degraded", primary_db: "failed", service: "degraded" },
            blastRadius: "Primary DB CPU spikes to 100%, connection pool saturates, and p99 latency jumps from 14 ms to 2,400 ms.",
            mitigation: "1) Singleflight mutex collapses 50,000 misses into 1 DB query. 2) Serve stale-while-revalidate cached copy during refresh. 3) Add ±20% TTL jitter."
        },
        failover: {
            title: "Failure Mode: Primary DB Leader Crash & Failover",
            severity: "danger",
            summary: "Primary DB shard leader loses power; Raft/orchestrator detects missed heartbeats and promotes a synchronous replica in ~4 seconds.",
            affected: { primary_db: "failed", service: "degraded", kafka: "degraded" },
            blastRadius: "In-flight writes fail for 3–5 seconds during election; read-only traffic continues from cache and read replicas.",
            mitigation: "1) Gateway circuit breaker trips open to fail-fast. 2) Clients retry with idempotency keys + exponential backoff with jitter. 3) Transactional Outbox resumes seamlessly once new leader mounts WAL."
        },
        backlog: {
            title: "Failure Mode: Kafka Consumer Lag / Downstream Outage",
            severity: "danger",
            summary: "Downstream search/notification provider slows down 10x; consumer lag climbs to 4.5M unprocessed messages.",
            affected: { kafka: "failed", service: "degraded" },
            blastRadius: "Core synchronous writes and checkout remain 100% healthy (isolated by Kafka), but search indexing and push alerts lag by 12 minutes.",
            mitigation: "1) Autoscale consumer pods up to topic partition count. 2) Route poison-pill messages to Dead-Letter Queue (DLQ) after 3 retries. 3) Shed low-priority marketing events."
        },
        hotshard: {
            title: "Failure Mode: Hot Shard Partition Skew",
            severity: "danger",
            summary: "A viral flash-sale item hashes to Shard #3, sending 85% of write QPS to 1 of 16 database shards.",
            affected: { primary_db: "failed", cache: "degraded" },
            blastRadius: "Shard #3 disk IOPS saturate while the other 15 shards sit at 12% utilization.",
            mitigation: "1) Enable dynamic key salting (`item_42#0..15`) to spread writes across all 16 shards. 2) Front hot counters with in-memory batch aggregation."
        },
        partition: {
            title: "Failure Mode: Cross-AZ Network Partition (Split-Brain Risk)",
            severity: "danger",
            summary: "Fiber cut isolates Availability Zone C from AZ-A and AZ-B.",
            affected: { gateway: "degraded", primary_db: "degraded", cache: "degraded" },
            blastRadius: "Minority nodes in AZ-C cannot reach quorum (R+W>N) and step down to reject writes, preventing split-brain data divergence.",
            mitigation: "1) Anycast/DNS health checks drain AZ-C ingress within 5s. 2) Majority quorum in AZ-A + AZ-B continues serving 100% of writes."
        }
    };

    let sandboxState = {
        selectedNodeId: "service",
        activeFailure: "none",
        hopIndex: -1,
        playTimer: null
    };

    function renderSandbox() {
        const canvas = document.getElementById("topology-canvas");
        if (!canvas) return;
        const scenario = FAILURE_SCENARIOS[sandboxState.activeFailure];

        canvas.innerHTML = SANDBOX_NODES.map((node, idx) => {
            const status = scenario.affected[node.id] || "";
            const isSelected = sandboxState.selectedNodeId === node.id ? "selected" : "";
            const isHop = sandboxState.hopIndex === idx ? "active-hop" : "";
            return `
        <button type="button" class="topo-node ${status} ${isSelected} ${isHop}" data-node="${node.id}">
          <div class="node-tier">${escapeHtml(node.tier)}</div>
          <div class="node-name">${idx + 1}. ${escapeHtml(node.name)}</div>
          <div class="node-stat">${escapeHtml(node.stat)}</div>
        </button>`;
        }).join("");

        canvas.querySelectorAll(".topo-node").forEach((btn) => {
            btn.addEventListener("click", () => {
                sandboxState.selectedNodeId = btn.dataset.node;
                renderSandbox();
            });
        });

        const node = SANDBOX_NODES.find((n) => n.id === sandboxState.selectedNodeId) || SANDBOX_NODES[0];
        const inspector = document.getElementById("sandbox-inspector");
        inspector.innerHTML = `
      <div class="alert-banner ${scenario.severity === "ok" ? "alert-ok" : "alert-danger"}">
        <strong>${escapeHtml(scenario.title)}</strong>
        <p style="margin:4px 0 0;">${escapeHtml(scenario.summary)}</p>
      </div>
      <span class="eyebrow">Selected Node Inspector</span>
      <h3>${escapeHtml(node.name)}</h3>
      <p>${escapeHtml(node.desc)}</p>
      <p><strong>Internals:</strong> ${escapeHtml(node.internals)}</p>
      <hr style="border:0; border-top:1px solid var(--border); margin:10px 0;" />
      <p><strong>Blast Radius:</strong> ${escapeHtml(scenario.blastRadius)}</p>
      <p><strong>Production Mitigation:</strong> ${escapeHtml(scenario.mitigation)}</p>
    `;
    }

    document.querySelectorAll(".failure-toggles .chip").forEach((chip) => {
        chip.addEventListener("click", () => {
            document.querySelectorAll(".failure-toggles .chip").forEach((c) => c.classList.remove("active"));
            chip.classList.add("active");
            sandboxState.activeFailure = chip.dataset.failure;
            renderSandbox();
        });
    });

    const stepFlowBtn = document.getElementById("step-flow-btn");
    const playFlowBtn = document.getElementById("play-flow-btn");
    const resetSandboxBtn = document.getElementById("reset-sandbox-btn");

    if (stepFlowBtn) {
        stepFlowBtn.addEventListener("click", () => {
            sandboxState.hopIndex = (sandboxState.hopIndex + 1) % SANDBOX_NODES.length;
            sandboxState.selectedNodeId = SANDBOX_NODES[sandboxState.hopIndex].id;
            renderSandbox();
        });
    }

    if (playFlowBtn) {
        playFlowBtn.addEventListener("click", () => {
            if (sandboxState.playTimer) {
                clearInterval(sandboxState.playTimer);
                sandboxState.playTimer = null;
                playFlowBtn.textContent = "▶ Play Request Flow";
                return;
            }
            playFlowBtn.textContent = "⏸ Pause Flow";
            sandboxState.hopIndex = 0;
            sandboxState.selectedNodeId = SANDBOX_NODES[0].id;
            renderSandbox();

            sandboxState.playTimer = setInterval(() => {
                sandboxState.hopIndex++;
                if (sandboxState.hopIndex >= SANDBOX_NODES.length) {
                    clearInterval(sandboxState.playTimer);
                    sandboxState.playTimer = null;
                    sandboxState.hopIndex = -1;
                    playFlowBtn.textContent = "▶ Play Request Flow";
                } else {
                    sandboxState.selectedNodeId = SANDBOX_NODES[sandboxState.hopIndex].id;
                }
                renderSandbox();
            }, 750);
        });
    }

    if (resetSandboxBtn) {
        resetSandboxBtn.addEventListener("click", () => {
            if (sandboxState.playTimer) {
                clearInterval(sandboxState.playTimer);
                sandboxState.playTimer = null;
                if (playFlowBtn) playFlowBtn.textContent = "▶ Play Request Flow";
            }
            sandboxState.activeFailure = "none";
            sandboxState.hopIndex = -1;
            document.querySelectorAll(".failure-toggles .chip").forEach((c) => {
                c.classList.toggle("active", c.dataset.failure === "none");
            });
            renderSandbox();
        });
    }

    // =========================================================================
    // 15 CASE STUDIES GRID & DETAIL MODAL
    // =========================================================================
    const modalEl = document.getElementById("case-modal");
    let activeModalCaseId = null;

    function openCaseModal(cs) {
        activeModalCaseId = cs.id;
        document.getElementById("modal-domain").textContent = cs.domain;
        document.getElementById("modal-title").textContent = cs.title;

        const isDone = Boolean(state.completed[cs.id]);
        const completeBtn = document.getElementById("modal-complete-btn");
        completeBtn.textContent = isDone ? "✓ Completed" : "Mark Completed";

        const savedNote = state.notes[cs.id] || "";
        const diagramHtml = window.renderCaseDiagramWidget ? window.renderCaseDiagramWidget(cs) : "";
        const modalBodyEl = document.getElementById("modal-body");

        modalBodyEl.innerHTML = `
      <div class="badge-row">
        <span class="badge badge-metric">${escapeHtml(cs.scaleBadge)}</span>
        ${(cs.tags || []).map((t) => `<span class="badge">${escapeHtml(t)}</span>`).join("")}
      </div>
      <p style="margin:0; font-size:0.95rem;">${escapeHtml(cs.summary)}</p>

      ${diagramHtml}

      <div class="detail-grid">
        <div class="info-box">
          <h4>Functional &amp; Non-Functional Requirements</h4>
          <ul>
            ${cs.requirements.functional.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}
            ${cs.requirements.nonFunctional.map((r) => `<li><strong>SLO:</strong> ${escapeHtml(r)}</li>`).join("")}
          </ul>
        </div>
        <div class="info-box">
          <h4>Back-of-the-Envelope Capacity &amp; Latency Math</h4>
          <ul>${cs.capacityMath.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ul>
        </div>
      </div>

      <div class="info-box">
        <h4>High-Level Design (HLD) Data Flow &amp; Components</h4>
        <ol>${cs.hldArchitecture.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>
      </div>

      <div class="detail-grid">
        <div class="info-box">
          <h4>Low-Level Design (LLD): Entities &amp; State Machine</h4>
          <ul>${cs.lldDesign.entities.map((e) => `<li><code>${escapeHtml(e)}</code></li>`).join("")}</ul>
          <p style="margin-top:8px;"><strong>Lifecycle State Machine:</strong> <code>${escapeHtml(cs.lldDesign.stateMachine)}</code></p>
        </div>
        <div class="info-box">
          <h4>Concurrency Control &amp; API Contract</h4>
          <p>${escapeHtml(cs.lldDesign.concurrencyAndApi)}</p>
        </div>
      </div>

      <div class="detail-grid">
        <div class="info-box">
          <h4>Key Architectural Trade-offs</h4>
          <ul>${cs.tradeoffs.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}</ul>
        </div>
        <div class="info-box">
          <h4>Failure Modes &amp; Production Mitigations</h4>
          <ul>
            ${cs.failureModes
                .map((f) => `<li><strong>${escapeHtml(f.mode)}:</strong> ${escapeHtml(f.mitigation)}</li>`)
                .join("")}
          </ul>
        </div>
      </div>

      <div class="info-box notes-box">
        <h4>Your Architecture Study Notes (Saved in localStorage)</h4>
        <textarea id="case-note-input" placeholder="Jot down follow-up questions, alternative database choices, or interview talking points...">${escapeHtml(savedNote)}</textarea>
      </div>
    `;

        if (window.bindCaseDiagramInteractions) {
            window.bindCaseDiagramInteractions(modalBodyEl, cs);
        }

        document.getElementById("case-note-input").addEventListener("input", (e) => {
            state.notes[cs.id] = e.target.value;
            saveState();
        });

        modalBodyEl.scrollTop = 0;
        modalEl.classList.remove("hidden");
        document.getElementById("modal-close-btn").focus();
    }

    function getPageCasePool() {
        const all = window.CASE_STUDIES || [];
        if (!casesGrid || !casesGrid.dataset.caseRange) return all;
        const [start, end] = casesGrid.dataset.caseRange.split(",").map(Number);
        return all.slice(start || 0, end || all.length);
    }

    function stepCaseModal(delta) {
        const list = getPageCasePool();
        if (!list.length || !activeModalCaseId) return;
        const idx = list.findIndex((c) => c.id === activeModalCaseId);
        if (idx < 0) return;
        const nextIdx = (idx + delta + list.length) % list.length;
        openCaseModal(list[nextIdx]);
    }

    if (modalEl) {
        document.getElementById("modal-prev-btn").addEventListener("click", () => stepCaseModal(-1));
        document.getElementById("modal-next-btn").addEventListener("click", () => stepCaseModal(1));
        document.getElementById("modal-close-btn").addEventListener("click", closeCaseModal);
        modalEl.addEventListener("click", (e) => {
            if (e.target === modalEl) closeCaseModal();
        });
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && !modalEl.classList.contains("hidden")) closeCaseModal();
        });
        document.getElementById("modal-complete-btn").addEventListener("click", () => {
            if (!activeModalCaseId) return;
            toggleCompleted(activeModalCaseId);
            const isDone = Boolean(state.completed[activeModalCaseId]);
            document.getElementById("modal-complete-btn").textContent = isDone ? "✓ Completed" : "Mark Completed";
        });
    }

    function closeCaseModal() {
        if (!modalEl) return;
        modalEl.classList.add("hidden");
        activeModalCaseId = null;
    }

    function renderCases() {
        if (!casesGrid) return;
        const pool = getPageCasePool();
        const filtered = pool.filter((cs) =>
            matchesFilter(cs, JSON.stringify(cs))
        );
        casesGrid.innerHTML = "";
        filtered.forEach((cs) => {
            const isDone = Boolean(state.completed[cs.id]);
            const card = document.createElement("article");
            card.className = `card case-card ${isDone ? "completed" : ""}`;
            card.tabIndex = 0;
            const miniDiagramHtml = window.renderCaseMiniDiagram ? window.renderCaseMiniDiagram(cs) : "";
            card.innerHTML = `
        <div>
          <div class="badge-row">
            <span class="badge">${escapeHtml(cs.domain)}</span>
            ${isDone ? '<span class="badge badge-done">✓ Done</span>' : ""}
          </div>
          <h3>${escapeHtml(cs.title)}</h3>
          <p>${escapeHtml(cs.summary)}</p>
        </div>
        ${miniDiagramHtml}
        <div>
          <div class="badge-row" style="margin-bottom:10px;">
            <span class="badge badge-metric">${escapeHtml(cs.scaleBadge)}</span>
          </div>
          <button type="button" class="btn btn-primary btn-sm">Inspect Diagrams &amp; Blueprint →</button>
        </div>
      `;
            card.addEventListener("click", () => openCaseModal(cs));
            card.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openCaseModal(cs);
                }
            });
            casesGrid.appendChild(card);
        });
        document.getElementById("cases-count").textContent = `${filtered.length} of ${pool.length} systems`;
    }

    // =========================================================================
    // GLOSSARY & INTERACTIVE TERM MODAL
    // =========================================================================
    function getPageGlossaryPool() {
        const all = window.GLOSSARY_TERMS || [];
        if (!glossaryGrid || !glossaryGrid.dataset.glossaryCats) return all;
        const allowed = new Set(glossaryGrid.dataset.glossaryCats.split("|").map((s) => s.trim()).filter(Boolean));
        return all.filter((g) => allowed.has(g.category));
    }

    function initGlossaryCategories() {
        if (!glossarySelect) return;
        const pool = getPageGlossaryPool();
        const cats = new Set(["all"]);
        pool.forEach((g) => cats.add(g.category));
        glossarySelect.innerHTML = "";
        cats.forEach((c) => {
            const opt = document.createElement("option");
            opt.value = c;
            opt.textContent = c === "all" ? "All Categories" : c;
            glossarySelect.appendChild(opt);
        });
        if (!cats.has(state.glossaryCategory)) {
            state.glossaryCategory = "all";
        }
        glossarySelect.value = state.glossaryCategory;
    }

    if (glossarySelect) {
        glossarySelect.addEventListener("change", () => {
            state.glossaryCategory = glossarySelect.value;
            saveState();
            renderGlossary();
        });
    }

    function renderGlossary() {
        if (!glossaryGrid) return;
        const pool = getPageGlossaryPool();
        const q = state.searchQuery.trim().toLowerCase();
        const list = pool.filter((g) => {
            const catOk = state.glossaryCategory === "all" || g.category === state.glossaryCategory;
            if (!catOk) return false;
            if (!q) return true;
            return JSON.stringify(g).toLowerCase().includes(q);
        });

        glossaryGrid.innerHTML = list
            .map(
                (g) => `
        <article class="card glossary-card">
          <span class="badge">${escapeHtml(g.category)}</span>
          <h3>${escapeHtml(g.term)}</h3>
          <p>${escapeHtml(g.plainDefinition)}</p>
          ${g.analogy ? `<div class="g-analogy"><strong>Analogy:</strong> ${escapeHtml(g.analogy)}</div>` : ""}
          ${g.howItWorks && g.howItWorks.length
              ? `<div class="g-steps"><strong>How it works:</strong><ul>${g.howItWorks.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ul></div>`
              : ""}
          <p><strong>Why it matters:</strong> ${escapeHtml(g.whyItMatters)}</p>
          <div class="g-example"><strong>Example:</strong> ${escapeHtml(g.example)}</div>
          ${g.relatedTopics && g.relatedTopics.length
              ? `<div class="g-related"><strong>Related:</strong> ${renderTermBadges(g.relatedTopics)}</div>`
              : ""}
        </article>`
            )
            .join("");

        document.getElementById("glossary-count").textContent = `${list.length} of ${pool.length} terms`;
    }

    // Interactive Term Detail Modal (on click of dotted term links)
    let lastTermTriggerEl = null;

    function openTermModal(termName, triggerEl) {
        const entry = termMap.get(String(termName || "").toLowerCase());
        if (!entry || !termModalEl) return;
        if (triggerEl && !termModalEl.contains(triggerEl)) {
            lastTermTriggerEl = triggerEl;
        }
        document.getElementById("term-modal-category").textContent = entry.category;
        document.getElementById("term-modal-title").textContent = entry.term;
        const bodyEl = document.getElementById("term-modal-body");
        bodyEl.innerHTML = `
      <p style="margin:0; font-size:0.95rem;">${escapeHtml(entry.plainDefinition)}</p>
      ${entry.analogy ? `<div class="g-analogy" style="background:var(--accent-soft);color:var(--accent-text);border-left:3px solid var(--accent);padding:10px 12px;border-radius:6px;font-size:0.88rem;"><strong>Real-World Analogy:</strong> ${escapeHtml(entry.analogy)}</div>` : ""}
      ${entry.howItWorks && entry.howItWorks.length
          ? `<div class="info-box"><h4>How It Works Under the Hood</h4><ul>${entry.howItWorks.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ul></div>`
          : ""}
      <div class="detail-grid">
        <div class="info-box">
          <h4>Why It Matters</h4>
          <p>${escapeHtml(entry.whyItMatters)}</p>
        </div>
        <div class="info-box">
          <h4>Concrete Example</h4>
          <p>${escapeHtml(entry.example)}</p>
        </div>
      </div>
      ${entry.relatedTopics && entry.relatedTopics.length
          ? `<div class="info-box"><h4>Related Terms (click to explore)</h4><p>${renderTermBadges(entry.relatedTopics)}</p></div>`
          : ""}
    `;
        bodyEl.scrollTop = 0;
        if (!termModalEl.open) {
            if (typeof termModalEl.showModal === "function") termModalEl.showModal();
            else termModalEl.setAttribute("open", "");
        }
        if (termModalCloseBtn) termModalCloseBtn.focus();
    }

    function closeTermModal() {
        if (!termModalEl) return;
        if (typeof termModalEl.close === "function" && termModalEl.open) termModalEl.close();
        else termModalEl.removeAttribute("open");
        if (lastTermTriggerEl && typeof lastTermTriggerEl.focus === "function") {
            lastTermTriggerEl.focus();
            lastTermTriggerEl = null;
        }
    }

    if (termModalCloseBtn) {
        termModalCloseBtn.addEventListener("click", closeTermModal);
    }
    if (termModalEl) {
        termModalEl.addEventListener("click", (e) => {
            if (e.target === termModalEl) closeTermModal();
        });
        termModalEl.addEventListener("cancel", () => {
            lastTermTriggerEl = null;
        });
    }

    document.addEventListener("click", (e) => {
        const target = e.target.closest(".term-ref");
        if (target) openTermModal(target.dataset.term, target);
    });

    // =========================================================================
    // LEFT SIDEBAR NAVIGATION & TOP BAR BREADCRUMB
    // =========================================================================
    const NAV_TREE = [
        { type: "link", href: "index.html", label: "Start Here (Primer)", groupLabel: "Overview" },
        {
            type: "group",
            id: "grp-foundations",
            label: "High-Level Design (16)",
            breadcrumbLabel: "HLD",
            children: [
                { href: "hld-core.html", label: "HLD 1 · Core Scale & Storage" },
                { href: "hld-messaging.html", label: "HLD 2 · Messaging & Auth" },
                { href: "hld-enterprise.html", label: "HLD 3 · Consensus & Real-Time" }
            ]
        },
        {
            type: "group",
            id: "grp-lld",
            label: "Low-Level Design (6)",
            breadcrumbLabel: "LLD",
            children: [
                { href: "lld.html", label: "LLD · Patterns, Actors & Ops" }
            ]
        },
        {
            type: "group",
            id: "grp-labs",
            label: "Interactive Labs (2)",
            breadcrumbLabel: "Interactive Labs",
            children: [
                { href: "estimator.html", label: "Capacity & Latency Math" },
                { href: "sandbox.html", label: "Failure-Mode Sandbox" }
            ]
        },
        {
            type: "group",
            id: "grp-cases",
            label: "18 Case Studies",
            breadcrumbLabel: "Case Studies",
            children: [
                { href: "cases-core.html", label: "Cases 1–6 · Web & Geo" },
                { href: "cases-storage.html", label: "Cases 7–12 · Tx, KV & Media" },
                { href: "cases-realtime.html", label: "Cases 13–18 · Heavy Real-Time" }
            ]
        },
        {
            type: "group",
            id: "grp-quiz",
            label: "Practice Quizzes (18)",
            breadcrumbLabel: "Quizzes",
            children: [
                { href: "quiz-core.html", label: "Core Drills (Q1–Q9)" },
                { href: "quiz-enterprise.html", label: "Enterprise Drills (Q10–Q18)" }
            ]
        },
        {
            type: "group",
            id: "grp-glossary",
            label: "Technical Glossary (112)",
            breadcrumbLabel: "Glossary",
            children: [
                { href: "glossary-basics.html", label: "Core, Data & Storage" },
                { href: "glossary-distributed.html", label: "Distributed & Resilience" },
                { href: "glossary-apis.html", label: "Networking, APIs & LLD" }
            ]
        }
    ];

    function renderBreadcrumb(currentPage) {
        const bcEl = document.getElementById("page-breadcrumb");
        if (!bcEl) return;
        let groupTitle = "Overview";
        let pageTitle = "Start Here: How to Design Any System End-to-End";
        for (const item of NAV_TREE) {
            if (item.type === "link" && item.href === currentPage) {
                groupTitle = item.groupLabel || "Overview";
                pageTitle = item.label;
                break;
            }
            if (item.type === "group") {
                const match = item.children.find((c) => c.href === currentPage);
                if (match) {
                    groupTitle = item.breadcrumbLabel || item.label;
                    pageTitle = match.label;
                    break;
                }
            }
        }
        const h2 = document.querySelector("main .section-head h2");
        if (h2 && h2.textContent.trim()) {
            pageTitle = h2.textContent.trim();
        }
        bcEl.innerHTML = `
          <span class="breadcrumb-root">Field Guide</span>
          <span class="breadcrumb-sep" aria-hidden="true">/</span>
          <span class="breadcrumb-group">${escapeHtml(groupTitle)}</span>
          <span class="breadcrumb-sep" aria-hidden="true">/</span>
          <span class="breadcrumb-current">${escapeHtml(pageTitle)}</span>
        `;
    }

    function renderSideNav() {
        const treeEl = document.getElementById("side-nav-tree");
        const currentPage = (window.location.pathname || "").split("/").pop() || "index.html";
        renderBreadcrumb(currentPage);
        if (!treeEl) return;

        const collapsed = state.navCollapsed || {};

        // Ensure group containing the active page starts expanded
        NAV_TREE.forEach((item) => {
            if (item.type === "group" && item.children.some((c) => c.href === currentPage)) {
                collapsed[item.id] = false;
            }
        });

        treeEl.innerHTML = `
          <div class="side-nav-section-label">Overview</div>
          ${NAV_TREE.map((item) => {
              if (item.type === "link") {
                  const isCurrent = item.href === currentPage;
                  return `<a href="${escapeHtml(item.href)}" class="nav-top-link" ${isCurrent ? 'aria-current="page"' : ""}>${escapeHtml(item.label)}</a>`;
              }
              const hasActive = item.children.some((c) => c.href === currentPage);
              const isExpanded = !collapsed[item.id];
              return `
                <div class="nav-group">
                  <button type="button" class="nav-group-toggle ${hasActive ? "has-active" : ""}" data-group-id="${escapeHtml(item.id)}" aria-expanded="${isExpanded}">
                    <span>${escapeHtml(item.label)}</span>
                    <span class="nav-chevron" aria-hidden="true">▾</span>
                  </button>
                  <ul class="nav-children" ${isExpanded ? "" : "hidden"}>
                    ${item.children.map((c) => {
                        const isCurrent = c.href === currentPage;
                        return `<li><a href="${escapeHtml(c.href)}" class="nav-child-link" ${isCurrent ? 'aria-current="page"' : ""}>${escapeHtml(c.label)}</a></li>`;
                    }).join("")}
                  </ul>
                </div>
              `;
          }).join("")}
        `;

        treeEl.querySelectorAll(".nav-group-toggle").forEach((btn) => {
            btn.addEventListener("click", () => {
                const gid = btn.dataset.groupId;
                const expanded = btn.getAttribute("aria-expanded") === "true";
                state.navCollapsed = state.navCollapsed || {};
                state.navCollapsed[gid] = expanded;
                saveState();
                renderSideNav();
            });
        });
    }

    const mobileNavBtn = document.getElementById("mobile-nav-btn");
    const sideNavCloseBtn = document.getElementById("side-nav-close-btn");
    const navBackdrop = document.getElementById("nav-backdrop");

    function isMobileViewport() {
        return Boolean(window.matchMedia && window.matchMedia("(max-width: 960px)").matches);
    }

    function openMobileNav() {
        const sideNavEl = document.getElementById("side-nav");
        if (!sideNavEl) return;
        sideNavEl.classList.add("open");
        if (navBackdrop) navBackdrop.classList.remove("hidden");
        if (mobileNavBtn) mobileNavBtn.setAttribute("aria-expanded", "true");
    }

    function closeMobileNav() {
        const sideNavEl = document.getElementById("side-nav");
        if (!sideNavEl) return;
        sideNavEl.classList.remove("open");
        if (navBackdrop) navBackdrop.classList.add("hidden");
        if (mobileNavBtn && isMobileViewport()) mobileNavBtn.setAttribute("aria-expanded", "false");
    }

    if (mobileNavBtn) {
        mobileNavBtn.addEventListener("click", () => {
            if (isMobileViewport()) {
                const sideNavEl = document.getElementById("side-nav");
                if (sideNavEl && sideNavEl.classList.contains("open")) closeMobileNav();
                else openMobileNav();
            } else {
                state.sidebarCollapsed = !state.sidebarCollapsed;
                saveState();
                applyPreferences();
            }
        });
    }
    if (sideNavCloseBtn) {
        sideNavCloseBtn.addEventListener("click", () => {
            if (isMobileViewport()) {
                closeMobileNav();
            } else {
                state.sidebarCollapsed = true;
                saveState();
                applyPreferences();
            }
        });
    }
    if (navBackdrop) navBackdrop.addEventListener("click", closeMobileNav);
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeMobileNav();
    });

    // Cross-page Search Summary & Listeners
    const crossSearchEl = document.getElementById("cross-search-summary");

    function renderCrossSearchSummary() {
        if (!crossSearchEl) return;
        const q = state.searchQuery.trim().toLowerCase();
        if (!q) {
            crossSearchEl.classList.add("hidden");
            crossSearchEl.innerHTML = "";
            return;
        }
        const hldCoreIds = new Set(["hld-latency-littles-law","hld-cap-pacelc-consistency","hld-sharding-replication","hld-caching-defenses","hld-edge-lb-consistent-hashing","hld-database-selection"]);
        const hldMsgIds = new Set(["hld-rate-limiting-resilience","hld-queues-streams-outbox-saga","hld-realtime-protocols","hld-auth-security-tls","hld-search-media-geo"]);
        const hldEntIds = new Set(["hld-consensus-id-gen","hld-multi-region-cells","hld-stream-processing-sketches","hld-heavy-realtime-transport","hld-enterprise-patterns"]);

        const hldCoreCount = (window.HLD_MODULES || []).filter((m) => hldCoreIds.has(m.id) && matchesFilter(m, JSON.stringify(m))).length;
        const hldMsgCount = (window.HLD_MODULES || []).filter((m) => hldMsgIds.has(m.id) && matchesFilter(m, JSON.stringify(m))).length;
        const hldEntCount = (window.HLD_MODULES || []).filter((m) => hldEntIds.has(m.id) && matchesFilter(m, JSON.stringify(m))).length;
        const lldCount = (window.LLD_MODULES || []).filter((m) => matchesFilter(m, JSON.stringify(m))).length;

        const casesAll = window.CASE_STUDIES || [];
        const c1 = casesAll.slice(0, 6).filter((c) => matchesFilter(c, JSON.stringify(c))).length;
        const c2 = casesAll.slice(6, 12).filter((c) => matchesFilter(c, JSON.stringify(c))).length;
        const c3 = casesAll.slice(12, 18).filter((c) => matchesFilter(c, JSON.stringify(c))).length;

        const g1Cats = new Set(["Core Fundamentals","Performance & Capacity","Data Structures","Storage Engines"]);
        const g2Cats = new Set(["Distributed Systems","Consistency","Partitioning & Routing","Caching","Reliability & Resilience","Messaging & Reliability"]);
        const g3Cats = new Set(["Networking","APIs & Data Modeling","Auth & Security","Concurrency & APIs","LLD & Design Patterns"]);
        const matchGloss = (catSet) => (window.GLOSSARY_TERMS || []).filter((g) => catSet.has(g.category) && (!q || JSON.stringify(g).toLowerCase().includes(q))).length;

        const links = [
            ["hld-core.html", "HLD Core", hldCoreCount],
            ["hld-messaging.html", "HLD Messaging", hldMsgCount],
            ["hld-enterprise.html", "HLD Enterprise", hldEntCount],
            ["lld.html", "LLD", lldCount],
            ["cases-core.html", "Cases 1–6", c1],
            ["cases-storage.html", "Cases 7–12", c2],
            ["cases-realtime.html", "Cases 13–18", c3],
            ["glossary-basics.html", "Glossary: Core", matchGloss(g1Cats)],
            ["glossary-distributed.html", "Glossary: Dist", matchGloss(g2Cats)],
            ["glossary-apis.html", "Glossary: APIs/LLD", matchGloss(g3Cats)]
        ].filter(([, , n]) => n > 0);

        crossSearchEl.classList.remove("hidden");
        crossSearchEl.innerHTML = links.length
            ? `<span>Matches across pages:</span>${links.map(([href, label, n]) => `<a href="${href}" class="chip">${label} (${n})</a>`).join("")}`
            : `<span>No matches found across pages for current filter.</span>`;
    }

    if (searchInput) {
        searchInput.value = state.searchQuery;
        searchInput.addEventListener("input", () => {
            state.searchQuery = searchInput.value;
            saveState();
            renderAll();
        });
    }

    // =========================================================================
    // START HERE: PLAYBOOK & LEARNING ROADMAP
    // =========================================================================
    let activePlaybookStep = 0;

    function renderPlaybookAndRoadmap() {
        const pb = window.DESIGN_PLAYBOOK;
        if (!pb || !roadmapMount || !playbookMount) return;

        roadmapMount.innerHTML = (pb.roadmap || [])
            .map(
                (r) => `
        <article class="card roadmap-card">
          <div>
            <span class="eyebrow">${escapeHtml(r.phase)}</span>
            <h3>${escapeHtml(r.title)}</h3>
            <p>${escapeHtml(r.desc)}</p>
          </div>
          <a href="${escapeHtml(r.target)}" class="btn btn-primary btn-sm" style="align-self:flex-start; text-decoration:none;">${escapeHtml(r.cta)}</a>
        </article>`
            )
            .join("");

        const steps = pb.steps || [];
        const current = steps[activePlaybookStep] || steps[0];
        if (!current) return;

        playbookMount.innerHTML = `
      <div class="playbook-steps" role="group" aria-label="5-step end-to-end design framework">
        ${steps
            .map(
                (s, idx) => `
          <button type="button" class="playbook-step-btn ${idx === activePlaybookStep ? "active" : ""}" data-step-idx="${idx}" aria-pressed="${idx === activePlaybookStep}">
            <small>${escapeHtml(s.step)}</small>
            <strong>${escapeHtml(s.title)}</strong>
          </button>`
            )
            .join("")}
      </div>
      <div class="playbook-detail">
        <h3>${escapeHtml(current.step)} — ${escapeHtml(current.title)}</h3>
        <ul>${current.questions.map((q) => `<li>${escapeHtml(q)}</li>`).join("")}</ul>
        <div class="playbook-output"><strong>Goal / Deliverable:</strong> ${escapeHtml(current.output)}</div>
      </div>
    `;

        playbookMount.querySelectorAll(".playbook-step-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                activePlaybookStep = Number(btn.dataset.stepIdx) || 0;
                renderPlaybookAndRoadmap();
            });
        });
    }

    // =========================================================================
    // SELF-TEST ARCHITECTURE QUIZ
    // =========================================================================
    function renderQuiz() {
        if (!quizMount) return;
        const allQuestions = window.SYSTEM_DESIGN_QUIZ || [];
        let start = 0;
        let end = allQuestions.length;
        if (quizMount.dataset.quizRange) {
            const parts = quizMount.dataset.quizRange.split(",").map(Number);
            start = parts[0] || 0;
            end = parts[1] || allQuestions.length;
        }
        const pageQuestions = allQuestions.slice(start, end);

        let pageCorrect = 0;
        pageQuestions.forEach((q) => {
            if (state.quizAnswers[q.id] === q.answerIndex) pageCorrect++;
        });
        let totalCorrect = 0;
        allQuestions.forEach((q) => {
            if (state.quizAnswers[q.id] === q.answerIndex) totalCorrect++;
        });
        const scoreEl = document.getElementById("quiz-score");
        if (scoreEl) scoreEl.textContent = `Page: ${pageCorrect}/${pageQuestions.length} · Overall: ${totalCorrect}/${allQuestions.length}`;

        quizMount.innerHTML = pageQuestions
            .map((q, idx) => {
                const chosen = state.quizAnswers[q.id];
                const hasChosen = typeof chosen === "number";
                const isCorrect = chosen === q.answerIndex;
                return `
        <article class="card quiz-card">
          <div class="badge-row" style="margin-top:0;">
            <span class="badge">Q${start + idx + 1}</span>
            <span class="badge">${escapeHtml(q.topic)}</span>
            ${hasChosen ? `<span class="badge ${isCorrect ? "badge-done" : ""}" style="${!isCorrect ? "background:var(--danger-soft);color:var(--danger);" : ""}">${isCorrect ? "✓ Correct" : "✕ Review"}</span>` : ""}
          </div>
          <h3>${escapeHtml(q.question)}</h3>
          <div class="quiz-options">
            ${q.options
                .map((opt, optIdx) => {
                    let cls = "quiz-opt-btn";
                    let prefix = "";
                    if (hasChosen) {
                        if (optIdx === q.answerIndex) {
                            cls += " is-correct";
                            prefix = "✓ ";
                        } else if (optIdx === chosen) {
                            cls += " is-wrong";
                            prefix = "✕ ";
                        }
                    }
                    return `<button type="button" class="${cls}" data-qid="${escapeHtml(q.id)}" data-oidx="${optIdx}" aria-pressed="${chosen === optIdx}">${prefix}${escapeHtml(opt)}</button>`;
                })
                .join("")}
          </div>
          ${hasChosen ? `<div class="quiz-explain ${isCorrect ? "ok" : "bad"}"><strong>${isCorrect ? "✓ Why this wins:" : "✕ Architect's Explanation:"}</strong> ${escapeHtml(q.explanation)}</div>` : ""}
        </article>`;
            })
            .join("");

        quizMount.querySelectorAll(".quiz-opt-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                state.quizAnswers[btn.dataset.qid] = Number(btn.dataset.oidx);
                saveState();
                renderQuiz();
            });
        });
    }

    const resetQuizBtn = document.getElementById("reset-quiz-btn");
    if (resetQuizBtn) {
        resetQuizBtn.addEventListener("click", () => {
            state.quizAnswers = {};
            saveState();
            renderQuiz();
        });
    }

    function renderAll() {
        renderCurriculum();
        renderCases();
        renderGlossary();
        renderCrossSearchSummary();
    }

    // Boot
    applyPreferences();
    renderSideNav();
    initGlossaryCategories();
    updateProgress();
    calculateCapacity();
    renderSandbox();
    renderPlaybookAndRoadmap();
    renderQuiz();
    renderAll();
})();