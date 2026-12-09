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
