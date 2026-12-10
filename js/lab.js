/* The Lab: vertical screen-to-screen transitions + horizontal decks.
   Wheel / trackpad, touch swipes, keyboard, dots and #hash deep links. */
(() => {
    "use strict";

    const stage = document.getElementById("lab");
    if (!stage) return;

    const screens = Array.from(stage.querySelectorAll(".lab-screen"));
    const dotsNav = document.querySelector(".lab-dots");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const LOCK_MS = reduceMotion ? 250 : 950;
    let current = 0;
    let locked = false;

    /* ---------- Decks ---------- */

    const decks = new Map();

    screens.forEach(screen => {
        const deckEl = screen.querySelector("[data-deck]");
        if (!deckEl) return;
        const track = deckEl.querySelector(".deck-track");
        const slides = Array.from(track.children);
        const dotsWrap = deckEl.querySelector(".deck-dots");
        const prev = deckEl.querySelector("[data-deck-prev]");
        const next = deckEl.querySelector("[data-deck-next]");
        const deck = { index: 0, slides, track, dots: [], prev, next };

        slides.forEach((slide, i) => {
            const dot = document.createElement("button");
            dot.type = "button";
            dot.className = "deck-dot";
            dot.setAttribute("role", "tab");
            dot.setAttribute("aria-label", slide.getAttribute("aria-label") || `Slide ${i + 1}`);
            dot.addEventListener("click", () => goSlide(deck, i));
            dotsWrap.appendChild(dot);
            deck.dots.push(dot);
        });

        prev.addEventListener("click", () => goSlide(deck, deck.index - 1));
        next.addEventListener("click", () => goSlide(deck, deck.index + 1));
        decks.set(screen, deck);
        goSlide(deck, 0, true);
    });

    function goSlide(deck, i, instant) {
        const n = deck.slides.length;
        const target = Math.max(0, Math.min(n - 1, i));
        deck.index = target;
        if (instant) deck.track.style.transition = "none";
        deck.track.style.transform = `translate3d(${-100 * target}%, 0, 0)`;
        if (instant) {
            void deck.track.offsetWidth;
            deck.track.style.transition = "";
        }
        deck.slides.forEach((slide, k) => {
            const on = k === target;
            slide.classList.toggle("is-current", on);
            slide.setAttribute("aria-hidden", on ? "false" : "true");
            slide.inert = !on;
        });
        deck.dots.forEach((dot, k) => dot.setAttribute("aria-selected", k === target ? "true" : "false"));
        deck.prev.disabled = target === 0;
        deck.next.disabled = target === n - 1;
        return true;
    }

    function stepDeck(dir) {
        const deck = decks.get(screens[current]);
        if (!deck) return false;
        const target = deck.index + dir;
        if (target < 0 || target >= deck.slides.length) return false;
        return goSlide(deck, target);
    }

    /* ---------- Screens ---------- */

    const dots = screens.map((screen, i) => {
        const b = document.createElement("button");
        b.type = "button";
        const label = screen.dataset.label || `Screen ${i + 1}`;
        b.setAttribute("aria-label", label);
        const tip = document.createElement("span");
        tip.textContent = label;
        b.appendChild(tip);
        b.addEventListener("click", () => go(i));
        dotsNav && dotsNav.appendChild(b);
        return b;
    });

    /* Overflow-hidden containers can still be scrolled by the browser when it
       jumps to a #hash or focuses an element; keep them pinned at 0. */
    function pinScroll() {
        stage.scrollTop = 0;
        stage.scrollLeft = 0;
        screens.forEach(screen => { screen.scrollTop = 0; screen.scrollLeft = 0; });
        decks.forEach(deck => {
            const vp = deck.track.parentElement;
            vp.scrollTop = 0;
            vp.scrollLeft = 0;
        });
    }

    stage.addEventListener("scroll", pinScroll, true);

    function go(i, opts = {}) {
        const target = Math.max(0, Math.min(screens.length - 1, i));
        if (target === current && !opts.force) return false;
        current = target;
        screens.forEach((screen, k) => {
            screen.classList.toggle("is-active", k === target);
            screen.classList.toggle("is-before", k < target);
            screen.setAttribute("aria-hidden", k === target ? "false" : "true");
            screen.inert = k !== target;
        });
        dots.forEach((d, k) => d.setAttribute("aria-current", k === target ? "true" : "false"));
        const id = screens[target].id;
        if (!opts.fromHash) history.replaceState(null, "", target === 0 ? location.pathname : `#${id}`);
        pinScroll();
        locked = true;
        window.setTimeout(() => { locked = false; }, opts.instant ? 0 : LOCK_MS);
        return true;
    }

    function indexOfId(id) {
        return screens.findIndex(s => s.id === id);
    }

    /* Let an inner scrollable area (closing screen) scroll before paging. */
    function innerCanScroll(target, dy) {
        const box = target.closest && target.closest("[data-scrollable]");
        if (!box || !screens[current].contains(box)) return false;
        if (box.scrollHeight <= box.clientHeight + 1) return false;
        if (dy > 0) return box.scrollTop + box.clientHeight < box.scrollHeight - 1;
        return box.scrollTop > 0;
    }

    /* ---------- Wheel / trackpad ---------- */

    let wheelAccX = 0;
    let wheelAccY = 0;
    let wheelTimer;

    window.addEventListener("wheel", event => {
        const dx = event.deltaX;
        const dy = event.deltaY;
        if (Math.abs(dy) >= Math.abs(dx) && innerCanScroll(event.target, dy)) return;
        event.preventDefault();
        // the explorations row scrolls itself with the wheel
        if (event.target.closest && event.target.closest("[data-marquee]")) return;
        if (locked) return;
        wheelAccX += dx;
        wheelAccY += dy;
        clearTimeout(wheelTimer);
        wheelTimer = setTimeout(() => { wheelAccX = 0; wheelAccY = 0; }, 160);

        if (Math.abs(wheelAccX) > Math.abs(wheelAccY) && Math.abs(wheelAccX) > 45) {
            const dir = wheelAccX > 0 ? 1 : -1;
            wheelAccX = 0; wheelAccY = 0;
            if (stepDeck(dir)) { locked = true; setTimeout(() => { locked = false; }, reduceMotion ? 200 : 650); }
            return;
        }
        if (Math.abs(wheelAccY) > 40) {
            const dir = wheelAccY > 0 ? 1 : -1;
            wheelAccX = 0; wheelAccY = 0;
            go(current + dir);
        }
    }, { passive: false });

    /* ---------- Touch ---------- */

    let touchStart = null;

    window.addEventListener("touchstart", event => {
        if (event.touches.length !== 1) { touchStart = null; return; }
        const t = event.touches[0];
        touchStart = { x: t.clientX, y: t.clientY, target: event.target };
    }, { passive: true });

    window.addEventListener("touchmove", event => {
        if (!touchStart) return;
        const t = event.touches[0];
        const dy = touchStart.y - t.clientY;
        if (innerCanScroll(touchStart.target, dy)) return;
        if (event.cancelable) event.preventDefault();
    }, { passive: false });

    window.addEventListener("touchend", event => {
        if (!touchStart) return;
        const t = event.changedTouches[0];
        const dx = touchStart.x - t.clientX;
        const dy = touchStart.y - t.clientY;
        const start = touchStart;
        touchStart = null;
        if (locked) return;
        if (Math.abs(dx) > Math.abs(dy) * 1.2 && Math.abs(dx) > 45) {
            if (start.target.closest && start.target.closest("[data-marquee]")) return;
            stepDeck(dx > 0 ? 1 : -1);
            return;
        }
        if (Math.abs(dy) > 50) {
            if (innerCanScroll(start.target, dy)) return;
            go(current + (dy > 0 ? 1 : -1));
        }
    }, { passive: true });

    /* ---------- Keyboard ---------- */

    document.addEventListener("keydown", event => {
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
        const el = document.activeElement;
        const tag = el && el.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        const onControl = tag === "BUTTON" || tag === "SUMMARY" || tag === "A";
        const inScroll = el && el.closest && el.closest("[data-scrollable]");

        switch (event.key) {
            case "ArrowDown":
            case "PageDown":
                if (inScroll && innerCanScroll(el, 1)) return;
                event.preventDefault(); if (!locked) go(current + 1); break;
            case " ":
                if (onControl) return;
                event.preventDefault(); if (!locked) go(current + (event.shiftKey ? -1 : 1)); break;
            case "ArrowUp":
            case "PageUp":
                if (inScroll && innerCanScroll(el, -1)) return;
                event.preventDefault(); if (!locked) go(current - 1); break;
            case "ArrowRight":
                event.preventDefault(); stepDeck(1); break;
            case "ArrowLeft":
                event.preventDefault(); stepDeck(-1); break;
            case "Home":
                event.preventDefault(); go(0); break;
            case "End":
                event.preventDefault(); go(screens.length - 1); break;
            default:
        }
    });

    /* ---------- Links & hash ---------- */

    document.querySelectorAll("[data-go]").forEach(link => {
        link.addEventListener("click", event => {
            const i = indexOfId(link.dataset.go);
            if (i < 0) return;
            event.preventDefault();
            go(i);
        });
    });

    window.addEventListener("hashchange", () => {
        const i = indexOfId(location.hash.slice(1));
        if (i >= 0) go(i, { fromHash: true });
    });

    /* Keep the active screen in view if focus moves into a hidden one (e.g. find-in-page). */
    stage.addEventListener("focusin", event => {
        const i = screens.findIndex(s => s.contains(event.target));
        if (i >= 0 && i !== current) go(i);
    });

    const startIndex = Math.max(0, indexOfId(location.hash.slice(1)));
    go(startIndex, { force: true, instant: true, fromHash: true });
    window.addEventListener("load", pinScroll);
    requestAnimationFrame(pinScroll);
})();

/* Other explorations: a live row of tiles drifting along a shallow arc.
   Hover, focus or drag stops it; a tap expands one tile into a card.
   Without JS the underlying list stays visible as a plain ledger. */
(() => {
    "use strict";

    const marquee = document.querySelector("[data-marquee]");
    if (!marquee) return;
    const list = marquee.querySelector(".explore-list");
    const items = Array.from(list.querySelectorAll(".explore-item"));
    if (!items.length) return;

    const screen = marquee.closest(".lab-screen");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const SPEED = reduceMotion ? 0 : 38; // px per second

    const data = items.map(li => ({
        title: li.querySelector("h3").textContent.trim(),
        image: li.querySelector(".explore-thumb") ? li.querySelector(".explore-thumb").getAttribute("src") : "",
        problem: li.querySelector(".explore-problem") ? li.querySelector(".explore-problem").textContent.trim() : "",
        body: li.querySelector("p:not(.explore-links):not(.explore-problem)").textContent.trim(),
        links: Array.from(li.querySelectorAll(".explore-links a")).map(a => ({
            href: a.getAttribute("href"),
            label: a.textContent.trim(),
            external: a.target === "_blank"
        }))
    }));

    const track = document.createElement("div");
    track.className = "explore-track";
    track.setAttribute("role", "list");

    const tiles = data.map((d, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "explore-tile";
        b.setAttribute("role", "listitem");
        if (d.image) {
            const img = document.createElement("img");
            img.className = "explore-tile-img";
            img.src = d.image;
            img.alt = "";
            img.draggable = false;
            img.decoding = "async";
            b.appendChild(img);
        }
        const h = document.createElement("span");
        h.className = "explore-tile-title";
        h.textContent = d.title;
        b.appendChild(h);
        b.addEventListener("click", () => { if (!dragMoved) open(i, b); });
        b.addEventListener("focus", () => { if (b.matches(":focus-visible")) bringIntoView(i); });
        track.appendChild(b);
        return b;
    });

    const overlay = document.createElement("div");
    overlay.className = "explore-overlay";
    overlay.hidden = true;
    overlay.innerHTML =
        '<div class="explore-backdrop" data-close></div>' +
        '<article class="explore-card" role="dialog" aria-modal="false">' +
        '<img class="explore-card-img" alt="" />' +
        '<button type="button" class="explore-close" data-close aria-label="Close"></button>' +
        '<div class="explore-card-text"><p class="explore-card-problem"></p>' +
        '<p class="explore-card-links"></p></div></article>';

    marquee.append(track, overlay);
    marquee.classList.add("is-enhanced");

    const card = overlay.querySelector(".explore-card");
    const cardImg = card.querySelector(".explore-card-img");
    const cardProblem = card.querySelector(".explore-card-problem");
    const cardLinks = card.querySelector(".explore-card-links");

    /* ---------- Layout ---------- */

    let tileW = 240;
    let gap = 18;
    let step = tileW + gap;
    let total = step * tiles.length;
    let viewW = marquee.clientWidth;
    let baseY = 0;
    let offset = 0;

    function measure() {
        viewW = marquee.clientWidth;
        tileW = tiles[0].offsetWidth || 240;
        gap = Math.max(12, Math.round(tileW * 0.08));
        step = tileW + gap;
        total = step * tiles.length;
        const arc = Math.min(90, viewW * 0.07);
        const tileH = tiles[0].offsetHeight || 180;
        baseY = Math.max(0, (marquee.clientHeight - tileH - arc * 0.6) / 2);
    }

    function layout() {
        const center = viewW / 2;
        const arc = Math.min(90, viewW * 0.07);
        tiles.forEach((tile, i) => {
            let x = (i * step - offset) % total;
            if (x < 0) x += total;
            x -= step; // let tiles enter from just off the left edge
            const cx = x + tileW / 2;
            const d = (cx - center) / (viewW / 2);
            const y = baseY + d * d * arc;
            const r = d * 9;
            tile.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${r.toFixed(2)}deg)`;
            tile.style.opacity = Math.abs(d) > 1.25 ? "0" : "1";
        });
    }

    /* ---------- Motion ---------- */

    let hovering = false;
    let focused = false;
    let dragging = false;
    let isOpen = false;
    let last = 0;
    let glideTo = null;
    let velocity = 0;      // px/s, carried after a drag is released
    let pausedUntil = 0;   // auto-scroll waits a moment after wheel/drag

    function running() {
        return screen.classList.contains("is-active") && !document.hidden;
    }

    function frame(now) {
        const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
        last = now;
        if (running()) {
            if (dragging) {
                // the pointer sets the offset directly
            } else if (glideTo !== null) {
                const diff = glideTo - offset;
                offset += diff * Math.min(1, dt * 10);
                if (Math.abs(diff) < 0.5) { offset = glideTo; glideTo = null; }
            } else if (Math.abs(velocity) > 4) {
                offset += velocity * dt;
                velocity *= Math.exp(-dt * 4);
            } else if (!hovering && !focused && !isOpen && now > pausedUntil) {
                velocity = 0;
                offset += SPEED * dt;
            }
            const wrapped = ((offset % total) + total) % total;
            if (glideTo !== null) glideTo += wrapped - offset;
            offset = wrapped;
            layout();
        }
        requestAnimationFrame(frame);
    }

    function bringIntoView(i) {
        focused = true;
        // place tile i in the middle of the row
        let target = i * step - step - (viewW / 2 - tileW / 2);
        target = ((target % total) + total) % total;
        // take the short way round
        let diff = target - offset;
        if (diff > total / 2) diff -= total;
        if (diff < -total / 2) diff += total;
        glideTo = offset + diff;
    }

    track.addEventListener("focusout", event => {
        if (!track.contains(event.relatedTarget)) focused = false;
    });
    marquee.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") hovering = true; });
    marquee.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") hovering = false; });

    /* ---------- Drag / wheel ---------- */

    let dragStartX = 0;
    let dragStartOffset = 0;
    let dragMoved = false;
    let lastX = 0;
    let lastT = 0;

    track.addEventListener("pointerdown", event => {
        if (event.button !== 0) return;
        dragging = true;
        dragMoved = false;
        glideTo = null;
        velocity = 0;
        dragStartX = lastX = event.clientX;
        lastT = performance.now();
        dragStartOffset = offset;
    });

    window.addEventListener("pointermove", event => {
        if (!dragging) return;
        const dx = event.clientX - dragStartX;
        if (Math.abs(dx) > 6) dragMoved = true;
        if (!dragMoved) return;
        offset = dragStartOffset - dx;
        const now = performance.now();
        const dt = (now - lastT) / 1000;
        if (dt > 0) velocity = 0.8 * (-(event.clientX - lastX) / dt) + 0.2 * velocity;
        lastX = event.clientX;
        lastT = now;
    });

    function endDrag() {
        if (!dragging) return;
        dragging = false;
        // a pause before release means no fling
        if (performance.now() - lastT > 80) velocity = 0;
        velocity = Math.max(-2500, Math.min(2500, velocity));
        pausedUntil = performance.now() + 1200;
        // keep the click from firing as "open" right after a drag
        if (dragMoved) setTimeout(() => { dragMoved = false; }, 0);
    }
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    marquee.addEventListener("wheel", event => {
        if (isOpen) return;
        const unit = event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? viewW : 1;
        const delta = (Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY) * unit;
        velocity = 0;
        glideTo = (glideTo === null ? offset : glideTo) + delta;
        pausedUntil = performance.now() + 1200;
    }, { passive: true });

    /* ---------- Expand / close ---------- */

    let opener = null;

    function open(i, tile) {
        const d = data[i];
        // only the problem statement; the tile already showed the name
        card.setAttribute("aria-label", d.title);
        cardProblem.textContent = d.problem || d.body;
        cardImg.hidden = !d.image;
        if (d.image) cardImg.src = d.image;
        cardLinks.replaceChildren(...d.links.map(l => {
            const a = document.createElement("a");
            a.href = l.href;
            a.textContent = l.label;
            a.className = "lab-btn";
            if (l.external) { a.target = "_blank"; a.rel = "noopener"; }
            return a;
        }));
        cardLinks.hidden = !d.links.length;

        isOpen = true;
        opener = tile;
        overlay.hidden = false;

        // grow the card out of the tile it came from
        const m = marquee.getBoundingClientRect();
        const t = tile.getBoundingClientRect();
        const c = card.getBoundingClientRect();
        const sx = t.width / c.width;
        const sy = t.height / c.height;
        const dx = t.left + t.width / 2 - (c.left + c.width / 2);
        const dy = t.top + t.height / 2 - (c.top + c.height / 2);
        card.style.transition = "none";
        card.style.transform = `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`;
        card.style.opacity = "0.4";
        tile.classList.add("is-source");
        void card.offsetWidth;
        card.style.transition = reduceMotion ? "none" : "";
        card.style.transform = "";
        card.style.opacity = "";
        overlay.classList.add("is-open");
        void m;
        card.querySelector(".explore-close").focus({ preventScroll: true });
    }

    function close() {
        if (!isOpen) return;
        isOpen = false;
        overlay.classList.remove("is-open");
        tiles.forEach(t => t.classList.remove("is-source"));
        overlay.hidden = true;
        if (opener) opener.focus({ preventScroll: true });
        opener = null;
    }

    overlay.addEventListener("click", event => {
        if (event.target.closest("[data-close]")) close();
    });

    marquee.addEventListener("keydown", event => {
        if (event.key === "Escape" && isOpen) {
            event.preventDefault();
            event.stopPropagation();
            close();
            return;
        }
        if (!isOpen && (event.key === "ArrowRight" || event.key === "ArrowLeft")) {
            const i = tiles.indexOf(document.activeElement);
            if (i < 0) return;
            event.preventDefault();
            event.stopPropagation();
            const n = (i + (event.key === "ArrowRight" ? 1 : -1) + tiles.length) % tiles.length;
            tiles[n].focus({ preventScroll: true });
        }
    });

    // closing the screen (paging away) also closes the card
    new MutationObserver(() => { if (!screen.classList.contains("is-active")) close(); })
        .observe(screen, { attributes: true, attributeFilter: ["class"] });

    window.addEventListener("resize", () => { measure(); layout(); });
    measure();
    layout();
    requestAnimationFrame(frame);
})();
