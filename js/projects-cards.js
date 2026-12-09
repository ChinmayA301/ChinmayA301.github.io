/* Projects page: sections of preview cards built from data/projects.json.
   Each project carries a "category" and a "shot" ({ from, src, url }).
   Preview order of preference: live site, GitHub, blog post, a relevant image. */
(() => {
    "use strict";

    const SECTIONS = [
        { key: "ai", title: "AI implementations", note: "Agents, retrieval and evaluation systems, from governance tooling to the agents that run my own workflows." },
        { key: "dashboards", title: "Dashboards", note: "Dashboards backed by scheduled pipelines or a warehouse, open to anyone." },
        { key: "security", title: "Cybersecurity", note: "Provenance and trust signals for software and digital artifacts." },
        { key: "sports", title: "Sports", note: "Football and cricket analytics. SKM and TransferSignal share one card." },
        { key: "fun", title: "Fun builds", note: "Interactive experiments made for the fun of building them." },
        { key: "research", title: "Models & research", note: "Models and evaluations with the method written up: fairness, calibration, benchmarks, imaging." },
        { key: "analytics", title: "Analytics & public data", note: "Segmentation, BI and pipelines on public and client data." },
        { key: "coursework", title: "Coursework", note: "Graduate and undergraduate projects." }
    ];

    const GROUPS = {
        skm: { name: "SKM", sub: "Football analytics", text: "The SKM match metric and the football products built alongside it." }
    };

    // the card that leads each section (spans two columns); the rest follow by preview source
    const LEAD = {
        ai: "Aegis AI Governance", dashboards: "Live Seismic", security: "Wax Seal", sports: "SKM",
        fun: "Geo Visualizer", research: "Healthcare Readmission", analytics: "Successful India", coursework: "Sequential Decisions"
    };
    const SOURCE_RANK = { live: 0, github: 1, blog: 2, image: 3, repo: 4 };
    const titleOf = p => p.isGroup ? p.name : p.title;

    const SOURCE_LABEL = { live: "Live site", github: "GitHub", blog: "Blog post", image: "Screenshot", repo: "Private repository" };

    const el = (tag, cls, text) => {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text != null) n.textContent = text;
        return n;
    };

    function splitTitle(t) {
        const i = t.indexOf(" — ");
        return i > 0 ? [t.slice(0, i), t.slice(i + 3)] : [t, ""];
    }

    function linksOf(p) {
        const seen = new Set();
        const out = [];
        const add = (label, url) => { if (url && !seen.has(url)) { seen.add(url); out.push({ label, url }); } };
        (p.links || []).forEach(l => add(l.label, l.url));
        if (p.link) add(/github\.com/i.test(p.link) ? "GitHub" : "Open project", p.link);
        return out;
    }

    // live site first, then GitHub, then the blog, then anything else
    function primaryOf(links) {
        const rank = l => /github\.com/.test(l.url) ? 1 : /brainvomit\.blog/.test(l.url) ? 2 : /^https?:/.test(l.url) ? 0 : 3;
        return [...links].sort((a, b) => rank(a) - rank(b))[0] || null;
    }

    function hostPath(url) {
        try {
            const u = new URL(url, location.origin);
            if (u.hostname === "github.com") return `github.com${u.pathname.replace(/\/$/, "")}`;
            if (u.origin === location.origin) return `app.chinmayarora.com${u.pathname}`;
            return u.hostname.replace(/^www\./, "") + (u.pathname.length > 1 ? u.pathname.replace(/\/$/, "") : "");
        } catch (e) { return url; }
    }

    function anchor(link, cls) {
        const a = el("a", cls, link.label);
        a.href = link.url;
        if (/^https?:/.test(link.url) && !link.url.startsWith(location.origin)) { a.target = "_blank"; a.rel = "noopener"; }
        return a;
    }

    function shotFigure(p, primary) {
        const shot = p.shot || { from: "image" };
        const fig = el("div", "pc-shot");
        if (shot.src) {
            if (/\.svg$/.test(shot.src)) fig.classList.add("is-contain");
            const img = el("img");
            img.src = shot.src;
            img.loading = "lazy";
            img.decoding = "async";
            img.width = 1200;
            img.height = 750;
            const what = { live: "the live site", github: "the GitHub repository", blog: "the blog post", image: "the project" }[shot.from] || "the project";
            img.alt = `Screenshot of ${what} for ${p.title}`;
            fig.appendChild(img);
        } else {
            const repo = el("div", "pc-repo");
            const name = el("strong");
            const slug = (shot.repo || splitTitle(p.title)[0]).split("/");
            name.innerHTML = slug.length > 1 ? `<span>${slug[0]} / </span>` : "";
            name.appendChild(document.createTextNode(slug[slug.length - 1]));
            repo.append(name, el("p", null, shot.desc || ""), el("small", null, p.repo_note || "Private repository"));
            fig.appendChild(repo);
        }
        return fig;
    }

    function card(p) {
        const links = p.isGroup ? [] : linksOf(p);
        const primary = p.isGroup ? null : primaryOf(links);
        const shot = p.shot || { from: "image" };
        const art = el("article", "pc-card");

        const bar = el("div", "pc-bar");
        const groupLead = p.isGroup ? primaryOf(linksOf(p.members[0])) : null;
        const barUrl = shot.url || (primary && primary.url) || (groupLead && groupLead.url) || "";
        bar.append(el("span", "pc-bar-url", barUrl ? hostPath(barUrl) : "Not public yet"),
            el("span", `pc-bar-src${shot.from === "live" ? " is-live" : ""}`, SOURCE_LABEL[shot.from] || ""));
        art.append(bar, shotFigure(p, primary));

        const body = el("div", "pc-body");
        const [name, sub] = p.isGroup ? [p.name, p.sub] : splitTitle(p.title);
        const h = el("h3", "pc-title", name);
        if (sub) { h.append(" "); h.appendChild(el("span", "pc-sub", sub)); }
        body.appendChild(h);

        if (p.isGroup) {
            body.appendChild(el("p", "pc-summary", p.text));
            const ul = el("ul", "pc-members");
            p.members.forEach(m => {
                const li = el("li");
                li.append(el("strong", null, splitTitle(m.title)[0]), el("p", null, m.summary || m.description || ""));
                const ls = el("div", "pc-links");
                linksOf(m).slice(0, 3).forEach(l => ls.appendChild(anchor(l)));
                li.appendChild(ls);
                ul.appendChild(li);
            });
            body.appendChild(ul);
            const lead = linksOf(p.members[0]);
            const hit = primaryOf(lead);
            if (hit) { const a = anchor({ label: "", url: hit.url }, "pc-hit"); a.setAttribute("aria-label", `Open ${p.name}`); art.appendChild(a); }
        } else {
            body.appendChild(el("p", "pc-summary", p.summary || p.description || ""));
            if (p.status) body.appendChild(el("p", "pc-status", p.status));
            const rest = links.filter(l => l !== primary).slice(0, 3);
            if (primary || rest.length) {
                const ls = el("div", "pc-links");
                [primary, ...rest].filter(Boolean).forEach(l => ls.appendChild(anchor(l)));
                body.appendChild(ls);
            }
            if (primary) {
                const hit = anchor({ label: "", url: primary.url }, "pc-hit");
                hit.setAttribute("aria-label", `Open ${name}: ${primary.label}`);
                hit.tabIndex = -1;
                art.appendChild(hit);
            }
        }
        art.appendChild(body);
        return art;
    }

    async function init() {
        const root = document.getElementById("projectSections");
        if (!root) return;
        let data;
        try {
            data = await (await fetch("/data/projects.json", { cache: "no-store" })).json();
        } catch (e) {
            root.innerHTML = '<p class="pc-empty">Could not load projects.</p>';
            console.error(e);
            return;
        }

        const visible = data.filter(p => p.category && !p.hidden);
        const groups = {};
        const entries = [];
        visible.sort((a, b) => (Boolean(b.featured) - Boolean(a.featured)) || ((a.featured_order || 99) - (b.featured_order || 99)));
        visible.forEach(p => {
            const g = p.group && GROUPS[p.group];
            if (!g) { entries.push(p); return; }
            if (!groups[p.group]) {
                groups[p.group] = { ...g, isGroup: true, members: [], category: p.category, shot: null };
                entries.push(groups[p.group]);
            }
            groups[p.group].members.push(p);
        });
        Object.values(groups).forEach(g => {
            g.members.sort((a, b) => (b.title.startsWith(g.name)) - (a.title.startsWith(g.name)));
            g.shot = g.members[0].shot;
        });

        const jump = document.getElementById("projectJump");
        root.innerHTML = "";
        SECTIONS.forEach(s => {
            const items = entries.filter(p => p.category === s.key).sort((a, b) =>
                (titleOf(b).startsWith(LEAD[s.key]) - titleOf(a).startsWith(LEAD[s.key])) ||
                ((SOURCE_RANK[(a.shot || {}).from] ?? 5) - (SOURCE_RANK[(b.shot || {}).from] ?? 5)));
            if (!items.length) return;
            const count = items.reduce((n, p) => n + (p.isGroup ? p.members.length : 1), 0);
            const sec = el("section", "pc-section");
            sec.id = s.key;
            sec.setAttribute("aria-labelledby", `${s.key}-title`);
            const head = el("div", "pc-section-head");
            const h2 = el("h2", null, s.title);
            h2.id = `${s.key}-title`;
            head.append(h2, el("p", null, s.note));
            const grid = el("div", `pc-grid${items.length === 1 ? " is-single" : ""}`);
            items.forEach(p => grid.appendChild(card(p)));
            sec.append(head, grid);
            root.appendChild(sec);
            if (jump) {
                const li = el("li");
                const a = el("a", null, s.title);
                a.href = `#${s.key}`;
                li.append(a, " ", el("span", null, String(count)));
                jump.appendChild(li);
            }
        });

        // honour old ?topic= links from before the redesign
        const topic = new URLSearchParams(location.search).get("topic");
        const map = { dashboards: "dashboards", bi: "analytics", civic: "analytics", ai: "ai", research: "research", sports: "sports", coursework: "coursework", pipelines: "dashboards" };
        const target = location.hash.slice(1) || map[topic];
        if (target && document.getElementById(target)) requestAnimationFrame(() => document.getElementById(target).scrollIntoView());
    }

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
})();
