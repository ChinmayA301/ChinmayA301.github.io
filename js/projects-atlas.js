/* Projects atlas: orbit map, cluster view, topic filters, searchable index and
   detail dialog. Ported from the "Orbit" Figma Make design (React) to plain JS,
   fed by data/projects.json. */
(() => {
    "use strict";

    const TOPICS = [
        { key: "ai", label: "AI & agents" },
        { key: "ds", label: "Data science" },
        { key: "de", label: "Data engineering" },
        { key: "ml", label: "Machine learning" },
        { key: "dashboards", label: "Dashboards & BI" },
        { key: "sports", label: "Sports analytics" },
        { key: "civic", label: "Public sector" },
        { key: "health", label: "Healthcare" },
        { key: "finance", label: "Business & finance" },
        { key: "geo", label: "Geospatial" },
        { key: "eval", label: "AI evaluation & governance" },
        { key: "security", label: "Trust & security" },
        { key: "fun", label: "Fun builds" },
        { key: "coursework", label: "Coursework" }
    ];
    const topicOf = key => TOPICS.find(t => t.key === key) || TOPICS[1];
    const topicList = p => p.topics.map(t => topicOf(t).label).join(" · ");
    const SOURCE_LABEL = { live: "Live site", github: "GitHub", blog: "Blog post", image: "Screenshot", repo: "Private repository" };

    // Projects that share a "group" in projects.json collapse into one bubble.
    const GROUPS = {
        skm: {
            name: "SKM",
            sub: "Football analytics",
            text: "Football work in one place: the SKM metric for match moments, and the products built alongside it.",
            topic: "sports"
        }
    };

    const GLYPHS = {
        ai: '<path d="m6 7 6 5 6-7m-6 7 6 6M6 17l6-5"/><circle cx="6" cy="7" r="1.6"/><circle cx="6" cy="17" r="1.6"/><circle cx="18" cy="5" r="1.6"/><circle cx="18" cy="18" r="1.6"/><circle cx="12" cy="12" r="2" fill="currentColor"/>',
        ds: '<path d="M4 20V4m0 16h16"/><circle cx="9" cy="14" r="1.4"/><circle cx="12" cy="9" r="1.4"/><circle cx="16" cy="12" r="1.4"/><circle cx="18" cy="6" r="1.4"/>',
        de: '<ellipse cx="12" cy="6" rx="7" ry="2.5"/><path d="M5 6v6c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 12v6c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-6"/>',
        ml: '<circle cx="5" cy="7" r="1.6"/><circle cx="5" cy="17" r="1.6"/><circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/><circle cx="19" cy="12" r="1.6"/><path d="m6.5 7.5 4 4m-4-3.6 4-2.4m-4 10 4-4m-4 4.6 4 1.6M13.6 5.6l3.9 5.5m-3.9.9h3.8m-3.8 6.4 3.9-5.5"/>',
        dashboards: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 20v-6m4 6v-8m4 8v-4"/>',
        sports: '<circle cx="12" cy="12" r="8"/><path d="m12 8 3.2 2.3-1.2 3.7h-4l-1.2-3.7Z"/><path d="M12 8V4m3.2 6.3 3.6-1.3M14 14l2.3 3.2M10 14l-2.3 3.2m.5-6.9L4.6 9"/>',
        civic: '<path d="M3 10 12 4l9 6M5 10v8m4-8v8m6-8v8m4-8v8M3 20h18"/>',
        health: '<path d="M12 20s-7-4.3-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.7-7 10-7 10Z"/><path d="M8 12h2l1-2 2 4 1-2h2"/>',
        finance: '<path d="M4 19h16M6 15v-3m4 3V9m4 6v-5m4 5V6"/><path d="m5 9 4-3 4 2 6-4"/>',
        geo: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c2.5 2.3 3.6 5 3.6 8s-1.1 5.7-3.6 8c-2.5-2.3-3.6-5-3.6-8s1.1-5.7 3.6-8Z"/>',
        eval: '<path d="M9 4h6l-1 4H10Z"/><path d="M6 8h12v12H6Z"/><path d="m9 14 2 2 4-4"/>',
        security: '<path d="M12 3 19 6v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6Z"/><path d="m9 12 2 2 4-4"/>',
        fun: '<rect x="3" y="7" width="18" height="11" rx="4"/><path d="M7.5 10.5v4m-2-2h4"/><circle cx="15.5" cy="11.5" r="1" fill="currentColor"/><circle cx="17.5" cy="13.8" r="1" fill="currentColor"/>',
        coursework: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5Zm0 15A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M8 7h8M8 11h6"/>'
    };
    const ICONS = {
        orbit: '<ellipse cx="12" cy="12" rx="10" ry="5.25" transform="rotate(-32 12 12)"/><circle cx="12" cy="12" r="2.55" fill="currentColor" stroke="none"/><circle cx="20.1" cy="7.3" r="1.6" fill="currentColor" stroke="none"/>',
        cluster: '<circle cx="12" cy="7" r="3"/><circle cx="8" cy="14.5" r="3"/><circle cx="16" cy="14.5" r="3"/>',
        close: '<path d="m6 6 12 12M18 6 6 18"/>',
        left: '<path d="m14 6-6 6 6 6"/>',
        right: '<path d="m10 6 6 6-6 6"/>',
        search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/>',
        pulse: '<path d="M1 12h5l2-4 3 8 3-11 3 7h6"/>'
    };
    const svg = (paths, size, cls) => `<svg${cls ? ` class="${cls}"` : ""} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
    const num = i => String(i + 1).padStart(2, "0");
    const el = (tag, cls, text) => {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text != null) n.textContent = text;
        return n;
    };

    /* ---------- geometry (from the design's orbit-geometry.ts) ---------- */
    function rotate([x, y, z], yaw, pitch) {
        const a = x * Math.cos(yaw) + z * Math.sin(yaw);
        const b = z * Math.cos(yaw) - x * Math.sin(yaw);
        return [a, y * Math.cos(pitch) - b * Math.sin(pitch), y * Math.sin(pitch) + b * Math.cos(pitch)];
    }

    function makeCamera(width, height, yaw, pitch) {
        const focal = Math.max(510, width * .92);
        const scaleAt = z => focal / (focal - z);
        return {
            scaleAt,
            project(point) {
                const [x, y, z] = rotate(point, yaw, pitch);
                const s = scaleAt(z);
                return { x: width / 2 + x * s, y: height / 2 + y * s, z, scale: s };
            }
        };
    }

    const CLUSTER_ROWS = [3, 4, 5, 6, 7, 6, 5, 4];
    function clusterSlot(index) {
        let start = 0;
        for (const [row, count] of CLUSTER_ROWS.entries()) {
            if (index < start + count) return { x: index - start - (count - 1) / 2, y: row - (CLUSTER_ROWS.length - 1) / 2 };
            start += count;
        }
        return { x: 0, y: 0 };
    }

    /* ---------- data ---------- */
    function actions(p) {
        const seen = new Set();
        const list = [];
        const push = (label, url) => {
            if (!url || seen.has(url)) return;
            seen.add(url);
            list.push({ label, url });
        };
        (p.links || []).forEach(l => push(l.label, l.url));
        if (p.link) push(/github\.com/i.test(p.link) ? "GitHub" : "Open project", p.link);
        // live / demo first, then GitHub, then the rest
        const rank = l => /github\.com/.test(l.url) ? 1 : /brainvomit\.blog/.test(l.url) ? 2 : /^https?:/.test(l.url) ? 0 : 3;
        return list.sort((a, b) => rank(a) - rank(b));
    }

    function escapeText(v) {
        return String(v).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    }

    function hostPath(url) {
        try {
            const u = new URL(url, location.origin);
            if (u.hostname === "github.com") return `github.com${u.pathname.replace(/\/$/, "")}`;
            if (u.origin === location.origin) return `app.chinmayarora.com${u.pathname}`;
            return u.hostname.replace(/^www\./, "") + (u.pathname.length > 1 ? u.pathname.replace(/\/$/, "") : "");
        } catch (e) { return url; }
    }

    function splitTitle(title) {
        const i = title.indexOf(" — ");
        return i > 0 ? [title.slice(0, i), title.slice(i + 3)] : [title, ""];
    }

    // Deterministic orbit layout: a sunflower spiral, featured work near the centre.
    function layout(items) {
        const n = items.length;
        const depths = [94, -90, 39, 72, -45, -115, 22];
        return items.map((p, i) => {
            const r = Math.sqrt((i + .6) / n);
            const a = i * 2.39996 + .4;
            const x = Math.max(7, Math.min(93, 50 + Math.cos(a) * r * 43));
            const y = Math.max(9, Math.min(91, 50 + Math.sin(a) * r * 41));
            const size = p.featured ? 64 - (i % 3) * 2 : 44 + ((i * 7) % 4) * 3;
            return { x, y, size, z: depths[i % depths.length] };
        });
    }

    /* ---------- app ---------- */
    async function init() {
        const root = document.getElementById("atlas");
        if (!root) return;
        let raw;
        try {
            const res = await fetch("/data/projects.json", { cache: "no-store" });
            raw = await res.json();
        } catch (e) {
            root.querySelector("[data-board]").innerHTML = '<p class="atlas-empty">Could not load projects.</p>';
            console.error(e);
            return;
        }

        const items = raw
            .map(p => ({ ...p, actions: actions(p) }))
            .filter(p => p.category && !p.hidden)
            .sort((a, b) => (Boolean(b.featured) - Boolean(a.featured)) || ((a.featured_order || 99) - (b.featured_order || 99)));
        const entries = [];
        const groupAt = {};
        items.forEach(p => {
            const [name, sub] = splitTitle(p.title);
            const topics = (p.topics && p.topics.length ? p.topics : [p.category]).filter(t => TOPICS.some(x => x.key === t));
            const member = { ...p, name, sub, topic: topics[0], topics };
            const g = p.group && GROUPS[p.group];
            if (!g) { entries.push(member); return; }
            if (!groupAt[p.group]) {
                groupAt[p.group] = { ...g, title: `${g.name} — ${g.sub}`, isGroup: true, members: [], topics: [], actions: [], featured: true, shot: null };
                entries.push(groupAt[p.group]);
            }
            const grp = groupAt[p.group];
            grp.members.push(member);
            member.topics.forEach(t => { if (!grp.topics.includes(t)) grp.topics.push(t); });
        });
        Object.values(groupAt).forEach(g => {
            g.members.sort((a, b) => (b.name === g.name) - (a.name === g.name) || (b.name.startsWith(g.name) - a.name.startsWith(g.name)));
            g.status = `${g.members.length} projects`;
            g.shot = g.members[0].shot;
            g.actions = g.members[0].actions;
            g.tags = g.members.flatMap(m => [m.title, m.summary, m.description, m.stack, ...(m.tags || [])]);
        });
        const places = layout(entries);
        const projects = entries.map((p, i) => ({ ...p, ...places[i], index: i }));
        // cluster order groups each topic together
        const clusterOrder = [...projects].sort((a, b) => TOPICS.findIndex(t => t.key === a.topic) - TOPICS.findIndex(t => t.key === b.topic) || a.index - b.index);
        clusterOrder.forEach((p, i) => { p.slot = clusterSlot(i); });

        const usedTopics = TOPICS.filter(t => projects.some(p => p.topics.includes(t.key)));
        const total = projects.reduce((n, p) => n + (p.isGroup ? p.members.length : 1), 0);


        // neighbour links: 3 nearest per project
        const dist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * .67);
        const linkSet = new Set();
        projects.forEach(p => projects.filter(o => o !== p).sort((a, b) => dist(p, a) - dist(p, b)).slice(0, 3)
            .forEach(o => linkSet.add([Math.min(p.index, o.index), Math.max(p.index, o.index)].join(":"))));
        const links = [...linkSet].map(s => s.split(":").map(Number));

        const state = { cluster: false, paused: false, filter: null, query: "", hot: null, active: null };
        const params = new URLSearchParams(location.search);
        const legacy = { bi: "dashboards", pipelines: "de", analytics: "ds", research: "ml", security: "security" };
        const wanted = legacy[params.get("topic")] || params.get("topic");
        if (usedTopics.some(t => t.key === wanted)) state.filter = wanted;
        state.query = params.get("q") || "";

        /* --- toolbar --- */
        const sw = root.querySelector("[data-switch]");
        sw.innerHTML = `<button type="button" data-view="orbit" aria-pressed="true">${svg(ICONS.orbit, 16)} Orbit</button><button type="button" data-view="cluster" aria-pressed="false">${svg(ICONS.cluster, 16)} Cluster</button>`;
        root.querySelector("[data-map-icon]").innerHTML = svg(ICONS.orbit, 18);
        const filters = root.querySelector("[data-filters]");
        filters.innerHTML = `<button type="button" data-topic="">All topics</button>` +
            usedTopics.map(t => `<button type="button" class="t-${t.key}" data-topic="${t.key}"><i class="atlas-dot"></i>${t.label}</button>`).join("");

        /* --- board --- */
        const board = root.querySelector("[data-board]");
        const tracks = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        tracks.setAttribute("class", "atlas-tracks");
        tracks.setAttribute("aria-hidden", "true");
        board.appendChild(tracks);
        const pause = el("button", "atlas-pause");
        pause.type = "button";
        pause.setAttribute("aria-pressed", "false");
        pause.innerHTML = `${svg(ICONS.pulse, 20)} Pause pulse`;
        board.appendChild(pause);
        const empty = el("p", "atlas-empty", "No projects match your filters.");
        empty.hidden = true;
        board.appendChild(empty);

        const nodes = projects.map(p => {
            const node = el("div", `atlas-node t-${p.topic}`);
            const b = el("button", "atlas-bubble");
            b.type = "button";
            b.setAttribute("aria-label", `${p.title}, ${topicList(p)}`);
            b.innerHTML = `<span class="atlas-bubble-motion"><span class="atlas-face">${svg(GLYPHS[p.topic], 24, "atlas-glyph")}</span></span>` +
                (p.isGroup ? `<span class="atlas-count" aria-hidden="true">${p.members.length}</span>` : "");
            if (p.isGroup) { node.classList.add("is-group"); b.setAttribute("aria-label", `${p.name} group, ${p.members.length} projects`); }
            const label = el("span", "atlas-label");
            label.setAttribute("aria-hidden", "true");
            label.appendChild(el("strong", null, p.name));
            node.append(b, label);
            b.addEventListener("click", () => open(p.index, b));
            b.addEventListener("mouseenter", () => setHot(p.index));
            b.addEventListener("mouseleave", () => setHot(null));
            b.addEventListener("focus", () => setHot(p.index));
            b.addEventListener("blur", () => setHot(null));
            board.appendChild(node);
            return node;
        });

        /* --- index --- */
        const list = root.querySelector("[data-list]");
        const rows = projects.map(p => {
            const li = el("li");
            const b = el("button", `atlas-row t-${p.topic}`);
            b.type = "button";
            b.innerHTML = `<i class="atlas-dot"></i>`;
            const text = el("span", "atlas-row-text");
            text.append(el("strong", null, p.name), el("span", null, p.isGroup ? `Group · ${p.members.map(m => m.name).join(", ")}` : topicList(p)));
            b.appendChild(text);
            b.addEventListener("click", () => open(p.index, b));
            b.addEventListener("mouseenter", () => setHot(p.index));
            b.addEventListener("mouseleave", () => setHot(null));
            b.addEventListener("focus", () => setHot(p.index));
            b.addEventListener("blur", () => setHot(null));
            li.appendChild(b);
            list.appendChild(li);
            return li;
        });
        const listEmpty = el("li", "atlas-list-empty");
        listEmpty.innerHTML = '<p>No matching projects.</p><button type="button">Clear filters</button>';
        listEmpty.hidden = true;
        list.appendChild(listEmpty);
        listEmpty.querySelector("button").addEventListener("click", () => { state.filter = null; state.query = ""; search.value = ""; apply(); });

        /* --- overlap matrix: projects x topics, shares the map's filter --- */
        const ov = document.querySelector("[data-overlap]");
        const ovRows = [];
        const ovCols = {};
        if (ov) {
            const table = ov.querySelector("[data-ov-table]");
            const read = ov.querySelector("[data-ov-read]");
            const readDefault = read.textContent;
            const tIdx = k => usedTopics.findIndex(t => t.key === k);
            const order = [...projects].sort((a, b) => tIdx(a.topic) - tIdx(b.topic) || b.topics.length - a.topics.length || a.name.localeCompare(b.name));
            const counts = Object.fromEntries(usedTopics.map(t => [t.key, projects.filter(p => p.topics.includes(t.key)).length]));
            const max = Math.max(...Object.values(counts));
            const multi = projects.filter(p => p.topics.length > 1).length;
            const top = usedTopics.reduce((a, t) => counts[t.key] > counts[a.key] ? t : a, usedTopics[0]);
            ov.querySelector("[data-ov-summary]").textContent =
                `${projects.length} entries across ${usedTopics.length} topics. ${multi} sit in more than one; ${top.label} is the widest, with ${counts[top.key]}.`;

            const thead = el("thead");
            const hr = el("tr");
            const corner = el("th", "ov-name");
            corner.scope = "col";
            corner.textContent = "Project";
            hr.appendChild(corner);
            const tr2 = el("tr", "ov-totals");
            const th2 = el("th", "ov-name");
            th2.scope = "row";
            th2.textContent = "Projects per topic";
            tr2.appendChild(th2);
            usedTopics.forEach(t => {
                const th = el("th", `ov-col t-${t.key}`);
                th.scope = "col";
                const b = el("button", null);
                b.type = "button";
                b.dataset.topic = t.key;
                b.setAttribute("aria-pressed", "false");
                b.innerHTML = `<span>${escapeText(t.label)}</span>`;
                b.addEventListener("click", () => { state.filter = state.filter === t.key ? null : t.key; apply(); });
                const say = () => { read.textContent = `${t.label}: ${counts[t.key]} project${counts[t.key] === 1 ? "" : "s"}`; table.dataset.col = t.key; };
                b.addEventListener("mouseenter", say);
                b.addEventListener("focus", say);
                b.addEventListener("mouseleave", () => { read.textContent = readDefault; delete table.dataset.col; });
                b.addEventListener("blur", () => { read.textContent = readDefault; delete table.dataset.col; });
                th.appendChild(b);
                hr.appendChild(th);
                const td = el("td", `ov-total t-${t.key}`);
                td.innerHTML = `<span class="ov-bar" style="--v:${(counts[t.key] / max).toFixed(3)}"></span><span class="ov-n">${counts[t.key]}</span>`;
                tr2.appendChild(td);
                ovCols[t.key] = [th, td];
            });
            thead.append(hr, tr2);
            const tbody = el("tbody");
            let lastTopic = null;
            order.forEach(p => {
                const tr = el("tr", p.topic !== lastTopic ? "is-first" : "");
                lastTopic = p.topic;
                const th = el("th", "ov-name");
                th.scope = "row";
                const b = el("button", null, p.name);
                b.type = "button";
                const say = () => { setHot(p.index); read.textContent = `${p.name}: ${topicList(p)}`; };
                b.addEventListener("click", () => open(p.index, b));
                b.addEventListener("mouseenter", say);
                b.addEventListener("focus", say);
                b.addEventListener("mouseleave", () => { setHot(null); read.textContent = readDefault; });
                b.addEventListener("blur", () => { setHot(null); read.textContent = readDefault; });
                th.appendChild(b);
                tr.appendChild(th);
                usedTopics.forEach(t => {
                    const td = el("td", `t-${t.key}`);
                    td.dataset.col = t.key;
                    if (p.topics.includes(t.key)) {
                        const main = p.topic === t.key;
                        td.innerHTML = `<i class="ov-dot ${main ? "is-primary" : "is-also"}" role="img" aria-label="${escapeText(t.label)}${main ? ", main topic" : ""}"></i>`;
                        td.addEventListener("mouseenter", () => { read.textContent = `${p.name} · ${t.label}${main ? " (main topic)" : ""}`; table.dataset.col = t.key; setHot(p.index); });
                        td.addEventListener("mouseleave", () => { read.textContent = readDefault; delete table.dataset.col; setHot(null); });
                        td.addEventListener("click", () => open(p.index, b));
                    }
                    tr.appendChild(td);
                });
                tbody.appendChild(tr);
                ovRows[p.index] = tr;
            });
            const cap = el("caption", "visually-hidden", "Projects by topic. Each row is a project; a filled mark is its main topic, a ring is another topic it covers.");
            table.append(cap, thead, tbody);
            ov.hidden = false;
        }

        const search = root.querySelector("[data-search]");
        root.querySelector("[data-search-icon]").innerHTML = svg(ICONS.search, 18);
        search.value = state.query;

        /* --- filtering --- */
        let visible = projects;
        function apply() {
            const q = state.query.trim().toLowerCase();
            visible = projects.filter(p => (!state.filter || p.topics.includes(state.filter)) &&
                [p.title, p.summary, p.description, p.stack, p.status, topicList(p), ...(p.tags || [])].join(" ").toLowerCase().includes(q));
            const match = new Set(visible.map(p => p.index));
            projects.forEach((p, i) => {
                const on = match.has(i);
                nodes[i].classList.toggle("is-dimmed", !on);
                nodes[i].querySelector("button").disabled = !on;
                rows[i].hidden = !on;
                if (ovRows[i]) ovRows[i].classList.toggle("is-dimmed", !on);
            });
            Object.entries(ovCols).forEach(([k, cells]) => {
                cells.forEach(c => c.classList.toggle("is-on", k === state.filter));
                cells[0].querySelector("button").setAttribute("aria-pressed", String(k === state.filter));
            });
            empty.hidden = match.size > 0;
            listEmpty.hidden = match.size > 0;
            filters.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String((b.dataset.topic || null) === state.filter)));
            root.querySelector("[data-count]").innerHTML = `<b>${visible.length} of ${projects.length}</b> projects shown`;
            root.querySelector("[data-badge]").textContent = String(visible.length);
            draw();
            const next = new URL(location.href);
            if (state.filter) next.searchParams.set("topic", state.filter); else next.searchParams.delete("topic");
            if (q) next.searchParams.set("q", state.query.trim()); else next.searchParams.delete("q");
            history.replaceState({}, "", next);
        }

        function setHot(i) {
            if (state.hot != null) { nodes[state.hot].classList.remove("is-hot"); rows[state.hot].firstChild.classList.remove("is-hot"); ovRows[state.hot]?.classList.remove("is-hot"); }
            state.hot = i;
            if (i != null) { nodes[i].classList.add("is-hot"); rows[i].firstChild.classList.add("is-hot"); ovRows[i]?.classList.add("is-hot"); }
        }

        filters.addEventListener("click", e => {
            const b = e.target.closest("button[data-topic]");
            if (!b) return;
            const t = b.dataset.topic || null;
            state.filter = state.filter === t ? null : t;
            apply();
        });
        search.addEventListener("input", () => { state.query = search.value; apply(); });
        sw.addEventListener("click", e => {
            const b = e.target.closest("button[data-view]");
            if (!b) return;
            state.cluster = b.dataset.view === "cluster";
            sw.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
            board.classList.toggle("is-cluster", state.cluster);
            if (state.cluster) aim(0, 0);
            draw();
        });
        pause.addEventListener("click", () => {
            state.paused = !state.paused;
            pause.setAttribute("aria-pressed", String(state.paused));
            pause.lastChild.textContent = state.paused ? " Resume pulse" : " Pause pulse";
            board.classList.toggle("is-paused", state.paused);
        });

        /* --- drawing --- */
        let size = { width: board.clientWidth || 900, height: board.clientHeight || 480 };
        const look = { x: 0, y: 0 };
        const target = { x: 0, y: 0 };
        let frame = 0;
        const reduce = matchMedia("(prefers-reduced-motion: reduce)");

        function aim(x, y) {
            target.x = x; target.y = y;
            if (frame) return;
            const tick = () => {
                const dx = target.x - look.x, dy = target.y - look.y;
                const done = Math.abs(dx) + Math.abs(dy) < .002;
                if (done) { look.x = target.x; look.y = target.y; } else { look.x += dx * .18; look.y += dy * .18; }
                draw();
                frame = done ? 0 : requestAnimationFrame(tick);
            };
            frame = requestAnimationFrame(tick);
        }

        board.addEventListener("pointermove", e => {
            if (state.cluster || e.pointerType !== "mouse" || reduce.matches) return;
            const r = board.getBoundingClientRect();
            aim((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1);
        });
        board.addEventListener("pointerleave", () => { if (target.x || target.y) aim(0, 0); });
        new ResizeObserver(() => {
            if (board.clientWidth && board.clientHeight) { size = { width: board.clientWidth, height: board.clientHeight }; draw(); }
        }).observe(board);

        const xy = p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`;

        function draw() {
            const { width, height } = size;
            const compact = width < 560;
            const camera = makeCamera(width, height, look.x * (compact ? .15 : .32), look.y * (compact ? .12 : .23));
            const rowsN = Math.ceil(projects.length / 5);
            const orbit = projects.map((p, i) => {
                const x = compact ? 10 + (i % 5) * 20 : p.x;
                const y = compact ? 7 + Math.floor(i / 5) * (86 / Math.max(1, rowsN - 1)) : p.y;
                const z = p.z * (compact ? .38 : 1);
                const s = camera.scaleAt(z);
                const pr = camera.project([(x / 100 - .5) * width / s, (y / 100 - .5) * height / s, z]);
                pr.x = Math.max(24, Math.min(width - 24, pr.x));
                pr.y = Math.max(28, Math.min(height - 28, pr.y));
                return { x, y, pr };
            });

            // tracks
            const toScreen = pt => camera.project(rotate(pt, -.63, .58));
            const line = (a, b) => `M${xy(toScreen(a))}L${xy(toScreen(b))}`;
            const extent = Math.min(width * .36, height * .53, 260);
            const floor = extent * .92;
            const grid = Array.from({ length: 9 }, (_, i) => (i / 4 - 1) * floor);
            const circle = rad => Array.from({ length: 61 }, (_, i) => {
                const a = i * Math.PI / 30;
                return xy(toScreen([Math.cos(a) * rad, 0, Math.sin(a) * rad]));
            }).join(" ");
            const match = new Set(visible.map(p => p.index));
            const axes = [
                { label: "X", end: [extent * 1.21, 0, 0], color: "oklch(0.8 0.09 255)" },
                { label: "Y", end: [0, -extent * .79, 0], color: "oklch(0.84 0.09 185)" },
                { label: "Z", end: [0, 0, extent * 1.07], color: "oklch(0.81 0.1 300)" }
            ];
            tracks.setAttribute("viewBox", `0 0 ${width} ${height}`);
            tracks.innerHTML =
                `<g class="orbit-grid">${grid.map(g => `<path d="${line([-floor, 0, g], [floor, 0, g])} ${line([g, 0, -floor], [g, 0, floor])}"/>`).join("")}</g>` +
                [.59, .96, 1.18].map(f => `<polyline class="orbit-ring" points="${circle(extent * f)}"/>`).join("") +
                (compact ? [] : links).map(([a, b]) => `<path class="${match.has(a) && match.has(b) ? "link-on" : "link-off"}" d="M${xy(orbit[a].pr)}L${xy(orbit[b].pr)}"/>`).join("") +
                axes.map(({ label, end, color }) => {
                    const t = toScreen(end);
                    return `<path d="${line([0, 0, 0], end)}" stroke="${color}" stroke-dasharray="4 4"/><circle cx="${t.x}" cy="${t.y}" r="2.6" fill="${color}"/>` +
                        `<text x="${t.x + (label === "Z" ? -13 : 8)}" y="${t.y + (label === "Y" ? -6 : 5)}" fill="${color}">${label}</text>`;
                }).join("");

            // nodes
            const spacing = Math.min(46, (width - 44) / 7);
            projects.forEach((p, i) => {
                const { x, y, pr } = orbit[i];
                const n = nodes[i];
                const side = state.cluster ? p.slot.x : (x > 78 ? 2 : x < 22 ? -2 : 0);
                n.classList.toggle("is-compact", compact && !state.cluster);
                n.classList.toggle("is-east", side > 1);
                n.classList.toggle("is-west", side < -1);
                const st = n.style;
                st.setProperty("--x", `${x}%`);
                st.setProperty("--y", `${y}%`);
                st.setProperty("--size", `${p.size}px`);
                st.setProperty("--dx", `${(pr.x - x / 100 * width).toFixed(1)}px`);
                st.setProperty("--dy", `${(pr.y - y / 100 * height).toFixed(1)}px`);
                st.setProperty("--depth-scale", pr.scale.toFixed(3));
                st.setProperty("--layer", String(Math.round(pr.z) + 300));
                st.setProperty("--cx", `${p.slot.x * spacing}px`);
                st.setProperty("--cy", `${p.slot.y * spacing * .866}px`);
                st.setProperty("--beat-delay", `${((p.slot.x + 3.5) * .145 + (p.slot.y + 3.5) * .075 - 3.2).toFixed(3)}s`);
            });
        }

        /* --- detail dialog --- */
        const dialog = document.getElementById("atlasDetail");
        const closeBtn = dialog.querySelector("[data-close]");
        closeBtn.innerHTML = svg(ICONS.close, 18);
        const prev = dialog.querySelector("[data-prev]");
        const next = dialog.querySelector("[data-next]");
        prev.innerHTML = svg(ICONS.left, 18);
        next.innerHTML = svg(ICONS.right, 18);
        let trigger = null;

        function fill(i) {
            const p = projects[i];
            state.active = i;
            const inner = dialog.querySelector(".atlas-detail-inner");
            inner.className = `atlas-detail-inner t-${p.topic}`;
            dialog.querySelector("[data-d-meta]").innerHTML = `<i class="atlas-dot"></i>${escapeText(topicList(p))}`;
            dialog.querySelector("[data-d-title]").textContent = p.name;
            const sub = dialog.querySelector("[data-d-sub]");
            sub.textContent = p.sub;
            sub.hidden = !p.sub;
            dialog.querySelector("[data-d-text]").textContent = p.isGroup ? p.text : (p.summary || p.description || "");
            dialog.querySelector("[data-d-status]").textContent = p.status || "";
            const linksEl = dialog.querySelector("[data-d-links]");
            linksEl.innerHTML = "";
            (p.isGroup ? [] : p.actions).slice(0, 3).forEach(a => {
                const link = el("a", null, a.label);
                link.href = a.url;
                if (/^https?:/.test(a.url)) { link.target = "_blank"; link.rel = "noopener"; }
                linksEl.appendChild(link);
            });
            const media = dialog.querySelector("[data-d-media]");
            media.innerHTML = "";
            const shot = p.shot || { from: "image" };
            const barUrl = shot.url || (p.actions[0] && p.actions[0].url) || "";
            const bar = el("div", "atlas-frame-bar");
            bar.append(el("span", "atlas-frame-url", barUrl ? hostPath(barUrl) : "Not public yet"),
                el("span", `atlas-frame-src${shot.from === "live" ? " is-live" : ""}`, SOURCE_LABEL[shot.from] || ""));
            const view = el(barUrl ? "a" : "div", "atlas-frame-view");
            if (barUrl) {
                view.href = barUrl;
                if (/^https?:/.test(barUrl)) { view.target = "_blank"; view.rel = "noopener"; }
                view.setAttribute("aria-label", `Open ${p.name}: ${SOURCE_LABEL[shot.from] || "project"}`);
            }
            if (shot.src) {
                const img = el("img");
                img.src = shot.src;
                img.decoding = "async";
                const what = { live: "the live site", github: "the GitHub repository", blog: "the blog post" }[shot.from] || "the project";
                img.alt = `Screenshot of ${what} for ${p.name}`;
                if (/\.svg$/.test(shot.src)) view.classList.add("is-contain");
                view.appendChild(img);
            } else {
                const repo = el("div", "atlas-repo");
                const slug = (shot.repo || p.name).split("/");
                const nm = el("strong");
                if (slug.length > 1) nm.appendChild(el("span", null, `${slug[0]} / `));
                nm.appendChild(document.createTextNode(slug[slug.length - 1]));
                repo.append(nm, el("p", null, shot.desc || ""), el("small", null, p.repo_note || "Private repository"));
                view.appendChild(repo);
            }
            media.append(bar, view);
            if (p.isGroup) {
                const ul = el("ul", "atlas-members");
                p.members.forEach(m => {
                    const li = el("li");
                    li.append(el("strong", null, m.name), el("p", null, m.summary || m.description || ""));
                    const ls = el("div", "atlas-member-links");
                    m.actions.slice(0, 3).forEach(a => {
                        const link = el("a", null, a.label);
                        link.href = a.url;
                        if (/^https?:/.test(a.url)) { link.target = "_blank"; link.rel = "noopener"; }
                        ls.appendChild(link);
                    });
                    li.appendChild(ls);
                    ul.appendChild(li);
                });
                media.appendChild(ul);
            }
            prev.disabled = next.disabled = visible.length < 2;
        }

        function open(i, from) {
            trigger = from;
            fill(i);
            if (!dialog.open) dialog.showModal();
            closeBtn.focus();
        }

        function shift(d) {
            if (state.active == null || !visible.length) return;
            const at = visible.findIndex(p => p.index === state.active);
            fill(visible[(at + d + visible.length) % visible.length].index);
        }

        closeBtn.addEventListener("click", () => dialog.close());
        prev.addEventListener("click", () => shift(-1));
        next.addEventListener("click", () => shift(1));
        dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
        dialog.addEventListener("keydown", e => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); shift(e.key === "ArrowLeft" ? -1 : 1); }
        });
        dialog.addEventListener("close", () => { state.active = null; if (trigger && trigger.isConnected) trigger.focus(); });

        apply();
    }

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
})();
