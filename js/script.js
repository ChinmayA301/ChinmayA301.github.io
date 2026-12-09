// Typed hero thesis
if (document.querySelector("#typed") && typeof Typed !== "undefined") {
    new Typed("#typed", {
        strings: [
            "Discovering the real operating problem.",
            "Building from messy data to working systems.",
            "Evaluating what should deploy, and what should not."
        ],
        typeSpeed: 48,
        backSpeed: 24,
        backDelay: 1500,
        loop: true,
        showCursor: true
    });
}

const CONSULTATIVE_AI_ENDPOINT = "https://rag.chinmayarora.com";
const CONSULT_STATUS_STEPS = [
    "Connecting to Cloudflare...",
    "Scanning company signals...",
    "Researching operating pressure points...",
    "Finding matches in projects and lab ventures...",
    "Synthesizing a concise pitch..."
];

const LIVE_SHOWCASE_PROJECTS = [
    { title: "Aegis AI Governance & Readiness Platform", tone: "governance", mark: "AEGIS", label: "Readiness / governance", embed: true },
    { title: "SKM Football Analytics", tone: "football", mark: "SKM", label: "Football / event intelligence", embed: false },
    { title: "Decision Intelligence", tone: "decision", mark: "DI", label: "Scenarios / decision systems", embed: true },
    { title: "Severance-Style Segmentation Interface", tone: "provenance", mark: "MDR", label: "Interface / segmentation", embed: true },
    { title: "SignalGraph", tone: "transfer", mark: "SG", label: "Diligence / trust signals", embed: false, image: "/assets/projects/previews/gh-signalgraph.jpg", status: "On GitHub", cta: "Open the repository" },
    { title: "PolyRAG: Multi-Model Governance RAG", tone: "retrieval", mark: "RAG", label: "Retrieval / model comparison", embed: true }
];

// Smooth scrolling
document.querySelectorAll('a[href^="#"]:not([data-native-anchor])').forEach(a => {
    a.addEventListener("click", (e) => {
        const href = a.getAttribute("href");
        if (href && href.startsWith("#")) {
            e.preventDefault();
            document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
        }
    });
});

// Scroll progress + section reveal
const scrollProgress = document.getElementById("scrollProgress");
const updateScrollProgress = () => {
    if (!scrollProgress) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0;
    scrollProgress.style.transform = `scaleX(${progress})`;
};

const sections = document.querySelectorAll(".section");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const heroMediaShell = document.getElementById("heroGlobeToggle");
const heroSection = document.querySelector(".hero");
const updateHeroMediaReveal = () => {
    if (!heroMediaShell || !heroSection) return;
    const revealDistance = Math.min(window.innerHeight * 0.38, 320);
    const reveal = prefersReducedMotion
        ? 1
        : Math.max(0, Math.min(window.scrollY / Math.max(revealDistance, 1), 1));
    heroMediaShell.style.setProperty("--globe-reveal", reveal.toFixed(3));
    heroMediaShell.classList.toggle("is-scroll-revealed", reveal > 0.08);
};
const revealVisibleSections = () => {
    const trigger = window.innerHeight * 0.9;
    sections.forEach(section => {
        if (section.getBoundingClientRect().top < trigger) section.classList.add("active");
    });
};
if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    sections.forEach(section => section.classList.add("active"));
} else {
    document.documentElement.classList.add("motion-ready");
    const sectionObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("active");
            sectionObserver.unobserve(entry.target);
        });
    }, { threshold: 0.04, rootMargin: "0px 0px -6% 0px" });
    sections.forEach(section => sectionObserver.observe(section));
    requestAnimationFrame(revealVisibleSections);
}
window.addEventListener("scroll", () => {
    updateScrollProgress();
    updateHeroMediaReveal();
    revealVisibleSections();
}, { passive: true });
window.addEventListener("resize", () => {
    updateScrollProgress();
    updateHeroMediaReveal();
});
window.addEventListener("load", () => {
    updateScrollProgress();
    updateHeroMediaReveal();
    revealVisibleSections();
});
updateScrollProgress();
updateHeroMediaReveal();

function setupHeroTextMotion() {
    const heroCopy = document.querySelector("[data-hero-copy]");
    if (!heroCopy) return;

    if (prefersReducedMotion) {
        heroCopy.classList.add("is-hero-intro");
        return;
    }

    document.documentElement.classList.add("hero-text-motion-ready", "copy-shade-ready");
    window.requestAnimationFrame(() => heroCopy.classList.add("is-hero-intro"));

    let frame = null;
    const updateScrollTone = () => {
        const progress = Math.max(0, Math.min(window.scrollY / Math.max(window.innerHeight * 0.72, 1), 1));
        heroCopy.style.setProperty("--hero-scroll", progress.toFixed(3));
        frame = null;
    };
    const requestToneUpdate = () => {
        if (frame !== null) return;
        frame = window.requestAnimationFrame(updateScrollTone);
    };

    heroCopy.addEventListener("pointermove", event => {
        const rect = heroCopy.getBoundingClientRect();
        const pointer = Math.max(0, Math.min((event.clientX - rect.left) / Math.max(rect.width, 1), 1));
        heroCopy.style.setProperty("--hero-pointer", pointer.toFixed(3));
    }, { passive: true });
    heroCopy.addEventListener("pointerleave", () => heroCopy.style.setProperty("--hero-pointer", "0.18"));
    window.addEventListener("scroll", requestToneUpdate, { passive: true });
    window.addEventListener("resize", requestToneUpdate);
    updateScrollTone();
}

setupHeroTextMotion();

// Pointer-responsive light, kept subtle and disabled on touch/reduced motion.
if (!prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
    document.addEventListener("pointermove", event => {
        const target = event.target.closest(".interactive-surface, .project-box, .live-project-card, .technical-project-card, .capability-card, .credential-card, .highlight-card");
        if (!target) return;
        const rect = target.getBoundingClientRect();
        target.style.setProperty("--pointer-x", `${event.clientX - rect.left}px`);
        target.style.setProperty("--pointer-y", `${event.clientY - rect.top}px`);
    }, { passive: true });
}

// Back-to-top (optional)
const backToTopButton = document.createElement("button");
backToTopButton.id = "back-to-top";
backToTopButton.textContent = "↑ Top";
document.body.appendChild(backToTopButton);
const toggleTop = () => backToTopButton.style.display = window.scrollY > 200 ? "block" : "none";
window.addEventListener("scroll", toggleTop);
backToTopButton.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
toggleTop();

const consultativeAiModal = document.getElementById("consultativeAiModal");
const openConsultativeAi = document.getElementById("openConsultativeAi");
const closeConsultativeAi = document.getElementById("closeConsultativeAi");
const consultativeAiOverlay = document.getElementById("consultativeAiOverlay");
const consultativeAiForm = document.getElementById("consultativeAiForm");
const consultStatusLog = document.getElementById("consultStatusLog");
const consultationResult = document.getElementById("consultationResult");
const consultativeAiSubmit = document.getElementById("consultativeAiSubmit");
let consultStatusTimer = null;

function setConsultModalState(isOpen) {
    if (!consultativeAiModal) return;
    consultativeAiModal.classList.toggle("hidden", !isOpen);
    consultativeAiModal.classList.toggle("flex", isOpen);
    consultativeAiModal.setAttribute("aria-hidden", String(!isOpen));
    document.body.style.overflow = isOpen ? "hidden" : "";
}

function appendConsultStatus(message, tone = "neutral") {
    if (!consultStatusLog) return;
    const palette = {
        neutral: "text-slate-300 border-white/8 bg-white/[0.03]",
        success: "text-emerald-200 border-emerald-400/20 bg-emerald-400/10",
        error: "text-rose-200 border-rose-400/20 bg-rose-400/10"
    };
    const row = document.createElement("div");
    row.className = `mb-2 rounded-2xl border px-3 py-2 ${palette[tone] || palette.neutral}`;
    row.textContent = message;
    consultStatusLog.appendChild(row);
    consultStatusLog.scrollTop = consultStatusLog.scrollHeight;
}

function resetConsultationUi() {
    if (consultStatusLog) {
        consultStatusLog.innerHTML = "";
    }
    if (consultationResult) {
        consultationResult.innerHTML = `<p class="m-0 text-slate-400">Your personalized pitch and matched portfolio evidence will appear here.</p>`;
    }
}

function startConsultStatusFeed(companyName) {
    if (consultStatusTimer) {
        clearInterval(consultStatusTimer);
    }
    const queue = [
        CONSULT_STATUS_STEPS[0],
        `Researching ${companyName}...`,
        "Identifying the company's priority pain points...",
        "Scanning projects, experience, skills, coursework, research, and writing...",
        CONSULT_STATUS_STEPS[4]
    ];
    let index = 0;
    appendConsultStatus(queue[index]);
    consultStatusTimer = window.setInterval(() => {
        index += 1;
        if (index >= queue.length) {
            clearInterval(consultStatusTimer);
            consultStatusTimer = null;
            return;
        }
        appendConsultStatus(queue[index]);
    }, 900);
}

function stopConsultStatusFeed() {
    if (consultStatusTimer) {
        clearInterval(consultStatusTimer);
        consultStatusTimer = null;
    }
}

function renderConsultationResult(payload) {
    if (!consultationResult) return;
    const matches = (payload.portfolio_matches || []).slice(0, 5);
    consultationResult.innerHTML = `
        <div class="space-y-4">
            <div class="rounded-[20px] border border-sky-300/15 bg-sky-300/10 p-4">
                <p class="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-sky-100">Pitch</p>
                <p class="m-0 text-sm leading-7 text-slate-100">${escapeHtml(payload.pitch || "No pitch returned.")}</p>
            </div>
            <div>
                <p class="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-300">Priority-Matched Evidence</p>
                <div class="space-y-2">
                    ${matches.map(match => `
                        <a class="block rounded-[18px] border border-white/10 bg-white/[0.04] p-3 text-slate-200 no-underline transition hover:bg-white/[0.08]" href="${escapeHtml(match.url || "/")}" target="_blank" rel="noopener">
                            <p class="mb-1 text-[11px] uppercase tracking-[0.2em] text-slate-400">${escapeHtml(match.source || "portfolio")}</p>
                            <p class="mb-1 text-sm font-semibold text-white">${escapeHtml(match.title || "Portfolio Match")}</p>
                            <p class="mb-1 text-sm text-slate-300">${escapeHtml(match.summary || "")}</p>
                            <p class="m-0 text-xs text-sky-100/80">${escapeHtml(match.match_reason || "Selected for its relevance to the identified priorities.")}</p>
                        </a>
                    `).join("") || `<p class="m-0 text-slate-400">No supporting matches returned.</p>`}
                </div>
            </div>
        </div>
    `;
}

async function handleConsultativeAiSubmit(event) {
    event.preventDefault();
    if (!consultativeAiForm || !consultativeAiSubmit) return;
    const formData = new FormData(consultativeAiForm);
    const visitorName = (formData.get("visitor_name") || "").toString().trim();
    const companyName = (formData.get("company_name") || "").toString().trim();
    const jobTitle = (formData.get("job_title") || "").toString().trim();
    if (!visitorName || !companyName) return;

    resetConsultationUi();
    startConsultStatusFeed(companyName);
    consultativeAiSubmit.disabled = true;
    consultativeAiSubmit.textContent = "Working...";
    let timeoutId;

    try {
        const endpoint = consultativeAiForm.dataset.endpoint || CONSULTATIVE_AI_ENDPOINT;
        const controller = new AbortController();
        timeoutId = window.setTimeout(() => controller.abort(), 20000);
        const response = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: controller.signal,
            body: JSON.stringify({
                visitor_name: visitorName,
                company_name: companyName,
                job_title: jobTitle || "company decision maker"
            })
        });

        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(payload.error || `Consultation request failed (${response.status}).`);
        }

        stopConsultStatusFeed();
        appendConsultStatus("Pitch ready.", "success");
        renderConsultationResult(payload);
    } catch (error) {
        stopConsultStatusFeed();
        const message = error.name === "AbortError"
            ? "The consultation request timed out. Please try again."
            : (error.message || "The consultation request failed.");
        appendConsultStatus(message, "error");
        if (consultationResult) {
            consultationResult.innerHTML = `<p class="m-0 text-rose-200">${message}</p>`;
        }
    } finally {
        if (timeoutId) {
            window.clearTimeout(timeoutId);
        }
        consultativeAiSubmit.disabled = false;
        consultativeAiSubmit.textContent = "Generate Pitch";
    }
}

if (openConsultativeAi) {
    openConsultativeAi.addEventListener("click", () => {
        openConsultativeAi.querySelector(".consultative-greeting")?.remove();
        resetConsultationUi();
        setConsultModalState(true);
    });
}
if (closeConsultativeAi) {
    closeConsultativeAi.addEventListener("click", () => setConsultModalState(false));
}
if (consultativeAiOverlay) {
    consultativeAiOverlay.addEventListener("click", () => setConsultModalState(false));
}
if (consultativeAiForm) {
    consultativeAiForm.addEventListener("submit", handleConsultativeAiSubmit);
}
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        setConsultModalState(false);
    }
});

// Year
document.getElementById("year").textContent = new Date().getFullYear();

let projectCache = [];

const LOCAL_KEY_PREFIX = "portfolio_upload_";
const SESSION_TOKEN_KEY = "portfolio_github_token";
const GITHUB_DEFAULTS = {
    owner: "ChinmayA301",
    repo: "ChinmayA301.github.io",
    branch: "main"
};

const PORTFOLIO_SIGNAL_MODEL = {
    skills: [
        { key: "rag", label: "RAG / Retrieval", color: "#8ad1ff" },
        { key: "evaluation", label: "Evaluation", color: "#ffc46f" },
        { key: "governance", label: "Governance", color: "#9df2d0" },
        { key: "analytics", label: "Analytics Engineering", color: "#9dc2ff" },
        { key: "product", label: "Product Systems", color: "#f3a6ff" },
        { key: "trust", label: "Trust Signals", color: "#ff9c8a" }
    ],
    projects: {
        "Aegis AI Governance & Readiness Platform": {
            skills: ["governance", "evaluation", "product"],
            roles: { dataScientist: 2, aiEngineer: 3, strategy: 5, governance: 5 }
        },
        "PolyRAG: Multi-Model Governance RAG": {
            skills: ["rag", "evaluation", "governance"],
            roles: { dataScientist: 3, aiEngineer: 5, strategy: 3, governance: 5 }
        },
        "TransferSignal": {
            skills: ["product", "trust", "evaluation"],
            roles: { dataScientist: 3, aiEngineer: 4, strategy: 3, governance: 2 }
        },
        "Operations Control Tower": {
            skills: ["analytics", "evaluation", "product"],
            roles: { dataScientist: 4, aiEngineer: 2, strategy: 4, governance: 2 }
        },
        "Healthcare Readmission Risk with Fairness & Calibration": {
            skills: ["evaluation", "governance", "analytics"],
            roles: { dataScientist: 5, aiEngineer: 3, strategy: 3, governance: 5 }
        },
        "Tabular ML Benchmark: Human FE vs AutoML": {
            skills: ["evaluation", "analytics", "product"],
            roles: { dataScientist: 5, aiEngineer: 4, strategy: 3, governance: 3 }
        },
        "Longitudinal Diabetes Risk Modeling with Neighborhood Deprivation": {
            skills: ["evaluation", "analytics", "governance"],
            roles: { dataScientist: 5, aiEngineer: 3, strategy: 2, governance: 4 }
        },
        "Public-Sector AI Readiness & Efficiency Evaluation": {
            skills: ["governance", "evaluation", "product"],
            roles: { dataScientist: 4, aiEngineer: 4, strategy: 5, governance: 5 }
        },
        "Financial Document Intelligence (FinBizInfo)": {
            skills: ["rag", "analytics", "governance"],
            roles: { dataScientist: 3, aiEngineer: 4, strategy: 3, governance: 4 }
        },
        "Data Science Career Audit": {
            skills: ["analytics", "evaluation", "trust"],
            roles: { dataScientist: 4, aiEngineer: 2, strategy: 5, governance: 2 }
        },
        "SignalGraph": {
            skills: ["trust", "analytics", "evaluation"],
            roles: { dataScientist: 4, aiEngineer: 3, strategy: 4, governance: 3 }
        },
        "Wax Seal Trust Provenance": {
            skills: ["trust", "governance", "product"],
            roles: { dataScientist: 2, aiEngineer: 4, strategy: 4, governance: 5 }
        }
    },
    governanceRadar: [
        { label: "Policy & controls", value: 88 },
        { label: "Risk registers", value: 84 },
        { label: "Human review", value: 80 },
        { label: "Evidence trails", value: 86 },
        { label: "Evaluation", value: 90 },
        { label: "Monitoring", value: 76 }
    ],
    roleLabels: [
        { key: "dataScientist", label: "Data Scientist" },
        { key: "aiEngineer", label: "AI Engineer" },
        { key: "strategy", label: "Strategy" },
        { key: "governance", label: "Governance" }
    ]
};

const AI_BENCHMARK_PULSE_SEARCHES = [
    {
        key: "llm",
        label: "LLM evaluation",
        query: "llm evaluation benchmark language:Python stars:>50",
        color: "#8ad1ff"
    },
    {
        key: "rag",
        label: "RAG evaluation",
        query: "rag evaluation benchmark language:Python stars:>20",
        color: "#9df2d0"
    },
    {
        key: "agent",
        label: "Agent evaluation",
        query: "agent evaluation benchmark language:Python stars:>10",
        color: "#ffc46f"
    },
    {
        key: "ml",
        label: "ML benchmarking",
        query: "machine learning benchmark evaluation language:Python stars:>50",
        color: "#f3a6ff"
    }
];

let aiPulseChartState = null;

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&#039;"
    }[char]));
}

function loadTwitterWidgets(root) {
    if (!root?.querySelector(".twitter-tweet")) return;
    if (window.twttr?.widgets?.load) {
        window.twttr.widgets.load(root);
        return;
    }
    if (document.getElementById("twitter-widgets-js")) return;
    const script = document.createElement("script");
    script.id = "twitter-widgets-js";
    script.async = true;
    script.src = "https://platform.twitter.com/widgets.js";
    script.charset = "utf-8";
    script.onload = () => window.twttr?.widgets?.load?.(root);
    document.body.appendChild(script);
}

async function fetchJsonStrict(path) {
    const urls = resolveJsonUrls(path);
    const errors = [];
    for (const url of urls) {
        try {
            const res = await fetch(url, { cache: "no-store" });
            if (!res.ok) {
                errors.push(`Fetch failed ${res.status} ${res.statusText} for ${url}`);
                continue;
            }
            const text = await res.text();
            if (!text.trim()) {
                errors.push(`Empty response for ${url}`);
                continue;
            }
            return JSON.parse(text);
        } catch (err) {
            errors.push(`Invalid JSON from ${url}: ${err.message}`);
        }
    }
    throw new Error(errors.join(" | "));
}

function resolveJsonUrls(path) {
    if (!path) {
        throw new Error("JSON path is required");
    }
    if (/^https?:\/\//i.test(path)) {
        return [path];
    }
    const normalized = path.replace(/^\.?\//, "");
    const candidates = [];
    candidates.push(new URL(`/${normalized}`, window.location.origin).toString());
    candidates.push(new URL(normalized, window.location.href).toString());

    const firstSegment = window.location.pathname.split("/").filter(Boolean)[0];
    if (firstSegment && !normalized.startsWith(`${firstSegment}/`)) {
        candidates.push(new URL(`/${firstSegment}/${normalized}`, window.location.origin).toString());
    }

    return Array.from(new Set(candidates));
}

const PROJECT_TOPICS = [
    { key: "all", label: "All work" },
    { key: "pipelines", label: "Pipelines & MLOps" },
    { key: "bi", label: "Dashboards & BI" },
    { key: "civic", label: "Civic & spatial" },
    { key: "ai", label: "AI & agents" },
    { key: "research", label: "Models & research" },
    { key: "sports", label: "Sports & games" },
    { key: "coursework", label: "Coursework & small builds" }
];

function projectActions(project) {
    const actions = (project.links || []).filter(item => item?.url);
    const githubUrl = [project.link, ...actions.map(item => item.url)]
        .find(url => /^https:\/\/github\.com\//i.test(url || ""));
    const mock = actions.find(item => item.label === "Dashboard mock");
    const primary = githubUrl ? { label: "GitHub", url: githubUrl }
        : mock || actions[0] || (project.link ? { label: "Open project", url: project.link } : null);
    if (!primary) return [];
    const secondary = actions.find(item => item.url !== primary.url
        && /dashboard|demo|live|research|experience/i.test(item.label));
    return [primary, secondary].filter(Boolean);
}

function renderImpact(impact) {
    if (!impact?.value || !impact.label) return "";
    return `<p class="portfolio-impact"><strong>${escapeHtml(impact.value)}</strong> ${escapeHtml(impact.label)}</p>`;
}

function projectTile(project, featured = false) {
    const actions = projectActions(project);
    const primary = actions[0];
    if (!primary) return "";
    const title = escapeHtml(project.title);
    const anchor = (url, label, className = "") => `<a class="${className}" href="${escapeHtml(url)}"${/^https?:/.test(url) ? ' target="_blank" rel="noopener"' : ""}>${label}</a>`;
    const preview = project.preview;
    const media = preview ? anchor(primary.url, `<figure><img src="${escapeHtml(preview.src)}" alt="${escapeHtml(preview.alt)}" loading="lazy" width="960" height="540"><figcaption>${escapeHtml(preview.caption || "")}</figcaption></figure>`, "work-media") : "";
    return `<article class="work-tile${featured ? " work-tile-featured" : ""}${preview ? " has-preview" : ""}">
        ${media}
        <div class="work-copy">
            <p class="work-context">${escapeHtml(project.source || project.status || "Project")}</p>
            <h3>${anchor(primary.url, title)}</h3>
            <p class="work-summary">${escapeHtml(project.summary || compactProjectCopy(project.problem || project.description, 125))}</p>
            ${renderImpact(project.impact)}
            <p class="work-tools">${(project.tags || []).slice(0, 3).map(escapeHtml).join(" · ")}</p>
            <div class="work-links">${actions.map(action => anchor(action.url, escapeHtml(action.label))).join("")}</div>
        </div>
    </article>`;
}

function renderProjects(projects, options = {}) {
    const grid = document.getElementById(options.gridId || "projectsGrid");
    if (!grid) return;
    grid.innerHTML = projects.length ? projects.map(project => projectTile(project)).join("")
        : `<p class="work-empty">No matching projects. Try another topic or clear your search.</p>`;
}

function buildProjectFilters(projects) {
    const filterWrap = document.getElementById("projectsFilter");
    if (!filterWrap) return;
    const available = projects.filter(project => projectActions(project).length);
    const legacyTopics = { "data-science": "research", analytics: "bi", "applied-ai": "ai", "responsible-ai": "research" };
    const params = new URLSearchParams(window.location.search);
    let active = params.get("topic") || legacyTopics[params.get("path")] || "all";
    if (!PROJECT_TOPICS.some(topic => topic.key === active)) active = "all";
    const search = document.getElementById("projectSearch");
    if (search) search.value = params.get("q") || "";
    filterWrap.innerHTML = PROJECT_TOPICS.map(topic => `<button type="button" class="filter-pill" data-topic="${topic.key}" aria-pressed="${topic.key === active}">${topic.label}</button>`).join("");
    const render = () => {
        const query = (search?.value || "").trim().toLowerCase();
        const filtered = available.filter(project => (active === "all" || (project.topics || []).includes(active))
            && [project.title, project.summary, project.stack, project.source, ...(project.tags || [])].join(" ").toLowerCase().includes(query));
        filterWrap.querySelectorAll("button").forEach(button => {
            const selected = button.dataset.topic === active;
            button.classList.toggle("active", selected);
            button.setAttribute("aria-pressed", String(selected));
        });
        renderProjects(filtered);
        const count = document.getElementById("projectsCount");
        if (count) count.textContent = `${filtered.length} project${filtered.length === 1 ? "" : "s"}`;
        const next = new URL(window.location.href);
        next.searchParams.delete("path");
        if (active === "all") next.searchParams.delete("topic"); else next.searchParams.set("topic", active);
        if (query) next.searchParams.set("q", search.value.trim()); else next.searchParams.delete("q");
        window.history.replaceState({}, "", next);
    };
    filterWrap.addEventListener("click", event => {
        const button = event.target.closest("button[data-topic]");
        if (button) { active = button.dataset.topic; render(); }
    });
    search?.addEventListener("input", render);
    render();
}

function getPortfolioProfiles(projects) {
    const model = PORTFOLIO_SIGNAL_MODEL.projects;
    return Object.keys(model)
        .map(title => {
            const project = projects.find(item => item.title === title);
            if (!project) return null;
            return {
                ...model[title],
                title,
                description: project.description,
                status: project.status,
                link: project.link || (project.links || [])[0]?.url || "",
                tags: project.tags || []
            };
        })
        .filter(Boolean);
}

function getSkillByKey(key) {
    return PORTFOLIO_SIGNAL_MODEL.skills.find(skill => skill.key === key);
}

function renderSkillProjectGraph(profiles) {
    const skills = PORTFOLIO_SIGNAL_MODEL.skills.filter(skill =>
        profiles.some(profile => profile.skills.includes(skill.key))
    );
    const height = Math.max(360, Math.max(skills.length, profiles.length) * 54 + 70);
    const skillStep = skills.length > 1 ? (height - 90) / (skills.length - 1) : 1;
    const projectStep = profiles.length > 1 ? (height - 90) / (profiles.length - 1) : 1;
    const skillPositions = new Map(skills.map((skill, idx) => [skill.key, 45 + idx * skillStep]));
    const projectPositions = new Map(profiles.map((profile, idx) => [profile.title, 45 + idx * projectStep]));
    const edges = profiles.flatMap(profile => profile.skills.map(skillKey => {
        const skill = getSkillByKey(skillKey);
        const y1 = skillPositions.get(skillKey);
        const y2 = projectPositions.get(profile.title);
        return `<path class="skill-edge" d="M 130 ${y1} C 250 ${y1}, 355 ${y2}, 480 ${y2}" stroke="${skill?.color || "#8ad1ff"}" />`;
    }));
    const skillNodes = skills.map(skill => `
        <g class="skill-node" transform="translate(24 ${skillPositions.get(skill.key)})">
            <circle r="8" fill="${skill.color}" />
            <text x="18" y="5">${escapeHtml(skill.label)}</text>
        </g>
    `).join("");
    const projectNodes = profiles.map(profile => `
        <g class="project-node" transform="translate(496 ${projectPositions.get(profile.title)})">
            <circle r="6" />
            <text x="16" y="-2">${escapeHtml(profile.title)}</text>
            <text x="16" y="15" class="project-node-meta">${escapeHtml(profile.status || "Portfolio project")}</text>
        </g>
    `).join("");
    return `
        <article class="portfolio-panel portfolio-panel-wide">
            <div class="portfolio-panel-header">
                <div>
                    <p class="eyebrow">Skill-to-project graph</p>
                    <h3>Bipartite evidence map</h3>
                </div>
                <span>${profiles.length} projects</span>
            </div>
            <div class="skill-graph-wrap" role="img" aria-label="Bipartite graph connecting portfolio skills to selected projects">
                <svg class="skill-graph" viewBox="0 0 760 ${height}" preserveAspectRatio="xMinYMin meet">
                    <line class="graph-rail" x1="130" y1="24" x2="130" y2="${height - 24}" />
                    <line class="graph-rail" x1="480" y1="24" x2="480" y2="${height - 24}" />
                    ${edges.join("")}
                    ${skillNodes}
                    ${projectNodes}
                </svg>
            </div>
            <div class="graph-legend">
                ${skills.map(skill => `<span style="--legend-color:${skill.color}">${escapeHtml(skill.label)}</span>`).join("")}
            </div>
        </article>
    `;
}

function getRadarPoint(index, total, value, radius, center) {
    const angle = (Math.PI * 2 * index / total) - Math.PI / 2;
    const scaledRadius = radius * (value / 100);
    return {
        x: center + Math.cos(angle) * scaledRadius,
        y: center + Math.sin(angle) * scaledRadius,
        labelX: center + Math.cos(angle) * (radius + 34),
        labelY: center + Math.sin(angle) * (radius + 34)
    };
}

function renderGovernanceRadar() {
    const dimensions = PORTFOLIO_SIGNAL_MODEL.governanceRadar;
    const center = 170;
    const radius = 104;
    const total = dimensions.length;
    const rings = [25, 50, 75, 100].map(value => {
        const points = dimensions.map((_, idx) => {
            const point = getRadarPoint(idx, total, value, radius, center);
            return `${point.x},${point.y}`;
        }).join(" ");
        return `<polygon class="radar-ring" points="${points}" />`;
    }).join("");
    const axes = dimensions.map((dimension, idx) => {
        const outer = getRadarPoint(idx, total, 100, radius, center);
        return `
            <line class="radar-axis" x1="${center}" y1="${center}" x2="${outer.x}" y2="${outer.y}" />
            <text class="radar-label" x="${outer.labelX}" y="${outer.labelY}">${escapeHtml(dimension.label)}</text>
        `;
    }).join("");
    const valuePoints = dimensions.map((dimension, idx) => {
        const point = getRadarPoint(idx, total, dimension.value, radius, center);
        return `${point.x},${point.y}`;
    }).join(" ");
    const average = Math.round(dimensions.reduce((sum, item) => sum + item.value, 0) / dimensions.length);
    return `
        <article class="portfolio-panel">
            <div class="portfolio-panel-header">
                <div>
                    <p class="eyebrow">Governance maturity radar</p>
                    <h3>Controls readiness</h3>
                </div>
                <span>${average}/100</span>
            </div>
            <div class="radar-wrap" role="img" aria-label="Governance maturity radar across policy, risk, review, evidence, evaluation, and monitoring">
                <svg class="radar-chart" viewBox="0 0 340 340">
                    ${rings}
                    ${axes}
                    <polygon class="radar-area" points="${valuePoints}" />
                    ${dimensions.map((dimension, idx) => {
                        const point = getRadarPoint(idx, total, dimension.value, radius, center);
                        return `<circle class="radar-dot" cx="${point.x}" cy="${point.y}" r="4"><title>${escapeHtml(dimension.label)}: ${dimension.value}/100</title></circle>`;
                    }).join("")}
                </svg>
            </div>
            <div class="radar-dimensions">
                ${dimensions.map(item => `
                    <div>
                        <span>${escapeHtml(item.label)}</span>
                        <strong>${item.value}</strong>
                    </div>
                `).join("")}
            </div>
        </article>
    `;
}

function getRoleClass(score) {
    if (score >= 5) return "role-score-strong";
    if (score >= 4) return "role-score-good";
    if (score >= 3) return "role-score-medium";
    return "role-score-light";
}

function renderRoleFitMatrix(profiles) {
    const roleLabels = PORTFOLIO_SIGNAL_MODEL.roleLabels;
    return `
        <article class="portfolio-panel portfolio-panel-wide">
            <div class="portfolio-panel-header">
                <div>
                    <p class="eyebrow">Role fit matrix</p>
                    <h3>Projects mapped to target signals</h3>
                </div>
                <span>1-5 fit</span>
            </div>
            <div class="role-matrix-wrap">
                <table class="role-matrix">
                    <thead>
                        <tr>
                            <th scope="col">Project</th>
                            ${roleLabels.map(role => `<th scope="col">${escapeHtml(role.label)}</th>`).join("")}
                        </tr>
                    </thead>
                    <tbody>
                        ${profiles.map(profile => `
                            <tr>
                                <th scope="row">
                                    ${profile.link
                                        ? `<a href="${escapeHtml(profile.link)}" target="_blank" rel="noopener">${escapeHtml(profile.title)}</a>`
                                        : escapeHtml(profile.title)}
                                </th>
                                ${roleLabels.map(role => {
                                    const score = profile.roles[role.key] || 0;
                                    return `
                                        <td>
                                            <span class="role-score ${getRoleClass(score)}" aria-label="${escapeHtml(role.label)} fit ${score} out of 5">
                                                <span style="width:${score * 20}%"></span>
                                            </span>
                                            <strong>${score}</strong>
                                        </td>
                                    `;
                                }).join("")}
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        </article>
    `;
}

function renderPortfolioIntelligence(projects) {
    const wrap = document.getElementById("portfolioIntelligence");
    if (!wrap) return;
    const profiles = getPortfolioProfiles(projects);
    if (!profiles.length) {
        wrap.innerHTML = `<p class="text-muted small">Portfolio signal map will appear after projects load.</p>`;
        return;
    }
    wrap.innerHTML = `
        ${renderSkillProjectGraph(profiles)}
        <div class="portfolio-split">
            ${renderGovernanceRadar()}
            ${renderRoleFitMatrix(profiles)}
        </div>
    `;
    applyStagger(wrap.querySelectorAll(".portfolio-panel"));
}

function getQuarterKey(dateValue) {
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "Unknown";
    const quarter = Math.floor(date.getUTCMonth() / 3) + 1;
    return `${date.getUTCFullYear()} Q${quarter}`;
}

function getQuarterIndex(key) {
    const match = String(key).match(/^(\d{4}) Q([1-4])$/);
    if (!match) return 0;
    return Number(match[1]) * 4 + Number(match[2]);
}

function formatCompactNumber(value) {
    return new Intl.NumberFormat("en", {
        notation: "compact",
        maximumFractionDigits: value >= 1000 ? 1 : 0
    }).format(value || 0);
}

function formatDateShort(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Unknown";
    return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

async function fetchAiPulseLane(lane) {
    const url = new URL("https://api.github.com/search/repositories");
    url.searchParams.set("q", lane.query);
    url.searchParams.set("sort", "updated");
    url.searchParams.set("order", "desc");
    url.searchParams.set("per_page", "20");
    const response = await fetch(url.toString(), {
        headers: { Accept: "application/vnd.github+json" },
        cache: "no-store"
    });
    if (!response.ok) {
        throw new Error(`GitHub API returned ${response.status} for ${lane.label}`);
    }
    const payload = await response.json();
    return (payload.items || []).map(item => ({
        lane: lane.key,
        laneLabel: lane.label,
        laneColor: lane.color,
        name: item.full_name,
        description: item.description || "",
        url: item.html_url,
        stars: item.stargazers_count || 0,
        forks: item.forks_count || 0,
        openIssues: item.open_issues_count || 0,
        language: item.language || "Unknown",
        createdAt: item.created_at,
        updatedAt: item.updated_at
    }));
}

function buildAiPulseDataset(items) {
    const deduped = Array.from(
        items.reduce((map, item) => {
            const existing = map.get(item.name);
            if (!existing || item.stars > existing.stars) {
                map.set(item.name, item);
            }
            return map;
        }, new Map()).values()
    ).sort((a, b) => b.stars - a.stars);

    const quarterKeys = Array.from(new Set(deduped.map(item => getQuarterKey(item.createdAt))))
        .filter(key => key !== "Unknown")
        .sort((a, b) => getQuarterIndex(a) - getQuarterIndex(b));
    const labels = quarterKeys.slice(-12);
    const firstVisibleIndex = labels.length ? getQuarterIndex(labels[0]) : 0;
    const lanes = AI_BENCHMARK_PULSE_SEARCHES.map(lane => {
        const laneItems = deduped.filter(item => item.lane === lane.key);
        let carry = laneItems
            .filter(item => getQuarterIndex(getQuarterKey(item.createdAt)) < firstVisibleIndex)
            .reduce((sum, item) => sum + item.stars, 0);
        const points = labels.map(label => {
            const quarterStars = laneItems
                .filter(item => getQuarterKey(item.createdAt) === label)
                .reduce((sum, item) => sum + item.stars, 0);
            carry += quarterStars;
            return carry;
        });
        return { ...lane, points, totalStars: laneItems.reduce((sum, item) => sum + item.stars, 0), count: laneItems.length };
    });

    return {
        labels,
        lanes,
        repos: deduped.slice(0, 10),
        totalStars: deduped.reduce((sum, item) => sum + item.stars, 0),
        repoCount: deduped.length,
        updatedAt: new Date()
    };
}

function drawAiPulseChart(canvas, dataset) {
    if (!canvas || !dataset?.labels?.length) return;
    const parent = canvas.parentElement;
    const width = Math.max(620, parent?.clientWidth || 720);
    const height = 330;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const pad = { top: 26, right: 28, bottom: 52, left: 68 };
    const chartWidth = width - pad.left - pad.right;
    const chartHeight = height - pad.top - pad.bottom;
    const allValues = dataset.lanes.flatMap(lane => lane.points);
    const maxValue = Math.max(...allValues, 1);
    const xFor = idx => pad.left + (dataset.labels.length === 1 ? 0 : (idx / (dataset.labels.length - 1)) * chartWidth);
    const yFor = value => pad.top + chartHeight - (value / maxValue) * chartHeight;

    ctx.font = "12px Space Grotesk, sans-serif";
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.fillStyle = "rgba(208, 216, 230, 0.7)";
    for (let i = 0; i <= 4; i += 1) {
        const value = (maxValue / 4) * i;
        const y = yFor(value);
        ctx.beginPath();
        ctx.moveTo(pad.left, y);
        ctx.lineTo(width - pad.right, y);
        ctx.stroke();
        ctx.fillText(formatCompactNumber(Math.round(value)), 12, y + 4);
    }

    const labelInterval = Math.max(1, Math.ceil(dataset.labels.length / 5));
    dataset.labels.forEach((label, idx) => {
        const lastIndex = dataset.labels.length - 1;
        if (idx !== 0 && idx !== lastIndex && idx % labelInterval !== 0) return;
        if (idx !== lastIndex && lastIndex - idx < labelInterval) return;
        const x = xFor(idx);
        ctx.fillStyle = "rgba(208, 216, 230, 0.68)";
        const offset = idx === dataset.labels.length - 1 ? 48 : 22;
        ctx.fillText(label, x - offset, height - 20);
    });

    dataset.lanes.forEach(lane => {
        if (!lane.points.some(Boolean)) return;
        ctx.beginPath();
        lane.points.forEach((value, idx) => {
            const x = xFor(idx);
            const y = yFor(value);
            if (idx === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = lane.color;
        ctx.stroke();

        lane.points.forEach((value, idx) => {
            if (idx !== lane.points.length - 1 && idx % 3 !== 0) return;
            ctx.beginPath();
            ctx.arc(xFor(idx), yFor(value), 3.2, 0, Math.PI * 2);
            ctx.fillStyle = lane.color;
            ctx.fill();
        });
    });
}

function renderAiPulse(dataset) {
    const wrap = document.getElementById("aiBenchmarkPulse");
    if (!wrap) return;
    const topRepo = dataset.repos[0];
    wrap.innerHTML = `
        <article class="ai-pulse-panel">
            <div class="ai-pulse-chart-head">
                <div>
                    <p class="eyebrow">Current traction index</p>
                    <h3>Evaluation and benchmarking repo cohorts</h3>
                </div>
                <span>Updated ${escapeHtml(dataset.updatedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }))}</span>
            </div>
            <div class="ai-pulse-grid">
                <div class="ai-pulse-chart-card">
                    <div class="ai-pulse-chart-scroll">
                        <canvas id="aiPulseCanvas" aria-label="Live AI evaluation benchmark tracking graph"></canvas>
                    </div>
                    <div class="ai-pulse-legend">
                        ${dataset.lanes.map(lane => `<span style="--legend-color:${lane.color}">${escapeHtml(lane.label)}</span>`).join("")}
                    </div>
                    <p class="ai-pulse-note">Source: live GitHub repository search. Values are current stars accumulated by repository creation cohort, not historical star counts.</p>
                </div>
                <aside class="ai-pulse-side">
                    <div class="ai-pulse-stats">
                        <div><span>Tracked repos</span><strong>${dataset.repoCount}</strong></div>
                        <div><span>Total stars</span><strong>${formatCompactNumber(dataset.totalStars)}</strong></div>
                        <div><span>Top signal</span><strong>${escapeHtml(topRepo?.name || "n/a")}</strong></div>
                    </div>
                    <div class="ai-pulse-table-wrap">
                        <table class="ai-pulse-table">
                            <thead>
                                <tr>
                                    <th scope="col">Repository</th>
                                    <th scope="col">Lane</th>
                                    <th scope="col">Stars</th>
                                    <th scope="col">Updated</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${dataset.repos.map(repo => `
                                    <tr>
                                        <th scope="row"><a href="${escapeHtml(repo.url)}" target="_blank" rel="noopener">${escapeHtml(repo.name)}</a></th>
                                        <td>${escapeHtml(repo.laneLabel)}</td>
                                        <td>${formatCompactNumber(repo.stars)}</td>
                                        <td>${formatDateShort(repo.updatedAt)}</td>
                                    </tr>
                                `).join("")}
                            </tbody>
                        </table>
                    </div>
                </aside>
            </div>
        </article>
    `;
    aiPulseChartState = dataset;
    drawAiPulseChart(document.getElementById("aiPulseCanvas"), dataset);
    applyStagger(wrap.querySelectorAll(".ai-pulse-panel"));
}

function renderAiPulseError(message) {
    const wrap = document.getElementById("aiBenchmarkPulse");
    if (!wrap) return;
    wrap.innerHTML = `
        <article class="ai-pulse-panel ai-pulse-error">
            <p class="eyebrow">Live ingest unavailable</p>
            <h3>GitHub signals could not be loaded</h3>
            <p>${escapeHtml(message)} Refresh again in a moment, or check the browser/network rate limit.</p>
        </article>
    `;
}

async function loadAiBenchmarkPulse() {
    const wrap = document.getElementById("aiBenchmarkPulse");
    if (!wrap) return;
    const refresh = document.getElementById("refreshAiPulse");
    if (refresh) {
        refresh.disabled = true;
        refresh.textContent = "Loading";
    }
    wrap.innerHTML = `<p class="text-muted small mb-0">Loading live AI evaluation signals...</p>`;
    try {
        const results = await Promise.all(AI_BENCHMARK_PULSE_SEARCHES.map(fetchAiPulseLane));
        const dataset = buildAiPulseDataset(results.flat());
        renderAiPulse(dataset);
    } catch (error) {
        console.error("AI benchmark pulse load error:", error);
        renderAiPulseError(error.message || "The live data request failed.");
    } finally {
        if (refresh) {
            refresh.disabled = false;
            refresh.textContent = "Refresh";
        }
    }
}

function projectImplementationUrl(project) {
    return projectActions(project)[0]?.url || "/projects/";
}

function compactProjectCopy(value, maxLength = 170) {
    const copy = String(value || "").trim();
    if (copy.length <= maxLength) return copy;
    const clipped = copy.slice(0, maxLength - 1).replace(/\s+\S*$/, "");
    return `${clipped}…`;
}

function projectDomain(url) {
    try {
        return new URL(url).hostname.replace(/^www\./, "");
    } catch (_error) {
        return "live project";
    }
}

function setupLiveProjectPreviews(grid) {
    const frames = [...grid.querySelectorAll("iframe[data-live-preview-src]")];
    if (!frames.length) return;

    const canLoadPreviews = window.matchMedia("(min-width: 768px)").matches
        && !navigator.connection?.saveData;
    if (!canLoadPreviews) return;

    const loadFrame = frame => {
        if (frame.src) return;
        frame.addEventListener("load", () => frame.closest(".live-project-card")?.classList.add("is-preview-loaded"), { once: true });
        frame.src = frame.dataset.livePreviewSrc;
    };

    if (!("IntersectionObserver" in window)) {
        frames.forEach(loadFrame);
        return;
    }

    const previewObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            loadFrame(entry.target);
            previewObserver.unobserve(entry.target);
        });
    }, { rootMargin: "180px 0px", threshold: 0.04 });

    frames.forEach(frame => previewObserver.observe(frame));
}

function renderLiveProjects(projects) {
    const grid = document.getElementById("liveProjectsGrid");
    if (!grid) return;

    const records = LIVE_SHOWCASE_PROJECTS
        .map(config => {
            const project = projects.find(item => item.title === config.title);
            if (!project?.link || !/^https?:\/\//i.test(project.link)) return null;
            return { ...config, project };
        })
        .filter(Boolean);

    grid.innerHTML = records.map(({ project, tone, mark, label, embed, image, status, cta }, index) => {
        const reason = compactProjectCopy(project.why || project.description, 150);
        const domain = projectDomain(project.link);
        return `
            <article class="live-project-card stagger-item" data-live-tone="${escapeHtml(tone)}" data-live-preview="${embed ? "embedded" : "poster"}">
                <span class="live-project-browser" aria-hidden="true">
                    <span class="live-browser-dots"><i></i><i></i><i></i></span>
                    <span>${escapeHtml(domain)}</span>
                    <span class="live-browser-index">0${index + 1}</span>
                </span>
                <span class="live-project-canvas" aria-hidden="true">
                    <span class="live-project-poster">
                        <span class="live-project-gridlines"></span>
                        <span class="live-project-orbit live-project-orbit--one"></span>
                        <span class="live-project-orbit live-project-orbit--two"></span>
                        <span class="live-project-mark">${escapeHtml(mark)}</span>
                        <span class="live-project-label">${escapeHtml(label)}</span>
                    </span>
                    ${image ? `<img class="live-project-shot" src="${escapeHtml(image)}" alt="" loading="lazy" decoding="async">` : ""}
                    ${embed ? `<iframe class="live-project-frame" data-live-preview-src="${escapeHtml(project.link)}" loading="lazy" tabindex="-1" sandbox="allow-scripts allow-same-origin allow-forms allow-popups" referrerpolicy="no-referrer" title="${escapeHtml(project.title)} live application preview"></iframe>` : ""}
                    <span class="live-project-preview-shade"></span>
                </span>
                <span class="live-project-meta">
                    <span class="live-project-meta-copy">
                        <strong>${escapeHtml(project.title)}</strong>
                        <small>${escapeHtml(reason)}</small>
                    </span>
                    <span class="live-project-status"><i aria-hidden="true"></i> ${escapeHtml(status || "Live build")}</span>
                </span>
                <span class="live-project-hover">
                    <span>${escapeHtml(reason)}</span>
                    <strong>${escapeHtml(cta || "Open live application")}</strong>
                </span>
                <a class="live-project-hit" href="${escapeHtml(project.link)}" target="_blank" rel="noopener" aria-label="${escapeHtml(cta || "Open live application")}: ${escapeHtml(project.title)}"></a>
            </article>
        `;
    }).join("");

    applyStagger(grid.querySelectorAll(".live-project-card"));
    setupLiveProjectPreviews(grid);
}

function renderFeaturedProjects(projects) {
    const grid = document.getElementById("featuredProjectsGrid");
    if (grid) grid.innerHTML = projects.map(project => projectTile(project, true)).join("");
}

// Render Projects from JSON
async function loadProjects() {
    const grid = document.getElementById("projectsGrid");
    const featuredGrid = document.getElementById("featuredProjectsGrid");
    const liveGrid = document.getElementById("liveProjectsGrid");
    const intelligenceGrid = document.getElementById("portfolioIntelligence");
    if (!grid && !featuredGrid && !liveGrid && !intelligenceGrid) return;
    try {
        const projects = await loadJsonWithOverrides("projects", "data/projects.json");
        projectCache = Array.isArray(projects) ? [...projects].sort((a, b) => {
            if (Boolean(a.featured) !== Boolean(b.featured)) return a.featured ? -1 : 1;
            return (a.featured_order || 99) - (b.featured_order || 99);
        }) : [];
        if (grid) {
            renderProjects(projectCache);
            buildProjectFilters(projectCache);
        }
        if (liveGrid) renderLiveProjects(projectCache);
        if (intelligenceGrid) renderPortfolioIntelligence(projectCache);
        if (featuredGrid) {
            const featuredProjects = projectCache
                .filter(project => project.featured)
                .sort((a, b) => (a.featured_order || 99) - (b.featured_order || 99));
            renderFeaturedProjects(featuredProjects);
        }
    } catch (e) {
        if (grid) grid.innerHTML = `<p class="text-danger small">Could not load projects.</p>`;
        if (liveGrid) liveGrid.innerHTML = `<p class="text-danger small">Could not load live applications.</p>`;
        if (featuredGrid) featuredGrid.innerHTML = `<p class="text-danger small">Could not load selected work.</p>`;
        if (intelligenceGrid) intelligenceGrid.innerHTML = `<p class="text-danger small">Could not load portfolio intelligence.</p>`;
        console.error("Projects load error:", e);
    }
}

// Render Experience from JSON
async function loadExperience() {
    const wrap = document.getElementById("experienceTimeline");
    const workWrap = document.getElementById("workTimeline");
    const eduWrap = document.getElementById("educationTimeline");
    if (!wrap && !workWrap && !eduWrap) return;
    try {
        const items = await fetchJsonStrict("data/experience.json");
        if (!items.length) {
            if (wrap) wrap.innerHTML = `<p class="text-muted small">No experience entries available yet.</p>`;
            if (workWrap) workWrap.innerHTML = `<p class="text-muted small">No work experience available yet.</p>`;
            if (eduWrap) eduWrap.innerHTML = `<p class="text-muted small">No education entries available yet.</p>`;
            return;
        }
        if (wrap) {
            wrap.innerHTML = renderTimelineItems(items);
            animateExperience(wrap);
        }
        if (workWrap || eduWrap) {
            const { workItems, eduItems } = splitExperience(items);
            if (workWrap) { workWrap.innerHTML = renderTimelineItems(workItems); animateExperience(workWrap); }
            if (eduWrap) { eduWrap.innerHTML = renderTimelineItems(eduItems); animateExperience(eduWrap); }
        }
    } catch (e) {
        if (wrap) wrap.innerHTML = `<p class="text-danger small">Could not load experience.</p>`;
        if (workWrap) workWrap.innerHTML = `<p class="text-danger small">Could not load work experience.</p>`;
        if (eduWrap) eduWrap.innerHTML = `<p class="text-danger small">Could not load education.</p>`;
        console.error("Experience load error:", e);
    }
}

function renderTimelineItems(items) {
    const linkedInProfile = "https://www.linkedin.com/in/chinmay-arora-27682211b/";
    return items.map(item => `
      <a ${item.org === "Luthra Corporate Advisors" ? 'id="luthra"' : item.org === "Freight Forwarding Clients" ? 'id="freight-finance"' : ""} class="timeline-item card text-decoration-none" href="${linkedInProfile}" target="_blank" rel="noopener">
        <div class="card-body text-white">
          <div class="xp-side">
            <h3 class="h5 mb-1">${item.title}</h3>
            ${item.location ? `<p class="mb-0 small text-muted">${item.location}</p>` : ""}
          </div>
          <div class="xp-main">
            <p class="mb-1"><strong>${item.org}</strong> | ${item.time}</p>
            ${renderMetrics(item.metrics)}
            <ul class="mb-0 small text-muted ps-3">
              ${(item.bullets || []).map(b => `<li>${metricText(b)}</li>`).join('')}
            </ul>
          </div>
        </div>
      </a>
    `).join("");
}

// {{figure}} in experience copy -> highlighted figure that sweeps in on scroll
function metricText(text) {
    return escapeHtml(text || "").replace(/\{\{(.+?)\}\}/g, '<mark class="xp-hl">$1</mark>');
}

// headline metrics: numbers count up from zero when the role scrolls into view
function renderMetrics(metrics) {
    if (!Array.isArray(metrics) || !metrics.length) return "";
    return `<dl class="xp-metrics">${metrics.map(m => {
        const match = String(m.value).match(/^([^\d]{0,2})([\d,.]+)(.*)$/);
        const counted = match && !/\d/.test(match[3]) ? match : null;
        const value = counted
            ? `${escapeHtml(counted[1])}<span class="xp-num" data-count="${escapeHtml(counted[2])}">${escapeHtml(counted[2])}</span>${escapeHtml(counted[3])}`
            : escapeHtml(m.value);
        return `<div class="xp-metric"><dt>${value}</dt><dd>${escapeHtml(m.label)}</dd></div>`;
    }).join("")}</dl>`;
}

function animateExperience(root) {
    const items = root.querySelectorAll(".timeline-item");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const run = item => {
        item.classList.add("xp-in");
        if (reduce) return;
        item.querySelectorAll(".xp-num").forEach(el => {
            const raw = el.dataset.count;
            const target = parseFloat(raw.replace(/,/g, ""));
            const decimals = (raw.split(".")[1] || "").length;
            const comma = raw.includes(",");
            const start = performance.now();
            const tick = now => {
                const t = Math.min((now - start) / 1100, 1);
                const v = target * (1 - Math.pow(1 - t, 3));
                const txt = v.toFixed(decimals);
                el.textContent = comma ? Number(txt).toLocaleString("en-US", { minimumFractionDigits: decimals }) : txt;
                if (t < 1) requestAnimationFrame(tick); else el.textContent = raw;
            };
            requestAnimationFrame(tick);
        });
    };
    if (reduce || !("IntersectionObserver" in window)) { items.forEach(run); return; }
    const io = new IntersectionObserver(entries => entries.forEach(e => {
        if (!e.isIntersecting) return;
        run(e.target);
        io.unobserve(e.target);
    }), { threshold: 0.25 });
    items.forEach(i => io.observe(i));
}

function splitExperience(items) {
    const eduItems = [];
    const workItems = [];
    items.forEach(item => {
        const title = (item.title || "").toLowerCase();
        const isEdu = title.includes("m.s.") || title.includes("b.tech") || title.includes("b.tech.")
            || title.includes("master") || title.includes("bachelor");
        if (isEdu) {
            eduItems.push(item);
        } else {
            workItems.push(item);
        }
    });
    return { workItems, eduItems };
}

function setupCapabilityHinges() {
    const section = document.getElementById("skills");
    const cards = [...document.querySelectorAll("[data-capability-hinge]")];
    if (!section || !cards.length) return;

    let animationFrame = null;
    let furthestProgress = 0;

    cards.forEach((card, index) => {
        const direction = index % 2 === 0 ? 1 : -1;
        card.style.setProperty("--hinge-direction", String(direction));
        card.style.setProperty("--hinge-swing", "0");
        card.style.setProperty("--hinge-drop", "0");
        card.style.setProperty("--hinge-opacity", "1");
        card.dataset.hingeOrder = String(index + 1);
        card.classList.add("hinge-ready");
        card.classList.toggle("hinge-from-right", direction < 0);
    });

    if (prefersReducedMotion) {
        section.classList.add("is-hinge-static");
        cards.forEach(card => {
            card.style.setProperty("--hinge-progress", "1");
            card.style.setProperty("--hinge-swing", "0");
            card.style.setProperty("--hinge-drop", "0");
            card.style.setProperty("--hinge-opacity", "0");
            card.classList.add("is-hinge-static", "is-hinge-revealed");
        });
        return;
    }

    const renderHinges = () => {
        const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
        const sectionRect = section.getBoundingClientRect();
        const scrollableDistance = Math.max(sectionRect.height - viewportHeight, 1);
        const sceneProgress = Math.max(0, Math.min(-sectionRect.top / scrollableDistance, 1));
        furthestProgress = section.classList.contains("is-return-compact") ? 1 : Math.max(furthestProgress, sceneProgress);
        const holdBeforeRelease = 0.14;
        const holdAfterRelease = 0.08;
        const sequenceSpan = 1 - holdBeforeRelease - holdAfterRelease;
        const cardSlot = sequenceSpan / cards.length;
        const motionSpan = cardSlot * 0.8;

        section.style.setProperty("--hinge-sequence", sceneProgress.toFixed(3));
        section.classList.toggle("is-hinge-pinned", sceneProgress > 0 && sceneProgress < 1);
        section.classList.toggle("is-hinge-complete", sceneProgress >= 0.99);

        cards.forEach((card, index) => {
            const cardStart = holdBeforeRelease + (index * cardSlot);
            const rawProgress = Math.max(0, Math.min((furthestProgress - cardStart) / motionSpan, 1));
            const smoothProgress = rawProgress * rawProgress * (3 - 2 * rawProgress);
            const swingRaw = Math.min(rawProgress / 0.52, 1);
            const swingProgress = 1 + (2.7 * Math.pow(swingRaw - 1, 3)) + (1.7 * Math.pow(swingRaw - 1, 2));
            const dropRaw = Math.max(0, Math.min((rawProgress - 0.44) / 0.56, 1));
            const dropProgress = dropRaw * dropRaw;
            const fadeProgress = Math.max(0, Math.min((dropRaw - 0.48) / 0.52, 1));
            const focused = card.contains(document.activeElement);
            const progress = focused ? 1 : smoothProgress;

            card.style.setProperty("--hinge-progress", progress.toFixed(3));
            card.style.setProperty("--hinge-swing", (focused ? 1 : swingProgress).toFixed(3));
            card.style.setProperty("--hinge-drop", (focused ? 1 : dropProgress).toFixed(3));
            card.style.setProperty("--hinge-opacity", (focused ? 0 : 1 - fadeProgress).toFixed(3));
            card.classList.toggle("is-hinge-revealed", progress > 0.82);
        });

        animationFrame = null;
    };

    const requestRender = () => {
        if (animationFrame !== null) return;
        animationFrame = window.requestAnimationFrame(renderHinges);
    };

    cards.forEach(card => {
        card.addEventListener("focusin", requestRender);
        card.addEventListener("focusout", requestRender);
    });
    window.addEventListener("scroll", requestRender, { passive: true });
    window.addEventListener("resize", requestRender);
    requestRender();
}

async function loadHighlights() {
    const currentRoleEl = document.getElementById("currentRole");
    const educationEl = document.getElementById("educationHighlight");
    if (!currentRoleEl && !educationEl) return;
    try {
        const items = await fetchJsonStrict("data/experience.json");
        const { workItems, eduItems } = splitExperience(items);
        const current = workItems.find(item => (item.org || "").toLowerCase().includes("hennepin")) || workItems[0];
        const latestEdu = eduItems.find(item => (item.title || "").toLowerCase().includes("m.s.")) || eduItems[0];
        if (currentRoleEl && current) {
            currentRoleEl.classList.add("highlight-card--work");
            currentRoleEl.innerHTML = `
        <div class="highlight-card-art" aria-hidden="true">
          <i class="fa-solid fa-building-columns"></i>
          <span>HC</span>
        </div>
        <div class="highlight-card-content">
          <p class="eyebrow">Selected Experience</p>
          <h3 class="h5 mb-1">${current.title}</h3>
          <p class="mb-1"><strong>${current.org}</strong> | ${current.time}</p>
          ${current.location ? `<p class="small text-muted mb-2">${current.location}</p>` : ""}
          <ul class="mb-0 small text-muted ps-3">
            ${(current.bullets || []).slice(0, 2).map(b => `<li>${metricText(b)}</li>`).join('')}
          </ul>
        </div>
      `;
        }
        if (educationEl && latestEdu) {
            educationEl.classList.add("highlight-card--education");
            educationEl.innerHTML = `
        <div class="highlight-card-art" aria-hidden="true">
          <i class="fa-solid fa-graduation-cap"></i>
          <span>UMN</span>
        </div>
        <div class="highlight-card-content">
          <p class="eyebrow">Education</p>
          <h3 class="h5 mb-1">${latestEdu.title}</h3>
          <p class="mb-1"><strong>${latestEdu.org}</strong> | ${latestEdu.time}</p>
          ${latestEdu.location ? `<p class="small text-muted mb-2">${latestEdu.location}</p>` : ""}
          <ul class="mb-0 small text-muted ps-3">
            ${(latestEdu.bullets || []).slice(0, 2).map(b => `<li>${metricText(b)}</li>`).join('')}
          </ul>
        </div>
      `;
        }
    } catch (err) {
        console.error("Highlights load error:", err);
    }
}

// Render Project Reports (long-form case studies)
async function loadProjectReports() {
    const wrap = document.getElementById("projectReports");
    if (!wrap) return;
    try {
        const reports = await loadJsonWithOverrides("project_reports", "data/project_reports.json");
        if (!reports.length) {
            wrap.innerHTML = `<p class="text-muted small">No reports available yet.</p>`;
            return;
        }
        wrap.innerHTML = reports.map(r => `
      <article class="report-card">
        <header class="report-header">
          <div>
            <h3 class="h4 mb-1">${r.title}</h3>
            ${r.subtitle ? `<p class="report-subtitle mb-2">${r.subtitle}</p>` : ""}
          </div>
          <div class="report-meta">
            ${r.timeframe ? `<span>${r.timeframe}</span>` : ""}
            ${r.role ? `<span>${r.role}</span>` : ""}
            ${r.status ? `<span>${r.status}</span>` : ""}
          </div>
        </header>
        ${r.summary ? `<p class="report-summary">${r.summary}</p>` : ""}
        ${(r.sections || []).map(s => `
          <section class="report-section">
            <h4 class="h6">${s.title}</h4>
            ${s.text ? `<p>${s.text}</p>` : ""}
            ${(s.bullets || []).length ? `<ul>${s.bullets.map(b => `<li>${b}</li>`).join("")}</ul>` : ""}
          </section>
        `).join("")}
        <div class="report-footer">
          ${(r.stack || []).map(t => `<span class="badge bg-secondary-subtle text-secondary me-1">${t}</span>`).join("")}
          ${(r.tags || []).map(t => `<span class="badge bg-secondary-subtle text-secondary me-1">${t}</span>`).join("")}
        </div>
        ${(r.artifacts || []).length ? `
          <div class="report-links">
            ${(r.artifacts || []).map(a => a.link
                ? `<a class="btn btn-outline-light btn-sm me-2" href="${a.link}" target="_blank" rel="noopener">${a.label}</a>`
                : `<span class="btn btn-outline-light btn-sm me-2 disabled">${a.label}</span>`).join("")}
          </div>` : ""}
        ${(r.visual_path || r.pdf_path) ? `
        <div class="report-links">
          ${r.visual_path ? `<a class="btn btn-outline-light btn-sm me-2" href="${r.visual_path}" target="_blank" rel="noopener">Open Visual</a>` : ""}
          ${r.pdf_path ? `<a class="btn btn-outline-light btn-sm me-2" href="${r.pdf_path}" target="_blank" rel="noopener">Open PDF</a>` : ""}
        </div>` : ""}
      </article>
    `).join("");
        applyStagger(wrap.querySelectorAll(".report-card"));
    } catch (e) {
        wrap.innerHTML = `<p class="text-danger small">Could not load project reports.</p>`;
        console.error("Project reports load error:", e);
    }
}

// Render Coursework Projects
async function loadCourseworkProjects() {
    const grid = document.getElementById("courseworkProjects");
    if (!grid) return;
    try {
        const items = await loadJsonWithOverrides("coursework_projects", "data/coursework_projects.json");
        if (!items.length) {
            grid.innerHTML = `<p class="text-muted small">No coursework projects available yet.</p>`;
            return;
        }
        grid.classList.remove("row");
        grid.classList.add("work-grid");
        grid.innerHTML = items.map(project => projectTile({
            ...project,
            source: [project.course, project.term].filter(Boolean).join(" · "),
            summary: compactProjectCopy(project.summary, 125),
            tags: project.tools || []
        })).join("");
    } catch (e) {
        grid.innerHTML = `<p class="text-danger small">Could not load coursework projects.</p>`;
        console.error("Coursework load error:", e);
    }
}

// Render Future Ideas
async function loadFutureIdeas() {
    const grid = document.getElementById("futureIdeas");
    if (!grid) return;
    const blogHomePath = "https://brainvomit.blog/";
    try {
        const ideas = await loadJsonWithOverrides("future_ideas", "data/future_ideas.json");
        if (!ideas.length) {
            grid.innerHTML = `<p class="text-muted small">No future ideas available yet.</p>`;
            return;
        }
        grid.innerHTML = ideas.map(i => `
      <div class="col-lg-6">
        <a class="idea-card card h-100 text-decoration-none" href="${blogHomePath}" target="_blank" rel="noopener">
          <div class="card-body">
            <div class="d-flex justify-content-between flex-wrap gap-2">
              <h3 class="h5 mb-0">${i.title}</h3>
              ${i.status ? `<span class="idea-meta">${i.status}</span>` : ""}
            </div>
            ${i.one_liner ? `<p class="idea-subtitle mb-2">${i.one_liner}</p>` : ""}
            ${(i.motivation || i.proposed_approach) ? `
              <div class="mb-2">
                ${i.motivation ? `<p><strong>Motivation:</strong> ${i.motivation}</p>` : ""}
                ${i.proposed_approach ? `<p><strong>Proposed approach:</strong> ${i.proposed_approach}</p>` : ""}
              </div>` : ""}
            ${i.potential_impact ? `<p><strong>Potential impact:</strong> ${i.potential_impact}</p>` : ""}
            ${(i.planned_artifacts || []).length ? `
              <div class="mb-2">
                <h4 class="h6 mb-1">Planned artifacts</h4>
                <ul class="mb-0">${i.planned_artifacts.map(a => `<li>${a}</li>`).join("")}</ul>
              </div>` : ""}
            ${i.ip_note ? `<p class="idea-ip"><strong>IP note:</strong> ${i.ip_note}</p>` : ""}
            <div class="idea-tags">
              ${(i.tags || []).map(t => `<span class="badge bg-secondary-subtle text-secondary me-1">${t}</span>`).join("")}
            </div>
          </div>
        </a>
      </div>
    `).join("");
        applyStagger(grid.querySelectorAll(".idea-card"));
    } catch (e) {
        grid.innerHTML = `<p class="text-danger small">Could not load future ideas.</p>`;
        console.error("Future ideas load error:", e);
    }
}

// Render Resumes
async function loadResumes() {
    const grid = document.getElementById("resumesGrid");
    if (!grid) return;
    try {
        const resumes = await loadJsonWithOverrides("resumes", "data/resumes.json");
        if (!resumes.length) {
            grid.innerHTML = `<p class="text-muted small">No resumes available yet.</p>`;
            return;
        }
        grid.innerHTML = resumes.map(r => `
      <div class="col-md-6 col-lg-4">
        <div class="resume-card card h-100">
          <div class="card-body">
            <p class="eyebrow">${r.role || "Resume"}</p>
            <h3 class="h5">${r.title}</h3>
            ${r.summary ? `<p class="small text-muted">${r.summary}</p>` : ""}
            ${(r.tags || []).length ? `
              <div class="mb-3">
                ${(r.tags || []).map(t => `<span class="badge bg-secondary-subtle text-secondary me-1">${t}</span>`).join("")}
              </div>` : ""}
            ${r.file ? `
              <a class="btn btn-outline-light btn-sm" href="${r.file}" target="_blank" rel="noopener">
                Open Resume
              </a>` : ""}
          </div>
        </div>
      </div>
    `).join("");
        applyStagger(grid.querySelectorAll(".resume-card"));
    } catch (e) {
        grid.innerHTML = `<p class="text-danger small">Could not load resumes.</p>`;
        console.error("Resumes load error:", e);
    }
}

loadProjects();
loadExperience();
loadProjectReports();
loadCourseworkProjects();
loadFutureIdeas();
loadCaseStudy();
loadResumes();
loadHighlights();
loadAiBenchmarkPulse();
setupCapabilityHinges();

const refreshAiPulse = document.getElementById("refreshAiPulse");
if (refreshAiPulse) {
    refreshAiPulse.addEventListener("click", loadAiBenchmarkPulse);
}

window.addEventListener("resize", () => {
    if (!aiPulseChartState) return;
    window.clearTimeout(window.aiPulseResizeTimer);
    window.aiPulseResizeTimer = window.setTimeout(() => {
        drawAiPulseChart(document.getElementById("aiPulseCanvas"), aiPulseChartState);
    }, 150);
});

function applyStagger(elements) {
    elements.forEach((el, idx) => {
        el.classList.add("stagger-item");
        el.style.transitionDelay = `${idx * 40}ms`;
        requestAnimationFrame(() => el.classList.add("is-visible"));
    });
}

async function loadCaseStudy() {
    const wrap = document.getElementById("caseStudy");
    if (!wrap) return;
    try {
        const reports = await loadJsonWithOverrides("project_reports", "data/project_reports.json");
        const featured = Array.isArray(reports)
            ? reports.find(report => report.featured === true) || reports[0]
            : null;
        if (!featured) return;
        const bulletSource = (featured.sections || []).find(s => (s.bullets || []).length) || {};
        wrap.innerHTML = `
      <article class="case-hero">
        <p class="eyebrow">Case Study</p>
        <h3>${featured.title}</h3>
        ${featured.subtitle ? `<p>${featured.subtitle}</p>` : ""}
        ${featured.summary ? `<p>${featured.summary}</p>` : ""}
        <div class="case-meta">
          ${featured.timeframe ? `<span>${featured.timeframe}</span>` : ""}
          ${featured.role ? `<span>${featured.role}</span>` : ""}
          ${featured.status ? `<span>${featured.status}</span>` : ""}
        </div>
      </article>
      <article class="case-panel">
        <h4>Deep Dive</h4>
        ${(featured.sections || []).map(s => `
          <div class="mb-3">
            <strong>${s.title}</strong>
            ${s.text ? `<p class="mb-1">${s.text}</p>` : ""}
          </div>
        `).join("")}
        ${(bulletSource.bullets || []).length ? `
          <ul>${bulletSource.bullets.map(b => `<li>${b}</li>`).join("")}</ul>
        ` : ""}
      </article>
    `;
        applyStagger(wrap.querySelectorAll(".case-hero, .case-panel"));
    } catch (e) {
        wrap.innerHTML = `<p class="text-danger small">Could not load featured case study.</p>`;
        console.error("Case study load error:", e);
    }
}

// Upload helpers (client-side only)
const uploadForm = document.getElementById("uploadForm");
const uploadTarget = document.getElementById("uploadTarget");
const uploadFile = document.getElementById("uploadFile");
const uploadText = document.getElementById("uploadText");
const uploadStatus = document.getElementById("uploadStatus");
const downloadUpload = document.getElementById("downloadUpload");
const clearUpload = document.getElementById("clearUpload");
const githubPublishForm = document.getElementById("githubPublishForm");
const githubOwner = document.getElementById("githubOwner");
const githubRepo = document.getElementById("githubRepo");
const githubBranch = document.getElementById("githubBranch");
const githubPath = document.getElementById("githubPath");
const githubToken = document.getElementById("githubToken");
const githubCommitMsg = document.getElementById("githubCommitMsg");
const githubStatus = document.getElementById("githubStatus");

async function loadJsonWithOverrides(key, fallbackPath) {
    const stored = localStorage.getItem(`${LOCAL_KEY_PREFIX}${key}`);
    if (stored) {
        try {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed)) {
                return parsed;
            }
        } catch (err) {
            console.warn("Invalid stored JSON, falling back.", err);
        }
    }
    return fetchJsonStrict(fallbackPath);
}

function setUploadStatus(message, isError = false) {
    if (!uploadStatus) return;
    uploadStatus.textContent = message;
    uploadStatus.classList.toggle("text-danger", isError);
}

function setGithubStatus(message, isError = false) {
    if (!githubStatus) return;
    githubStatus.textContent = message;
    githubStatus.classList.toggle("text-danger", isError);
}

async function readFileAsText(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsText(file);
    });
}

function downloadJsonFile(filename, data) {
    const blob = new Blob([JSON.stringify(data, null, 4)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

async function handleUploadSubmit(e) {
    e.preventDefault();
    if (!uploadTarget) return;
    const target = uploadTarget.value;
    let raw = uploadText?.value?.trim();

    if (!raw && uploadFile?.files?.length) {
        try {
            raw = await readFileAsText(uploadFile.files[0]);
        } catch (err) {
            setUploadStatus("Could not read file.", true);
            return;
        }
    }

    if (!raw) {
        setUploadStatus("Paste JSON or upload a file first.", true);
        return;
    }

    try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
            setUploadStatus("JSON must be an array of items.", true);
            return;
        }
        localStorage.setItem(`${LOCAL_KEY_PREFIX}${target}`, JSON.stringify(parsed));
        setUploadStatus("Upload saved. Refreshing sections...");
        await refreshAllSections();
    } catch (err) {
        setUploadStatus("Invalid JSON. Please check formatting.", true);
    }
}

async function refreshAllSections() {
    await Promise.all([
        loadProjects(),
        loadProjectReports(),
        loadCourseworkProjects(),
        loadFutureIdeas()
    ]);
}

function getFallbackPath(target) {
    return {
        projects: "data/projects.json",
        project_reports: "data/project_reports.json",
        coursework_projects: "data/coursework_projects.json",
        future_ideas: "data/future_ideas.json",
        resumes: "data/resumes.json"
    }[target];
}

function getDefaultGithubPath(target) {
    const fallbackPath = getFallbackPath(target);
    return fallbackPath || "data/projects.json";
}

function getCurrentGithubConfig() {
    return {
        owner: githubOwner?.value?.trim() || GITHUB_DEFAULTS.owner,
        repo: githubRepo?.value?.trim() || GITHUB_DEFAULTS.repo,
        branch: githubBranch?.value?.trim() || GITHUB_DEFAULTS.branch,
        path: githubPath?.value?.trim() || "data/projects.json",
        message: githubCommitMsg?.value?.trim() || "Update portfolio data"
    };
}

function encodeBase64(input) {
    return btoa(unescape(encodeURIComponent(input)));
}

async function getDatasetForPublish(target) {
    const textValue = uploadText?.value?.trim();
    if (textValue) {
        const parsed = JSON.parse(textValue);
        if (!Array.isArray(parsed)) {
            throw new Error("JSON must be an array.");
        }
        return parsed;
    }
    return loadJsonWithOverrides(target, getFallbackPath(target));
}

async function publishToGithub(e) {
    e.preventDefault();
    if (!uploadTarget) return;
    const token = githubToken?.value?.trim() || sessionStorage.getItem(SESSION_TOKEN_KEY);
    if (!token) {
        setGithubStatus("GitHub token required.", true);
        return;
    }

    sessionStorage.setItem(SESSION_TOKEN_KEY, token);

    const target = uploadTarget.value;
    if (githubPath && !githubPath.value.trim()) {
        githubPath.value = getDefaultGithubPath(target);
    }

    const { owner, repo, branch, path, message } = getCurrentGithubConfig();
    if (!owner || !repo || !branch || !path) {
        setGithubStatus("Owner, repo, branch, and path are required.", true);
        return;
    }

    let data;
    try {
        data = await getDatasetForPublish(target);
    } catch (err) {
        setGithubStatus(err.message || "Invalid JSON.", true);
        return;
    }

    setGithubStatus("Publishing to GitHub...");

    const apiBase = "https://api.github.com";
    const fileUrl = `${apiBase}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodeURIComponent(path)}`;
    let sha = null;

    try {
        const getRes = await fetch(`${fileUrl}?ref=${encodeURIComponent(branch)}`, {
            headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" }
        });
        if (getRes.ok) {
            const fileData = await getRes.json();
            sha = fileData.sha;
        } else if (getRes.status !== 404) {
            const errBody = await getRes.json().catch(() => ({}));
            setGithubStatus(errBody.message || "Failed to read existing file.", true);
            return;
        }
    } catch (err) {
        setGithubStatus("Network error while reading GitHub file.", true);
        return;
    }

    try {
        const payload = {
            message,
            content: encodeBase64(JSON.stringify(data, null, 4)),
            branch
        };
        if (sha) payload.sha = sha;

        const putRes = await fetch(fileUrl, {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/vnd.github+json",
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        if (!putRes.ok) {
            const errBody = await putRes.json().catch(() => ({}));
            setGithubStatus(errBody.message || "Publish failed.", true);
            return;
        }

        setGithubStatus("Published to GitHub successfully.");
    } catch (err) {
        setGithubStatus("Network error while publishing.", true);
    }
}

async function handleDownload() {
    if (!uploadTarget) return;
    const target = uploadTarget.value;
    const stored = localStorage.getItem(`${LOCAL_KEY_PREFIX}${target}`);
    if (stored) {
        downloadJsonFile(`${target}.json`, JSON.parse(stored));
        setUploadStatus("Downloaded stored JSON.");
        return;
    }
    try {
        const fallbackPath = getFallbackPath(target);
        const data = await fetchJsonStrict(fallbackPath);
        downloadJsonFile(`${target}.json`, data);
        setUploadStatus("Downloaded default JSON.");
    } catch (err) {
        setUploadStatus("Could not download JSON.", true);
    }
}

function handleClearUpload() {
    if (!uploadTarget) return;
    const target = uploadTarget.value;
    localStorage.removeItem(`${LOCAL_KEY_PREFIX}${target}`);
    setUploadStatus("Stored upload cleared. Refreshing sections...");
    refreshAllSections();
}

if (uploadForm) {
    uploadForm.addEventListener("submit", handleUploadSubmit);
}
if (downloadUpload) {
    downloadUpload.addEventListener("click", handleDownload);
}
if (clearUpload) {
    clearUpload.addEventListener("click", handleClearUpload);
}
if (githubPublishForm) {
    githubPublishForm.addEventListener("submit", publishToGithub);
}

if (githubOwner && !githubOwner.value) githubOwner.value = GITHUB_DEFAULTS.owner;
if (githubRepo && !githubRepo.value) githubRepo.value = GITHUB_DEFAULTS.repo;
if (githubBranch && !githubBranch.value) githubBranch.value = GITHUB_DEFAULTS.branch;
if (githubPath && !githubPath.value && uploadTarget) {
    githubPath.value = getDefaultGithubPath(uploadTarget.value);
}
if (uploadTarget && githubPath) {
    uploadTarget.addEventListener("change", () => {
        if (!githubPath.value.trim()) {
            githubPath.value = getDefaultGithubPath(uploadTarget.value);
        }
    });
}

applyStagger(document.querySelectorAll(".tile-card"));

function setupHeroGlobe() {
    const trigger = document.getElementById("heroGlobeToggle");
    const modal = document.getElementById("heroGlobeModal");
    const modalOverlay = document.getElementById("heroGlobeModalOverlay");
    const modalClose = document.getElementById("heroGlobeClose");
    const locationName = document.getElementById("heroGlobeLocationName");
    const locationNote = document.getElementById("heroGlobeLocationNote");
    const locationChips = document.getElementById("heroGlobeLocationChips");
    const previewCanvas = document.getElementById("heroGlobePreviewCanvas");
    const modalCanvas = document.getElementById("heroGlobeModalCanvas");
    if (!trigger || !modal || !previewCanvas || !modalCanvas) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const locations = [
        { name: "New Delhi", lat: 28.6139, lon: 77.2090, note: "Home" },
        { name: "Chennai", lat: 13.0827, lon: 80.2707, note: "College" },
        { name: "Minneapolis", lat: 44.9778, lon: -93.2650, note: "Current home" },
        { name: "Dubai", lat: 25.2048, lon: 55.2708, note: "Second home" },
        { name: "Miami", lat: 25.7617, lon: -80.1918, note: "Internship location" },
        { name: "NYC", lat: 40.7128, lon: -74.0060, note: "Future home" }
    ];
    const landPolygons = [
        [
            [-168, 72], [-160, 70], [-152, 68], [-145, 64], [-140, 60], [-136, 56], [-132, 52], [-129, 48],
            [-127, 44], [-125, 40], [-123, 36], [-121, 33], [-117, 32], [-113, 31], [-108, 29], [-103, 27],
            [-97, 25], [-92, 22], [-88, 19], [-85, 18], [-82, 20], [-80, 24], [-80, 28], [-82, 31], [-85, 34],
            [-89, 38], [-94, 42], [-99, 47], [-104, 52], [-110, 57], [-117, 62], [-126, 66], [-138, 70], [-150, 72]
        ],
        [
            [-81, 12], [-79, 10], [-77, 8], [-75, 4], [-74, 0], [-72, -5], [-70, -10], [-68, -15], [-66, -20],
            [-64, -25], [-62, -30], [-60, -35], [-58, -40], [-55, -46], [-52, -51], [-49, -53], [-46, -50],
            [-45, -44], [-46, -38], [-48, -32], [-50, -25], [-53, -18], [-56, -10], [-60, -3], [-64, 2], [-69, 6], [-75, 9]
        ],
        [
            [-10, 72], [-4, 72], [2, 70], [8, 68], [16, 66], [22, 63], [27, 59], [31, 55], [34, 50], [34, 46],
            [30, 43], [24, 41], [18, 41], [14, 43], [10, 46], [6, 49], [1, 51], [-4, 50], [-7, 47], [-8, 43],
            [-7, 39], [-5, 36], [-1, 37], [5, 39], [10, 41], [16, 42], [22, 42], [28, 40], [34, 37], [40, 34],
            [44, 31], [42, 28], [36, 28], [29, 30], [21, 31], [14, 31], [8, 30], [2, 33], [-4, 38], [-8, 45], [-11, 53], [-14, 61]
        ],
        [
            [-18, 34], [-14, 32], [-10, 30], [-7, 26], [-5, 21], [-3, 16], [-1, 10], [1, 5], [4, 0], [7, -5],
            [10, -10], [13, -15], [16, -20], [20, -25], [24, -29], [28, -32], [32, -34], [36, -33], [40, -29],
            [43, -24], [46, -18], [48, -11], [47, -4], [45, 2], [42, 8], [38, 14], [34, 19], [29, 24], [23, 28],
            [16, 31], [8, 33], [0, 34]
        ],
        [
            [34, 34], [40, 38], [47, 41], [54, 44], [62, 47], [70, 50], [78, 53], [86, 55], [95, 56], [104, 55],
            [114, 54], [123, 51], [132, 49], [141, 46], [149, 43], [156, 39], [160, 34], [156, 30], [149, 28],
            [141, 26], [132, 24], [123, 21], [114, 18], [106, 14], [98, 11], [90, 9], [82, 11], [76, 16], [72, 22],
            [68, 28], [62, 30], [56, 30], [50, 28], [45, 28], [40, 30], [36, 32]
        ],
        [
            [112, -12], [116, -16], [121, -19], [127, -21], [133, -23], [139, -26], [145, -30], [150, -35],
            [152, -40], [147, -41], [140, -39], [133, -35], [127, -31], [121, -27], [116, -22], [112, -17]
        ]
    ];
    const boundaryLines = [
        [[-125, 49], [-96, 49], [-95, 26]],
        [[-79, 8], [-71, -4], [-66, -16], [-60, -32]],
        [[-8, 54], [2, 51], [14, 47], [24, 41]],
        [[-17, 15], [0, 17], [16, 12], [32, 4]],
        [[34, 32], [48, 40], [62, 46], [78, 52]],
        [[72, 23], [84, 20], [96, 20], [108, 18], [120, 17]],
        [[113, -22], [128, -25], [141, -31]]
    ];
    function updateLocationDetails(location) {
        if (!locationName || !locationNote || !location) return;
        locationName.textContent = location.name;
        locationNote.textContent = location.note;
        if (locationChips) {
            Array.from(locationChips.children).forEach((chip) => {
                chip.classList.toggle("is-active", chip.textContent === location.name);
                chip.setAttribute("aria-pressed", chip.textContent === location.name ? "true" : "false");
            });
        }
    }

    function createGlobe(canvas, options = {}) {
        const ctx = canvas.getContext("2d");
        const state = {
            rotationY: options.rotationY ?? -0.7,
            rotationX: options.rotationX ?? -0.15,
            velocityY: 0,
            velocityX: 0,
            dragging: false,
            pointerId: null,
            autorotate: options.autorotate ?? true,
            interactive: options.interactive ?? false,
            radiusFactor: options.radiusFactor ?? 0.38,
            showLabels: options.showLabels ?? false,
            glow: options.glow ?? 1,
            labelScale: options.labelScale ?? 1,
            hoveredLocation: null,
            selectedLocation: options.selectedLocation ?? null,
            pointerMoved: false,
            lastVisibleLocations: [],
            width: 0,
            height: 0,
            dpr: Math.min(window.devicePixelRatio || 1, 2)
        };

        function resize() {
            const rect = canvas.getBoundingClientRect();
            state.width = Math.max(rect.width, 10);
            state.height = Math.max(rect.height, 10);
            state.dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(state.width * state.dpr);
            canvas.height = Math.round(state.height * state.dpr);
            ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
        }

        function project(lat, lon, radius) {
            const phi = lat * Math.PI / 180;
            const theta = lon * Math.PI / 180 + state.rotationY;
            let x = Math.cos(phi) * Math.sin(theta);
            let y = Math.sin(phi);
            let z = Math.cos(phi) * Math.cos(theta);

            const cosX = Math.cos(state.rotationX);
            const sinX = Math.sin(state.rotationX);
            const y2 = y * cosX - z * sinX;
            const z2 = y * sinX + z * cosX;

            return {
                x: state.width / 2 + x * radius,
                y: state.height / 2 - y2 * radius,
                depth: z2
            };
        }

        function drawGrid(radius) {
            ctx.lineWidth = 1;
            ctx.strokeStyle = "rgba(138, 209, 255, 0.14)";
            const latitudes = [-60, -30, 0, 30, 60];
            const longitudes = [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150];

            latitudes.forEach((lat) => {
                ctx.beginPath();
                let started = false;
                for (let lon = -180; lon <= 180; lon += 6) {
                    const point = project(lat, lon, radius);
                    if (point.depth <= 0) {
                        started = false;
                        continue;
                    }
                    if (!started) {
                        ctx.moveTo(point.x, point.y);
                        started = true;
                    } else {
                        ctx.lineTo(point.x, point.y);
                    }
                }
                ctx.stroke();
            });

            longitudes.forEach((lon) => {
                ctx.beginPath();
                let started = false;
                for (let lat = -90; lat <= 90; lat += 4) {
                    const point = project(lat, lon, radius);
                    if (point.depth <= 0) {
                        started = false;
                        continue;
                    }
                    if (!started) {
                        ctx.moveTo(point.x, point.y);
                        started = true;
                    } else {
                        ctx.lineTo(point.x, point.y);
                    }
                }
                ctx.stroke();
            });
        }

        function drawProjectedLandPolygon(polygon, radius) {
            ctx.beginPath();
            let started = false;
            let visiblePoints = 0;
            for (let i = 0; i < polygon.length; i += 1) {
                const current = polygon[i % polygon.length];
                const next = polygon[(i + 1) % polygon.length];
                const steps = Math.max(
                    2,
                    Math.ceil(Math.max(Math.abs(next[0] - current[0]), Math.abs(next[1] - current[1])) / 3)
                );
                for (let step = 0; step < steps; step += 1) {
                    const t = step / steps;
                    const lon = current[0] + (next[0] - current[0]) * t;
                    const lat = current[1] + (next[1] - current[1]) * t;
                    const point = project(lat, lon, radius);
                    if (point.depth <= 0.015) {
                        if (visiblePoints > 2) {
                            ctx.closePath();
                        }
                        started = false;
                        continue;
                    }
                    if (!started) {
                        ctx.moveTo(point.x, point.y);
                        started = true;
                    } else {
                        ctx.lineTo(point.x, point.y);
                    }
                    visiblePoints += 1;
                }
            }
            if (visiblePoints < 3) return;
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }

        function drawLand(radius) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(state.width / 2, state.height / 2, radius * 0.995, 0, Math.PI * 2);
            ctx.clip();

            ctx.fillStyle = "rgba(91, 169, 122, 0.58)";
            ctx.strokeStyle = "rgba(226, 247, 229, 0.28)";
            ctx.lineWidth = 1.2;
            landPolygons.forEach((polygon) => drawProjectedLandPolygon(polygon, radius));

            ctx.fillStyle = "rgba(185, 221, 153, 0.34)";
            [
                [[-6, 55], [-2, 58], [1, 55], [-2, 51]],
                [[72, 8], [79, 10], [82, 6], [78, 1], [73, 4]],
                [[45, -13], [50, -16], [49, -24], [44, -25], [43, -18]],
                [[96, 5], [103, 2], [106, -4], [101, -8], [96, -3]],
                [[138, 36], [143, 40], [146, 35], [142, 31], [138, 33]],
                [[170, -34], [178, -39], [173, -45], [166, -42], [165, -37]]
            ].forEach((polygon) => drawProjectedLandPolygon(polygon, radius));

            boundaryLines.forEach((line) => {
                ctx.beginPath();
                let started = false;
                line.forEach(([lon, lat]) => {
                    const point = project(lat, lon, radius);
                    if (point.depth <= 0.02) {
                        started = false;
                        return;
                    }
                    if (!started) {
                        ctx.moveTo(point.x, point.y);
                        started = true;
                    } else {
                        ctx.lineTo(point.x, point.y);
                    }
                });
                ctx.strokeStyle = "rgba(221, 241, 230, 0.26)";
                ctx.lineWidth = 1;
                ctx.stroke();
            });
            ctx.restore();
        }

        function drawPins(radius) {
            const visible = locations
                .map((location) => ({ location, point: project(location.lat, location.lon, radius) }))
                .sort((a, b) => a.point.depth - b.point.depth);
            state.lastVisibleLocations = visible.map(({ location, point }) => ({
                location,
                x: point.x,
                y: point.y,
                depth: point.depth,
                radius: point.depth > 0 ? 9 : 5
            }));

            visible.forEach(({ location, point }) => {
                const alpha = point.depth > 0 ? 0.95 : 0.18;
                const isActive = state.selectedLocation?.name === location.name || state.hoveredLocation?.name === location.name;
                const dotRadius = point.depth > 0 ? 4.6 * state.glow : 3.2;
                ctx.beginPath();
                ctx.fillStyle = isActive
                    ? `rgba(255, 214, 138, ${Math.min(alpha + 0.08, 1)})`
                    : `rgba(255, 185, 92, ${alpha})`;
                ctx.arc(point.x, point.y, isActive ? dotRadius + 1.5 : dotRadius, 0, Math.PI * 2);
                ctx.fill();

                ctx.beginPath();
                ctx.strokeStyle = isActive
                    ? `rgba(255, 214, 138, ${point.depth > 0 ? 0.72 : 0.18})`
                    : `rgba(138, 209, 255, ${point.depth > 0 ? 0.42 : 0.1})`;
                ctx.lineWidth = isActive ? 2 : 1.4;
                ctx.arc(point.x, point.y, dotRadius + (isActive ? 8 : 5.5), 0, Math.PI * 2);
                ctx.stroke();

                if (state.showLabels && point.depth > 0 && isActive) {
                    const labelX = point.x + 12;
                    const labelY = point.y - 12;
                    const fontSize = 12 * state.labelScale;
                    ctx.font = `600 ${fontSize}px "Space Grotesk", sans-serif`;
                    const textWidth = ctx.measureText(location.name).width;
                    const labelWidth = textWidth + 18;
                    const labelHeight = 24 * state.labelScale;

                    ctx.fillStyle = "rgba(11, 12, 16, 0.82)";
                    ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.roundRect(labelX, labelY - labelHeight + 2, labelWidth, labelHeight, 10);
                    ctx.fill();
                    ctx.stroke();
                    ctx.fillStyle = "rgba(247, 249, 252, 0.96)";
                    ctx.fillText(location.name, labelX + 9, labelY - 8);
                }
            });
        }

        function draw() {
            ctx.clearRect(0, 0, state.width, state.height);
            const radius = Math.min(state.width, state.height) * state.radiusFactor;
            const centerX = state.width / 2;
            const centerY = state.height / 2;

            ctx.fillStyle = "rgba(3, 6, 12, 0.92)";
            ctx.fillRect(0, 0, state.width, state.height);

            const stars = 34;
            for (let i = 0; i < stars; i += 1) {
                const starX = ((i * 97) % state.width);
                const starY = ((i * 53) % state.height);
                const starSize = (i % 3) + 0.7;
                ctx.fillStyle = `rgba(226, 236, 255, ${0.1 + (i % 5) * 0.05})`;
                ctx.beginPath();
                ctx.arc(starX, starY, starSize, 0, Math.PI * 2);
                ctx.fill();
            }

            const gradient = ctx.createRadialGradient(
                centerX - radius * 0.35,
                centerY - radius * 0.4,
                radius * 0.15,
                centerX,
                centerY,
                radius * 1.15
            );
            gradient.addColorStop(0, "rgba(84, 166, 255, 0.32)");
            gradient.addColorStop(0.55, "rgba(19, 56, 102, 0.58)");
            gradient.addColorStop(1, "rgba(5, 12, 24, 0.88)");

            ctx.beginPath();
            ctx.fillStyle = gradient;
            ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            ctx.fill();

            ctx.beginPath();
            ctx.strokeStyle = "rgba(255,255,255,0.12)";
            ctx.lineWidth = 1.2;
            ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            ctx.stroke();

            drawLand(radius);
            drawGrid(radius);
            drawPins(radius);

            ctx.beginPath();
            ctx.strokeStyle = "rgba(138, 209, 255, 0.22)";
            ctx.lineWidth = 10;
            ctx.arc(centerX, centerY, radius * 1.01, -0.85, 0.85);
            ctx.stroke();
        }

        function getNearestLocation(clientX, clientY) {
            const rect = canvas.getBoundingClientRect();
            const x = clientX - rect.left;
            const y = clientY - rect.top;
            let nearest = null;
            let nearestDistance = Infinity;
            state.lastVisibleLocations.forEach((item) => {
                if (item.depth <= 0.05) return;
                const distance = Math.hypot(item.x - x, item.y - y);
                if (distance < item.radius + 8 && distance < nearestDistance) {
                    nearest = item.location;
                    nearestDistance = distance;
                }
            });
            return nearest;
        }

        function setActiveLocation(location, { locked = false } = {}) {
            if (locked) {
                state.selectedLocation = location;
            } else {
                state.hoveredLocation = location;
            }
            if (options.onLocationChange) {
                options.onLocationChange(location || state.selectedLocation || locations[2]);
            }
            canvas.style.cursor = location ? "pointer" : (state.interactive ? "grab" : "default");
        }

        function animate() {
            if (state.autorotate && !state.dragging && !prefersReducedMotion) {
                state.rotationY += 0.0035;
            }
            state.rotationY += state.velocityY;
            state.rotationX += state.velocityX;
            state.rotationX = Math.max(-0.9, Math.min(0.9, state.rotationX));
            state.velocityY *= 0.92;
            state.velocityX *= 0.92;
            draw();
            requestAnimationFrame(animate);
        }

        function onPointerDown(event) {
            if (!state.interactive) return;
            state.dragging = true;
            state.pointerId = event.pointerId;
            state.pointerMoved = false;
            canvas.setPointerCapture(event.pointerId);
            state.startX = event.clientX;
            state.startY = event.clientY;
        }

        function onPointerMove(event) {
            if (!state.interactive) return;

            if (!state.dragging) {
                const hovered = getNearestLocation(event.clientX, event.clientY);
                setActiveLocation(hovered, { locked: false });
                return;
            }

            if (state.pointerId !== event.pointerId) return;
            const deltaX = event.clientX - state.startX;
            const deltaY = event.clientY - state.startY;
            state.pointerMoved = state.pointerMoved || Math.abs(deltaX) > 3 || Math.abs(deltaY) > 3;
            state.rotationY += deltaX * 0.008;
            state.rotationX += deltaY * 0.006;
            state.startX = event.clientX;
            state.startY = event.clientY;
            state.velocityY = deltaX * 0.0007;
            state.velocityX = deltaY * 0.0005;
        }

        function onPointerUp(event) {
            if (!state.interactive || state.pointerId !== event.pointerId) return;
            if (!state.pointerMoved) {
                const clicked = getNearestLocation(event.clientX, event.clientY);
                if (clicked) {
                    setActiveLocation(clicked, { locked: true });
                }
            }
            state.dragging = false;
            canvas.releasePointerCapture(event.pointerId);
            state.pointerId = null;
        }

        if (state.interactive) {
            canvas.style.touchAction = "none";
            canvas.addEventListener("pointerdown", onPointerDown);
            canvas.addEventListener("pointermove", onPointerMove);
            canvas.addEventListener("pointerup", onPointerUp);
            canvas.addEventListener("pointercancel", onPointerUp);
            canvas.addEventListener("pointerleave", () => {
                state.hoveredLocation = null;
                canvas.style.cursor = "grab";
                if (options.onLocationChange) {
                    options.onLocationChange(state.selectedLocation || locations[2]);
                }
            });
        }

        resize();
        draw();
        requestAnimationFrame(animate);
        window.addEventListener("resize", resize);

        return {
            resize,
            draw,
            state
        };
    }

    const previewGlobe = createGlobe(previewCanvas, {
        autorotate: true,
        interactive: false,
        radiusFactor: 0.42,
        glow: 1.15,
        showLabels: false
    });
    const modalGlobe = createGlobe(modalCanvas, {
        autorotate: true,
        interactive: true,
        radiusFactor: 0.43,
        glow: 1.2,
        showLabels: true,
        labelScale: 1.04,
        rotationY: -0.25,
        rotationX: -0.2,
        selectedLocation: locations[2],
        onLocationChange: updateLocationDetails
    });
    updateLocationDetails(locations[2]);

    let closeTimeout = null;
    function openModal() {
        if (closeTimeout) {
            window.clearTimeout(closeTimeout);
        }
        trigger.classList.add("is-flipped");
        window.setTimeout(() => {
            modal.hidden = false;
            modal.setAttribute("aria-hidden", "false");
            document.body.style.overflow = "hidden";
            window.requestAnimationFrame(() => {
                previewGlobe.resize();
                previewGlobe.draw();
                modalGlobe.resize();
                modalGlobe.draw();
                window.requestAnimationFrame(() => {
                    modalGlobe.resize();
                    modalGlobe.draw();
                });
            });
        }, 360);
    }

    function closeModal() {
        modal.setAttribute("aria-hidden", "true");
        modal.hidden = true;
        document.body.style.overflow = "";
        closeTimeout = window.setTimeout(() => {
            trigger.classList.remove("is-flipped");
        }, 120);
    }

    trigger.addEventListener("click", openModal);
    modalOverlay?.addEventListener("click", closeModal);
    modalClose?.addEventListener("click", closeModal);
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !modal.hidden) {
            closeModal();
        }
    });
}

function setupMetricsStory() {
    const section = document.getElementById("evidence-pulse");
    const sticky = section?.querySelector(".metrics-story-sticky");
    const canvas = document.getElementById("metricsChartCanvas");
    const metricItems = Array.from(section?.querySelectorAll("[data-metric-item]") || []);
    if (!section || !sticky || !canvas || !metricItems.length) return;

    document.body.classList.add("scroll-stories-ready");
    const context = canvas.getContext("2d");
    const clamp01 = value => Math.max(0, Math.min(1, value));
    const easeOut = value => 1 - Math.pow(1 - clamp01(value), 3);
    let progress = prefersReducedMotion ? 1 : 0;
    let frameRequested = false;

    function drawChart() {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const width = Math.max(1, Math.round(rect.width));
        const height = Math.max(1, Math.round(rect.height));
        const pixelWidth = Math.round(width * dpr);
        const pixelHeight = Math.round(height * dpr);
        if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
            canvas.width = pixelWidth;
            canvas.height = pixelHeight;
        }

        context.setTransform(dpr, 0, 0, dpr, 0, 0);
        context.clearRect(0, 0, width, height);

        const pad = { top: 18, right: 22, bottom: 18, left: 12 };
        const chartWidth = width - pad.left - pad.right;
        const chartHeight = height - pad.top - pad.bottom;

        context.lineWidth = 1;
        context.strokeStyle = "rgba(231,232,234,0.075)";
        for (let row = 0; row <= 4; row += 1) {
            const y = pad.top + (chartHeight * row / 4);
            context.beginPath();
            context.moveTo(pad.left, y);
            context.lineTo(width - pad.right, y);
            context.stroke();
        }
        for (let column = 0; column <= 6; column += 1) {
            const x = pad.left + (chartWidth * column / 6);
            context.beginPath();
            context.moveTo(x, pad.top);
            context.lineTo(x, height - pad.bottom);
            context.stroke();
        }

        const series = [
            { values: [0.08, 0.14, 0.29, 0.36, 0.57, 0.72, 0.94], color: "#d1a67d", width: 2.4 },
            { values: [0.12, 0.2, 0.24, 0.43, 0.49, 0.68, 0.81], color: "#c0c4c9", width: 1.6 },
            { values: [0.05, 0.1, 0.18, 0.26, 0.39, 0.51, 0.66], color: "#717981", width: 1.35 }
        ];
        const chartProgress = easeOut(clamp01((progress - 0.08) / 0.82));

        series.forEach((line, lineIndex) => {
            const maxSegment = (line.values.length - 1) * clamp01((chartProgress - lineIndex * 0.06) / (1 - lineIndex * 0.06));
            context.beginPath();
            line.values.forEach((value, index) => {
                if (index > Math.ceil(maxSegment)) return;
                let plottedValue = value;
                if (index === Math.ceil(maxSegment) && index > maxSegment && index > 0) {
                    const fraction = maxSegment - Math.floor(maxSegment);
                    plottedValue = line.values[index - 1] + (value - line.values[index - 1]) * fraction;
                }
                const plottedIndex = Math.min(index, maxSegment);
                const x = pad.left + chartWidth * (plottedIndex / (line.values.length - 1));
                const y = pad.top + chartHeight * (1 - plottedValue);
                if (index === 0) context.moveTo(x, y);
                else context.lineTo(x, y);
            });
            context.strokeStyle = line.color;
            context.lineWidth = line.width;
            context.lineCap = "round";
            context.lineJoin = "round";
            context.stroke();

            if (maxSegment > 0.02) {
                const baseIndex = Math.min(Math.floor(maxSegment), line.values.length - 2);
                const fraction = maxSegment - baseIndex;
                const value = line.values[baseIndex] + (line.values[baseIndex + 1] - line.values[baseIndex]) * fraction;
                const x = pad.left + chartWidth * (Math.min(maxSegment, line.values.length - 1) / (line.values.length - 1));
                const y = pad.top + chartHeight * (1 - value);
                context.beginPath();
                context.arc(x, y, lineIndex === 0 ? 4 : 3, 0, Math.PI * 2);
                context.fillStyle = line.color;
                context.fill();
            }
        });
    }

    function render() {
        const rect = section.getBoundingClientRect();
        const distance = Math.max(section.offsetHeight - window.innerHeight, 1);
        progress = prefersReducedMotion || section.classList.contains("is-return-compact")
            ? 1 : Math.max(progress, clamp01(-rect.top / distance));
        if (!prefersReducedMotion) {
            sticky.classList.toggle("is-scroll-pinned", rect.top <= 0 && rect.bottom >= window.innerHeight);
            sticky.classList.toggle("is-scroll-complete", rect.bottom < window.innerHeight);
        }
        sticky.style.setProperty("--metrics-progress", progress.toFixed(4));

        metricItems.forEach((item, index) => {
            const localProgress = easeOut((progress - (0.09 + index * 0.13)) / 0.2);
            const valueNode = item.querySelector("[data-metric-value]");
            const labelNode = item.querySelector("[data-metric-label]");
            const target = Number(valueNode?.dataset.metricValue || 0);
            const suffix = valueNode?.dataset.metricSuffix || "";
            const visibleValue = Math.round(target * localProgress);
            if (valueNode) {
                valueNode.textContent = `${new Intl.NumberFormat("en-US").format(visibleValue)}${suffix}`;
            }
            if (labelNode) {
                const fullLabel = labelNode.dataset.metricLabel || "";
                const typedProgress = easeOut((localProgress - 0.28) / 0.72);
                const visibleCharacters = Math.round(fullLabel.length * typedProgress);
                labelNode.textContent = visibleCharacters ? fullLabel.slice(0, visibleCharacters) : "\u00a0";
            }
            item.style.setProperty("--metric-progress", localProgress.toFixed(4));
        });
        drawChart();
        frameRequested = false;
    }

    function requestRender() {
        if (frameRequested) return;
        frameRequested = true;
        window.requestAnimationFrame(render);
    }

    window.addEventListener("scroll", requestRender, { passive: true });
    window.addEventListener("resize", requestRender);
    requestRender();
}

function loadDeferredScript(src, globalName) {
    if (globalName && typeof window[globalName] !== "undefined") return Promise.resolve();

    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
        return new Promise((resolve, reject) => {
            existing.addEventListener("load", resolve, { once: true });
            existing.addEventListener("error", reject, { once: true });
        });
    }

    return new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = src;
        script.async = true;
        script.addEventListener("load", resolve, { once: true });
        script.addEventListener("error", () => reject(new Error(`Failed to load ${src}`)), { once: true });
        document.head.appendChild(script);
    });
}

function setupWorldStory() {
    const section = document.getElementById("world-story");
    if (!section) return;

    let hasStarted = false;
    const initialize = async () => {
        if (hasStarted) return;
        hasStarted = true;
        section.classList.add("is-loading");

        try {
            await Promise.all([
                loadDeferredScript("/assets/vendor/d3.v7.min.js", "d3"),
                loadDeferredScript("/assets/vendor/topojson-client.min.js", "topojson")
            ]);
            await initializeWorldStory(section);
        } catch (error) {
            console.warn("World story could not initialize.", error);
        } finally {
            section.classList.remove("is-loading");
        }
    };

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
        initialize();
        return;
    }

    const loadObserver = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        loadObserver.disconnect();
        initialize();
    }, { rootMargin: "1200px 0px" });
    loadObserver.observe(section);
}

async function initializeWorldStory(section) {
    const sticky = section?.querySelector(".world-story-sticky");
    const canvas = document.getElementById("storyGlobeCanvas");
    const beats = Array.from(section?.querySelectorAll("[data-world-beat]") || []);
    const cityButtons = Array.from(section?.querySelectorAll("[data-world-city]") || []);
    const cityStatus = section?.querySelector(".world-city-status");
    if (!section || !sticky || !canvas || !beats.length || typeof d3 === "undefined" || typeof topojson === "undefined") return;

    document.body.classList.add("scroll-stories-ready");
    const context = canvas.getContext("2d");
    const clamp01 = value => Math.max(0, Math.min(1, value));
    const smoothstep = value => {
        const t = clamp01(value);
        return t * t * (3 - 2 * t);
    };
    let progress = prefersReducedMotion ? 0.72 : 0;
    let worldData = null;
    let land = null;
    let borders = null;
    let landDots = null;
    let isVisible = false;
    let compactView = false;
    let lastFrame = 0;
    let animationFrame = 0;
    let activeCityIndex = 0;
    const cities = [
        { key: "new-delhi", name: "New Delhi", note: "Home", coordinates: [77.2090, 28.6139], stop: 0.06 },
        { key: "chennai", name: "Chennai", note: "College", coordinates: [80.2707, 13.0827], stop: 0.22 },
        { key: "minneapolis", name: "Minneapolis", note: "Current home", coordinates: [-93.2650, 44.9778], stop: 0.38 },
        { key: "dubai", name: "Dubai", note: "Second home", coordinates: [55.2708, 25.2048], stop: 0.54 },
        { key: "miami", name: "Miami", note: "Internship location", coordinates: [-80.1918, 25.7617], stop: 0.70 },
        { key: "nyc", name: "NYC", note: "Future home", coordinates: [-74.0060, 40.7128], stop: 0.86 }
    ];

    try {
        worldData = await fetch("/assets/data/countries-110m.json").then(response => {
            if (!response.ok) throw new Error(`World geometry failed to load (${response.status})`);
            return response.json();
        });
        land = topojson.feature(worldData, worldData.objects.land || worldData.objects.countries);
        borders = topojson.mesh(worldData, worldData.objects.countries, (a, b) => a !== b);

        const points = [];
        for (let latitude = -84; latitude <= 84; latitude += 3.2) {
            for (let longitude = -178; longitude <= 178; longitude += 3.2) {
                const jittered = [longitude + Math.sin(latitude * 1.9) * 0.65, latitude + Math.cos(longitude * 1.7) * 0.45];
                if (d3.geoContains(land, jittered)) points.push(jittered);
            }
        }
        landDots = { type: "MultiPoint", coordinates: points };
    } catch (error) {
        console.warn(error);
    }

    const projection = d3.geoOrthographic().clipAngle(90).precision(0.3);
    const path = d3.geoPath(projection, context);
    const graticule = d3.geoGraticule10();
    const sphere = { type: "Sphere" };

    function beatProgress(value, enterStart, enterEnd, exitStart, exitEnd) {
        const enter = smoothstep((value - enterStart) / (enterEnd - enterStart));
        const exit = smoothstep((value - exitStart) / (exitEnd - exitStart));
        return { opacity: clamp01(enter * (1 - exit)), enter, exit };
    }

    function cityRotation(value) {
        let start = cities[0];
        let end = cities[cities.length - 1];
        for (let index = 0; index < cities.length - 1; index += 1) {
            if (value <= cities[index + 1].stop) {
                start = cities[index];
                end = cities[index + 1];
                break;
            }
        }
        const local = smoothstep((value - start.stop) / Math.max(end.stop - start.stop, 0.001));
        const startLon = -start.coordinates[0];
        const endLon = -end.coordinates[0];
        const lonDistance = ((endLon - startLon + 540) % 360) - 180;
        return [
            startLon + lonDistance * local,
            -start.coordinates[1] + (-end.coordinates[1] + start.coordinates[1]) * local,
            0
        ];
    }

    function setActiveCity(index) {
        if (index === activeCityIndex && cityStatus?.dataset.cityReady === "true") return;
        activeCityIndex = index;
        const city = cities[index];
        cityButtons.forEach(button => {
            const isActive = button.dataset.worldCity === city.key;
            button.classList.toggle("is-active", isActive);
            button.setAttribute("aria-current", isActive ? "location" : "false");
        });
        if (cityStatus) {
            cityStatus.dataset.cityReady = "true";
            cityStatus.innerHTML = `<strong>${city.name}</strong><span>${city.note}</span>`;
        }
    }

    function updateProgress() {
        const rect = section.getBoundingClientRect();
        const distance = Math.max(section.offsetHeight - window.innerHeight, 1);
        const isCompact = section.classList.contains("is-return-compact");
        if (isCompact && !compactView) {
            progress = 0.94;
            compactView = true;
        }
        if (!isCompact && !prefersReducedMotion) {
            progress = Math.max(progress, Math.min(0.94, clamp01(-rect.top / distance)));
        }
        if (!prefersReducedMotion) {
            sticky.classList.toggle("is-scroll-pinned", rect.top <= 0 && rect.bottom >= window.innerHeight);
            sticky.classList.toggle("is-scroll-complete", rect.bottom < window.innerHeight);
        }
        sticky.style.setProperty("--world-progress", progress.toFixed(4));
        const nearestCityIndex = cities.reduce((bestIndex, city, index) => (
            Math.abs(progress - city.stop) < Math.abs(progress - cities[bestIndex].stop) ? index : bestIndex
        ), 0);
        setActiveCity(nearestCityIndex);

        const timing = [
            beatProgress(progress, 0.015, 0.12, 0.30, 0.43),
            beatProgress(progress, 0.31, 0.42, 0.60, 0.71),
            beatProgress(progress, 0.62, 0.74, 0.94, 1)
        ];
        beats.forEach((beat, index) => {
            const state = timing[index];
            const y = (1 - state.enter) * 68 - state.exit * 54;
            beat.style.setProperty("--beat-opacity", (prefersReducedMotion ? 1 : state.opacity).toFixed(4));
            beat.style.setProperty("--beat-y", `${y.toFixed(2)}px`);
            beat.style.setProperty("--beat-scale", (0.975 + state.opacity * 0.025).toFixed(4));
        });
    }

    function drawGlobe(timestamp = 0) {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const width = Math.max(1, Math.round(rect.width));
        const height = Math.max(1, Math.round(rect.height));
        const pixelWidth = Math.round(width * dpr);
        const pixelHeight = Math.round(height * dpr);
        if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
            canvas.width = pixelWidth;
            canvas.height = pixelHeight;
        }
        context.setTransform(dpr, 0, 0, dpr, 0, 0);
        context.clearRect(0, 0, width, height);

        lastFrame = timestamp;

        const narrow = width < 768;
        const moveLeft = smoothstep((progress - 0.24) / 0.28);
        const returnCenter = smoothstep((progress - 0.62) / 0.25);
        const centerRatio = narrow
            ? 0.52
            : 0.64 - moveLeft * 0.24 + returnCenter * 0.11;
        const centerX = width * centerRatio;
        const centerY = height * (narrow ? 0.52 : 0.51);
        const radius = Math.min(width, height) * (narrow ? 0.43 : 0.39) * (0.92 + smoothstep(progress / 0.2) * 0.08);
        const rotation = cityRotation(progress);
        if (!prefersReducedMotion) rotation[0] += Math.sin(timestamp * 0.00018) * 1.15;
        projection.translate([centerX, centerY]).scale(radius).rotate(rotation);

        const halo = context.createRadialGradient(centerX, centerY, radius * 0.55, centerX, centerY, radius * 1.45);
        halo.addColorStop(0, "rgba(184,137,98,0.075)");
        halo.addColorStop(0.62, "rgba(184,137,98,0.025)");
        halo.addColorStop(1, "rgba(16,18,20,0)");
        context.fillStyle = halo;
        context.fillRect(0, 0, width, height);

        context.beginPath();
        path(sphere);
        context.fillStyle = "#171a1e";
        context.fill();
        context.strokeStyle = "rgba(231,232,234,0.19)";
        context.lineWidth = 1;
        context.stroke();

        context.beginPath();
        path(graticule);
        context.strokeStyle = "rgba(231,232,234,0.075)";
        context.lineWidth = 0.65;
        context.stroke();

        if (land) {
            context.beginPath();
            path(land);
            const landGradient = context.createLinearGradient(centerX - radius, centerY - radius, centerX + radius, centerY + radius);
            landGradient.addColorStop(0, "#5d6267");
            landGradient.addColorStop(0.55, "#85796e");
            landGradient.addColorStop(1, "#4f555b");
            context.fillStyle = landGradient;
            context.fill();
        }

        if (landDots) {
            context.beginPath();
            path.pointRadius(narrow ? 0.72 : 0.82)(landDots);
            context.fillStyle = "rgba(231,232,234,0.42)";
            context.fill();
        }

        if (borders) {
            context.beginPath();
            path(borders);
            context.strokeStyle = "rgba(231,232,234,0.22)";
            context.lineWidth = 0.45;
            context.stroke();
        }

        context.save();
        context.beginPath();
        path({ type: "LineString", coordinates: cities.map(city => city.coordinates) });
        context.strokeStyle = "rgba(209,166,125,0.58)";
        context.lineWidth = narrow ? 1.25 : 1.55;
        context.setLineDash([4, 7]);
        context.stroke();
        context.setLineDash([]);

        const globeCenter = [-rotation[0], -rotation[1]];
        cities.forEach((city, index) => {
            if (d3.geoDistance(city.coordinates, globeCenter) > Math.PI / 2) return;
            const point = projection(city.coordinates);
            if (!point) return;
            const isActive = index === activeCityIndex;
            if (isActive) {
                context.beginPath();
                context.arc(point[0], point[1], 11 + Math.sin(timestamp * 0.004) * 1.5, 0, Math.PI * 2);
                context.strokeStyle = "rgba(209,166,125,0.42)";
                context.lineWidth = 1.2;
                context.stroke();
            }
            context.beginPath();
            context.arc(point[0], point[1], isActive ? 4.8 : 2.7, 0, Math.PI * 2);
            context.fillStyle = isActive ? "#d1a67d" : "rgba(231,232,234,0.72)";
            context.fill();
            if (isActive && !narrow) {
                context.font = '500 11px "IBM Plex Mono", monospace';
                const labelWidth = context.measureText(city.name.toUpperCase()).width + 20;
                const labelX = Math.min(width - labelWidth - 12, point[0] + 14);
                const labelY = Math.max(22, point[1] - 15);
                context.fillStyle = "rgba(20,22,25,0.9)";
                context.fillRect(labelX, labelY - 15, labelWidth, 24);
                context.fillStyle = "#e7e8ea";
                context.fillText(city.name.toUpperCase(), labelX + 10, labelY + 1);
            }
        });
        context.restore();

        const fadeIn = smoothstep(progress / 0.07);
        const fadeOut = 1 - smoothstep((progress - 0.91) / 0.09);
        canvas.style.opacity = (prefersReducedMotion ? 0.82 : Math.max(0.12, fadeIn * fadeOut)).toFixed(3);
    }

    function animate(timestamp) {
        if (!isVisible) {
            animationFrame = 0;
            return;
        }
        updateProgress();
        drawGlobe(timestamp);
        animationFrame = window.requestAnimationFrame(animate);
    }

    function startAnimation() {
        if (prefersReducedMotion || animationFrame) return;
        animationFrame = window.requestAnimationFrame(animate);
    }

    function stopAnimation() {
        if (!animationFrame) return;
        window.cancelAnimationFrame(animationFrame);
        animationFrame = 0;
    }

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(entries => {
            const nextVisible = entries.some(entry => entry.isIntersecting);
            if (nextVisible === isVisible) return;
            isVisible = nextVisible;
            if (isVisible) startAnimation();
            else stopAnimation();
        }, { rootMargin: "100% 0px" });
        observer.observe(section);
    } else {
        isVisible = true;
    }

    const handleResize = () => {
        updateProgress();
        if (isVisible || prefersReducedMotion) drawGlobe(lastFrame);
    };
    cityButtons.forEach(button => {
        button.addEventListener("click", () => {
            const cityIndex = cities.findIndex(city => city.key === button.dataset.worldCity);
            if (cityIndex < 0) return;
            const distance = Math.max(section.offsetHeight - window.innerHeight, 1);
            const sectionTop = window.scrollY + section.getBoundingClientRect().top;
            progress = cities[cityIndex].stop;
            if (!compactView) window.scrollTo({ top: sectionTop + distance * progress, behavior: "instant" });
            updateProgress();
            drawGlobe(lastFrame);
        });
    });
    window.addEventListener("resize", handleResize);
    updateProgress();
    drawGlobe(0);
    if (prefersReducedMotion) {
        return;
    } else if (isVisible) {
        startAnimation();
    }
}

function setupVentureCapitalBills() {
    const ventureCards = Array.from(document.querySelectorAll(".venture-grid > .venture-card"));
    const backlogCards = Array.from(document.querySelectorAll(".venture-backlog .project-box.card"));
    if (!ventureCards.length && !backlogCards.length) return;

    ventureCards.forEach((card, index) => {
        const visual = card.querySelector(".venture-visual");
        const body = card.querySelector(".venture-body");
        if (!visual || !body || card.classList.contains("venture-flip-step")) return;

        const title = card.querySelector(".venture-header h3")?.textContent?.trim() || "Venture thesis";
        const stageLabel = card.querySelector(".venture-badge")?.textContent?.trim() || "Venture exploration";
        const summary = body.querySelector(".llm-summary")?.textContent?.trim() || "A venture thesis in active exploration.";
        const marketSignalElement = body.querySelector(".market-signal");
        const marketSignalSummary = marketSignalElement?.cloneNode(true);
        marketSignalSummary?.querySelectorAll(".market-signal-proof").forEach(proof => proof.remove());
        const marketSignal = marketSignalSummary?.textContent?.replace(/^Market signal:\s*/i, "")?.trim() || "A market signal worth testing.";

        const overlay = visual.querySelector(".venture-overlay");
        overlay?.setAttribute("aria-hidden", "true");
        overlay?.querySelectorAll("a").forEach(link => link.setAttribute("tabindex", "-1"));

        const flipInner = document.createElement("div");
        flipInner.className = "venture-flip-inner";
        const front = document.createElement("div");
        front.className = "venture-flip-face venture-flip-front";
        const frontMeta = document.createElement("div");
        frontMeta.className = "venture-flip-front-meta";
        frontMeta.innerHTML = `
            <div class="venture-bill-masthead">
                <span>CA / IDEA CAPITAL</span>
                <span>LAB ${String(index + 1).padStart(2, "0")}</span>
                <span>$</span>
            </div>
            <div class="venture-bill-content">
                <div class="venture-bill-seal" aria-hidden="true"><b>CA</b><small>VENTURE NOTE</small></div>
                <div class="venture-bill-copy">
                    <span class="venture-bill-stage">${stageLabel}</span>
                    <h2>${title}</h2>
                    <p>${summary}</p>
                </div>
            </div>
            <div class="venture-bill-footer">
                <span>MARKET SIGNAL</span>
                <strong>${marketSignal}</strong>
                <small>SCROLL TO INSPECT</small>
            </div>`;
        front.append(visual, frontMeta);

        const back = document.createElement("div");
        back.className = "venture-flip-face venture-flip-back";
        const backRail = document.createElement("div");
        backRail.className = "venture-flip-back-rail";
        backRail.innerHTML = `<span>VENTURE ${String(index + 1).padStart(2, "0")}</span><b>THESIS / EVIDENCE</b><small>SCROLL TO CONTINUE</small>`;
        back.append(backRail, body);
        back.inert = true;
        flipInner.append(front, back);
        card.appendChild(flipInner);
        card.classList.add("venture-flip-step");
        card.dataset.ventureIndex = String(index);
        card.dataset.ventureTitle = title;
    });

    const ventureGrid = ventureCards[0]?.parentElement;
    if (ventureGrid) {
        ventureGrid.classList.add("venture-scroll-deck");
        ventureGrid.style.setProperty("--venture-count", String(ventureCards.length));
        ventureGrid.style.setProperty("--venture-deck-height", `${Math.max(620, ventureCards.length * 92 + 90)}svh`);

        const deckStage = document.createElement("div");
        deckStage.className = "venture-deck-stage";
        const deckHeading = document.createElement("header");
        deckHeading.className = "venture-deck-heading";
        deckHeading.innerHTML = `<span>EXPLORATION ARCHIVE</span><h2>Ideas that shaped the thesis</h2><p>CA · PRODUCT AND VENTURE LAB</p>`;
        const deckStack = document.createElement("div");
        deckStack.className = "venture-deck-stack";
        ventureCards.forEach(card => deckStack.appendChild(card));
        const deckFooter = document.createElement("footer");
        deckFooter.className = "venture-deck-footer";
        deckFooter.innerHTML = `
            <span class="venture-deck-current">01</span>
            <i><b></b></i>
            <span class="venture-deck-total">${String(ventureCards.length).padStart(2, "0")}</span>
            <strong class="venture-deck-active-title">${ventureCards[0]?.dataset.ventureTitle || "Venture note"}</strong>`;
        deckStage.append(deckHeading, deckStack, deckFooter);
        ventureGrid.appendChild(deckStage);
    }

    backlogCards.forEach((card, index) => {
        const body = card.querySelector(".card-body");
        if (!body || body.querySelector(".venture-note-strip")) return;
        const strip = document.createElement("div");
        strip.className = "venture-note-strip";
        strip.setAttribute("aria-hidden", "true");
        strip.innerHTML = `<span>CA</span><b>WATCHLIST NOTE</b><small>LAB ${String(ventureCards.length + index + 1).padStart(2, "0")}</small>`;
        body.prepend(strip);
    });

    const allCards = [...ventureCards, ...backlogCards];
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
        allCards.forEach(card => card.classList.add("is-capital-visible"));
    } else {
        const capitalObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-capital-visible");
                capitalObserver.unobserve(entry.target);
            });
        }, { threshold: 0.18, rootMargin: "0px 0px -7% 0px" });
        allCards.forEach(card => capitalObserver.observe(card));
    }

    if (!ventureCards.length || !ventureGrid) return;
    const deckCurrent = ventureGrid.querySelector(".venture-deck-current");
    const deckProgress = ventureGrid.querySelector(".venture-deck-footer i b");
    const deckActiveTitle = ventureGrid.querySelector(".venture-deck-active-title");
    let ventureFrameRequested = false;
    const renderVentureFlips = () => {
        if (prefersReducedMotion) {
            ventureCards.forEach(card => {
                card.style.setProperty("--venture-flip", "1");
                card.classList.add("is-venture-back");
                card.inert = false;
                card.setAttribute("aria-hidden", "false");
                const front = card.querySelector(".venture-flip-front");
                const back = card.querySelector(".venture-flip-back");
                if (front) front.inert = true;
                if (back) back.inert = false;
            });
            ventureFrameRequested = false;
            return;
        }
        const rect = ventureGrid.getBoundingClientRect();
        const travel = Math.max(ventureGrid.offsetHeight - window.innerHeight, 1);
        const deckProgressValue = Math.max(0, Math.min(1, -rect.top / travel));
        const rawPosition = deckProgressValue * (ventureCards.length - 0.12);
        const activeIndex = Math.min(ventureCards.length - 1, Math.floor(rawPosition));
        const phase = activeIndex === ventureCards.length - 1
            ? Math.min(0.64, rawPosition - activeIndex)
            : rawPosition - activeIndex;
        const smoothstep = value => {
            const clamped = Math.max(0, Math.min(1, value));
            return clamped * clamped * (3 - 2 * clamped);
        };
        const flipProgress = smoothstep((phase - 0.12) / 0.34);
        const exitProgress = smoothstep((phase - 0.68) / 0.3);

        ventureCards.forEach((card, index) => {
            const inner = card.querySelector(".venture-flip-inner");
            if (!inner) return;
            const relativeIndex = index - activeIndex;
            const isActive = index === activeIndex;
            let x = 0;
            let y = 0;
            let rotation = 0;
            let scale = 1;
            let opacity = 1;

            if (relativeIndex < 0) {
                x = -118;
                y = -8;
                rotation = -7;
                opacity = 0;
            } else if (isActive) {
                x = -118 * exitProgress;
                y = -8 * exitProgress;
                rotation = -7 * exitProgress;
                opacity = 1 - exitProgress * 0.82;
            } else {
                const depth = Math.min(3.2, Math.max(0, relativeIndex - exitProgress));
                const direction = index % 2 === 0 ? -1 : 1;
                x = depth * 1.55;
                y = depth * 11;
                rotation = direction * depth * 0.9;
                scale = 1 - depth * 0.018;
                opacity = 1 - depth * 0.14;
            }

            const cardFlip = isActive ? flipProgress : 0;
            const isBack = isActive && cardFlip >= 0.5;
            card.style.setProperty("--venture-flip", cardFlip.toFixed(4));
            card.style.setProperty("--deck-x", `${x.toFixed(3)}%`);
            card.style.setProperty("--deck-y", `${y.toFixed(2)}px`);
            card.style.setProperty("--deck-rotate", `${rotation.toFixed(3)}deg`);
            card.style.setProperty("--deck-scale", scale.toFixed(4));
            card.style.setProperty("--deck-opacity", opacity.toFixed(4));
            card.style.setProperty("--deck-z", String(ventureCards.length - Math.max(0, relativeIndex)));
            card.classList.toggle("is-venture-back", isBack);
            const front = card.querySelector(".venture-flip-front");
            const back = card.querySelector(".venture-flip-back");
            card.inert = !isActive;
            card.setAttribute("aria-hidden", isActive ? "false" : "true");
            if (front) front.inert = isActive ? isBack : true;
            if (back) back.inert = isActive ? !isBack : true;
        });

        if (deckCurrent) deckCurrent.textContent = String(activeIndex + 1).padStart(2, "0");
        if (deckProgress) deckProgress.style.transform = `scaleX(${((activeIndex + Math.min(phase, 0.98)) / ventureCards.length).toFixed(4)})`;
        if (deckActiveTitle) deckActiveTitle.textContent = ventureCards[activeIndex]?.dataset.ventureTitle || "Venture note";
        ventureFrameRequested = false;
    };
    const requestVentureRender = () => {
        if (ventureFrameRequested) return;
        ventureFrameRequested = true;
        window.requestAnimationFrame(renderVentureFlips);
    };
    window.addEventListener("scroll", requestVentureRender, { passive: true });
    window.addEventListener("resize", requestVentureRender);
    requestVentureRender();
}

setupVentureCapitalBills();
setupMetricsStory();
setupWorldStory();
setupHeroGlobe();

function compactCompletedHomeScenes() {
    if (prefersReducedMotion) return;
    const pending = ["evidence-pulse", "skills", "world-story"]
        .map(id => document.getElementById(id))
        .filter(Boolean);
    if (!pending.length) return;

    function compact() {
        const passed = pending.filter(section => section.getBoundingClientRect().bottom <= 0);
        if (!passed.length) return;

        const scrollTop = window.scrollY;
        const originalHeight = passed.reduce((total, section) => total + section.offsetHeight, 0);
        passed.forEach(section => {
            section.classList.add("is-return-compact");
            pending.splice(pending.indexOf(section), 1);
        });
        const compactHeight = passed.reduce((total, section) => total + section.offsetHeight, 0);
        // An instant adjustment keeps the content below each completed scene at the same viewport position.
        window.scrollTo({ top: scrollTop - (originalHeight - compactHeight), behavior: "instant" });
        if (!pending.length) window.removeEventListener("scroll", compact);
    }

    window.addEventListener("scroll", compact, { passive: true });
}

compactCompletedHomeScenes();

// Header background + text color shift on scroll
const hero = document.querySelector(".hero");
window.addEventListener("scroll", () => {
    if (window.scrollY > 80) {
        hero?.classList.add("scrolled");
    } else {
        hero?.classList.remove("scrolled");
    }
});


// Contact form (Formspree)
const form = document.getElementById("contactForm");
const msg = document.getElementById("formMsg");
if (form) {
    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        msg.textContent = "Sending...";
        try {
            const res = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { "Accept": "application/json" } });
            if (res.ok) {
                msg.textContent = "Thanks! Your message has been sent.";
                form.reset();
            } else {
                msg.textContent = "Something went wrong. Please try again or email me directly.";
            }
        } catch (err) {
            msg.textContent = "Network error. Please try again later.";
        }
    });
}
const TILE_SECTIONS = [
    {
        title: "Blog",
        description: "BLUF-first technical posts with TL;DR and implementation details.",
        href: "https://brainvomit.blog/",
        metric: "New posts",
        tone: "accent",
        x: 16,
        y: 20,
        z: 34,
        cluster: "Research"
    },
    {
        title: "Experience",
        description: "Work timeline + education history in separate views.",
        href: "/experience/",
        metric: "Industry + Research",
        tone: "primary",
        x: 48,
        y: 14,
        z: 56,
        cluster: "Evidence"
    },
    {
        title: "Projects",
        description: "Flagship builds, rapid prototypes, and live systems.",
        href: "/projects/",
        metric: "12+ builds",
        tone: "primary",
        x: 78,
        y: 24,
        z: 82,
        cluster: "Builds"
    },
    {
        title: "Product and Venture Lab",
        description: "Theses, problem explorations, prototypes, and archived directions labeled by maturity.",
        href: "/ideas/",
        metric: "Staged exploration",
        tone: "accent",
        x: 28,
        y: 58,
        z: 72,
        cluster: "Venture"
    },
    {
        title: "Coursework",
        description: "Academic projects, deliverables, and research notes.",
        href: "/coursework/",
        metric: "MS + B.Tech",
        tone: "neutral",
        x: 58,
        y: 52,
        z: 44,
        cluster: "Academic"
    }
];

function renderTiles() {
    const grid = document.getElementById("tilesGrid");
    if (!grid) return;
    const nodes = TILE_SECTIONS.map((tile, idx) => `
        <a class="scatter-node scatter-${tile.tone}" href="${tile.href}" ${tile.newTab ? 'target="_blank" rel="noopener"' : ""}
          style="left:${tile.x}%; top:${tile.y}%; --z:${tile.z}; --node-scale:${0.88 + tile.z / 420}; --node-delay:${idx * 40}ms;">
          <span class="scatter-depth-line" aria-hidden="true"></span>
          <span class="scatter-blob" aria-hidden="true"></span>
          <span class="scatter-label">
            <span class="tile-metric">${tile.cluster} · ${tile.metric}</span>
            <span class="tile-title">${tile.title}</span>
            <span class="tile-desc">${tile.description}</span>
          </span>
        </a>
      `).join("");
    grid.innerHTML = `
      <div class="scatter-plane" aria-hidden="true">
        <span class="scatter-axis axis-x">Build depth</span>
        <span class="scatter-axis axis-y">Public evidence</span>
        <span class="scatter-axis axis-z">Career signal</span>
      </div>
      ${nodes}
    `;
    applyStagger(grid.querySelectorAll(".scatter-node"));
    bindScatterMotion(grid);
}

renderTiles();

function bindScatterMotion(container) {
    const nodes = Array.from(container.querySelectorAll(".scatter-node"));
    if (!nodes.length) return;

    const handleMove = (event) => {
        const rect = container.getBoundingClientRect();
        const mx = event.clientX - rect.left;
        const my = event.clientY - rect.top;
        nodes.forEach(node => {
            const nx = node.offsetLeft + node.offsetWidth / 2;
            const ny = node.offsetTop + node.offsetHeight / 2;
            const dx = mx - nx;
            const dy = my - ny;
            const dist = Math.hypot(dx, dy) || 1;
            const strength = Math.max(0, 140 - dist) / 140;
            const offsetX = (dx / dist) * strength * 10;
            const offsetY = (dy / dist) * strength * 10;
            node.style.setProperty("--mx", `${offsetX}px`);
            node.style.setProperty("--my", `${offsetY}px`);
        });
    };

    const reset = () => {
        nodes.forEach(node => {
            node.style.setProperty("--mx", "0px");
            node.style.setProperty("--my", "0px");
        });
    };

    container.addEventListener("mousemove", handleMove);
    container.addEventListener("mouseleave", reset);
}
