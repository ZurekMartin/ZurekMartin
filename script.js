(() => {
    const root = document.documentElement;
    const items = Array.from(document.querySelectorAll(".card-item"));

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const touchQuery = window.matchMedia("(hover: none)");

    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

    const shuffle = (values) => {
        const result = [...values];
        for (let i = result.length - 1; i > 0; i--) {
            const k = Math.floor(Math.random() * (i + 1));
            [result[i], result[k]] = [result[k], result[i]];
        }
        return result;
    };

    const scale = (min, max, steps = 4) =>
        Array.from({ length: steps }, (_, i) => min * (max / min) ** (i / (steps - 1)));

    const squircle = (n) => {
        const points = Array.from({ length: 120 }, (_, i) => {
            const t = (2 * Math.PI * i) / 120;
            const c = Math.cos(t);
            const s = Math.sin(t);
            const x = 50 + 50 * Math.sign(c) * Math.abs(c) ** (2 / n);
            const y = 50 + 50 * Math.sign(s) * Math.abs(s) ** (2 / n);
            return `${x.toFixed(2)}% ${y.toFixed(2)}%`;
        });
        return `polygon(${points.join(",")})`;
    };

    const randomize = () => {
        const shapes = shuffle(scale(2.4, 12));
        const radii = shuffle(scale(24, 36));
        const palette = ["red", "yellow", "blue", "violet"];
        const cardColors = shuffle(palette);
        const cornerColors = shuffle(palette);

        items.forEach((item, index) => {
            item.style.setProperty("--shape", squircle(shapes[index]));
            item.style.setProperty("--color", `var(--color-${cardColors[index]})`);
        });
        ["tl", "tr", "br", "bl"].forEach((corner, index) => {
            root.style.setProperty(`--radius-${corner}`, `${radii[index].toFixed(2)}vmax`);
            root.style.setProperty(`--corner-${corner}`, `var(--color-${cornerColors[index]})`);
        });
    };

    const mount = async () => {
        const faces = ["500 1em Doto", "400 1em 'Cutive Mono'", "400 1em Lekton"].map((face) =>
            document.fonts.load(face, "Martin Žůrek").catch(() => null)
        );
        const timeout = new Promise((resolve) => window.setTimeout(resolve, 1500));
        await Promise.race([Promise.all(faces), timeout]);
        requestAnimationFrame(() =>
            requestAnimationFrame(() => {
                root.dataset.ready = "true";
            })
        );
    };

    const bodies = items.map((el, index) => ({
        el,
        card: el.querySelector(".card"),
        x: 0,
        y: 0,
        s: 1,
        r: 0,
        vx: 0,
        vy: 0,
        vs: 0,
        vr: 0,
        k: 165 - index * 10,
        c: 9.8 + index * 0.5,
        cx: 0,
        cy: 0,
        left: 0,
        top: 0,
        right: 0,
        bottom: 0,
        size: 0,
        reach: 0,
    }));

    const pointer = { x: -9999, y: -9999, active: false };
    let running = false;
    let last = 0;
    let bound = false;

    const smooth = (t) => t * t * (3 - 2 * t);

    const measure = () => {
        for (const b of bodies) {
            const rect = b.el.getBoundingClientRect();
            b.size = rect.width;
            b.left = rect.left - b.x;
            b.right = rect.right - b.x;
            b.top = rect.top - b.y;
            b.bottom = rect.bottom - b.y;
            b.cx = (b.left + b.right) / 2;
            b.cy = (b.top + b.bottom) / 2;
        }
        const minLeft = Math.min(...bodies.map((b) => b.left));
        const maxRight = Math.max(...bodies.map((b) => b.right));
        const free = Math.min(minLeft, window.innerWidth - maxRight);
        const floor = bodies[0].size * (touchQuery.matches ? 1 : 0.5);
        const reach = clamp(free * 0.5, floor, bodies[0].size * 2.6);
        for (const b of bodies) b.reach = reach;
    };

    const frame = (time) => {
        const dt = Math.min(0.032, (time - last) / 1000 || 0.016);
        last = time;
        let energy = 0;

        for (const b of bodies) {
            let tx = 0;
            let ty = 0;
            let ts = 1;
            let tr = 0;

            if (pointer.active) {
                const dx = pointer.x - b.cx;
                const dy = pointer.y - b.cy;
                const dist = Math.hypot(dx, dy);
                const influence = 1 - smooth(clamp(dist / (b.size * 0.5 + b.reach), 0, 1));
                const limit = b.size * 0.26;
                tx = clamp(dx * 0.3 * influence, -limit, limit);
                ty = clamp(dy * 0.3 * influence, -limit, limit);
                ts = 1 + 0.16 * influence;
                tr = clamp(dx / (b.size * 0.5), -1, 1) * 8 * influence;
            }

            b.vx += (b.k * (tx - b.x) - b.c * b.vx) * dt;
            b.vy += (b.k * (ty - b.y) - b.c * b.vy) * dt;
            b.vs += (b.k * 1.2 * (ts - b.s) - b.c * b.vs) * dt;
            b.vr += (b.k * (tr - b.r) - b.c * b.vr) * dt;
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            b.s += b.vs * dt;
            b.r += b.vr * dt;

            b.el.style.setProperty("--x", b.x.toFixed(2));
            b.el.style.setProperty("--y", b.y.toFixed(2));
            b.el.style.setProperty("--v", b.r.toFixed(3));
            b.card.style.setProperty("--s", b.s.toFixed(4));

            energy +=
                Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.vs) * 50 + Math.abs(b.vr) +
                Math.abs(tx - b.x) + Math.abs(ty - b.y) + Math.abs(ts - b.s) * 50 + Math.abs(tr - b.r);
        }

        if (energy < 0.08 && !pointer.active) {
            running = false;
            return;
        }
        requestAnimationFrame(frame);
    };

    const start = () => {
        if (running) return;
        running = true;
        last = performance.now();
        requestAnimationFrame(frame);
    };

    const track = ({ clientX, clientY }) => {
        if (!pointer.active) measure();
        pointer.x = clientX;
        pointer.y = clientY;
        pointer.active = true;
        start();
    };

    const release = () => {
        pointer.active = false;
        start();
    };

    const onMove = (event) => {
        if (event.pointerType !== "touch") track(event);
    };

    const onLeave = (event) => {
        if (event.pointerType !== "touch") release();
    };

    const onTouch = (event) => track(event.touches[0]);

    const onTouchEnd = (event) => {
        if (!event.touches.length) release();
    };

    const onResize = () => {
        if (pointer.active) measure();
    };

    const reset = () => {
        pointer.active = false;
        for (const b of bodies) {
            b.x = b.y = b.r = b.vx = b.vy = b.vs = b.vr = 0;
            b.s = 1;
            b.el.style.removeProperty("--x");
            b.el.style.removeProperty("--y");
            b.el.style.removeProperty("--v");
            b.card.style.removeProperty("--s");
        }
    };

    const listeners = [
        [window, "pointermove", onMove],
        [window, "resize", onResize],
        [window, "touchstart", onTouch],
        [window, "touchmove", onTouch],
        [window, "touchend", onTouchEnd],
        [window, "touchcancel", onTouchEnd],
        [root, "pointerleave", onLeave],
    ];

    const sync = () => {
        const enabled = !motionQuery.matches;
        if (enabled === bound) return;
        for (const [target, type, handler] of listeners) {
            if (enabled) target.addEventListener(type, handler, { passive: true });
            else target.removeEventListener(type, handler);
        }
        bound = enabled;
        if (!enabled) reset();
    };

    let origin = null;

    const onDragStart = ({ touches }) => {
        origin = { x: touches[0].clientX, y: touches[0].clientY };
    };

    const onDrag = (event) => {
        const zoomed = window.visualViewport && window.visualViewport.scale > 1;
        if (!origin || zoomed || event.touches.length > 1 || !event.cancelable) return;
        const dx = event.touches[0].clientX - origin.x;
        const dy = event.touches[0].clientY - origin.y;
        if (dy < Math.abs(dx)) event.preventDefault();
    };

    window.addEventListener("touchstart", onDragStart, { passive: true });
    window.addEventListener("touchmove", onDrag, { passive: false });
    let tipped = null;
    let tipOrigin = null;
    let swiping = false;

    let hideTimer = 0;

    const buildCaption = (item) => {
        const caption = document.createElement("span");
        caption.className = "caption";
        caption.setAttribute("aria-hidden", "true");
        let index = 0;
        const delay = () => `${(0.08 + index++ * 0.025).toFixed(3)}s`;
        for (const word of item.dataset.label.split("|")) {
            const line = document.createElement("span");
            for (const char of word) {
                const letter = document.createElement("span");
                letter.textContent = char;
                letter.style.setProperty("--delay", delay());
                line.append(letter);
            }
            caption.append(line);
        }
        const tail = document.createElement("span");
        tail.style.setProperty("--delay", delay());
        tail.append(document.querySelector(".pill .arrow").cloneNode(true));
        caption.lastChild.append(tail);
        item.querySelector(".card").append(caption);
    };

    items.forEach(buildCaption);

    const showTip = (item) => {
        window.clearTimeout(hideTimer);
        if (item === tipped) return;
        tipped?.removeAttribute("data-open");
        tipped = item;
        if (!item) return;
        item.setAttribute("data-open", "");
    };

    const hideTip = () => {
        window.clearTimeout(hideTimer);
        hideTimer = window.setTimeout(() => showTip(null), 80);
    };

    const onTipStart = ({ target, touches }) => {
        tipOrigin = { x: touches[0].clientX, y: touches[0].clientY };
        swiping = false;
        if (!target.closest(".card-item")) showTip(null);
    };

    const onTipMove = ({ touches }) => {
        const { clientX, clientY } = touches[0];
        if (!tipOrigin) return;
        swiping ||= Math.hypot(clientX - tipOrigin.x, clientY - tipOrigin.y) >= 15;
        if (!swiping) return;
        showTip(document.elementFromPoint(clientX, clientY)?.closest(".card-item") ?? null);
    };

    const onTipEnd = ({ touches }) => {
        if (touches.length) return;
        if (swiping) showTip(null);
        swiping = false;
        tipOrigin = null;
    };

    const onCardClick = (event) => {
        const item = event.currentTarget;
        if (!touchQuery.matches || !event.detail) return;
        if (item === tipped) {
            showTip(null);
            return;
        }
        event.preventDefault();
        showTip(item);
    };

    window.addEventListener("touchstart", onTipStart, { passive: true });
    window.addEventListener("touchmove", onTipMove, { passive: true });
    window.addEventListener("touchend", onTipEnd, { passive: true });
    window.addEventListener("touchcancel", onTipEnd, { passive: true });
    for (const item of items) {
        item.addEventListener("click", onCardClick);
        item.addEventListener("pointerenter", (event) => {
            if (event.pointerType === "mouse") showTip(item);
        });
        item.addEventListener("pointerleave", (event) => {
            if (event.pointerType === "mouse") hideTip();
        });
        item.addEventListener("focusin", (event) => {
            if (event.target.matches(":focus-visible")) showTip(item);
        });
        item.addEventListener("focusout", hideTip);
    }
    motionQuery.addEventListener("change", sync);
    randomize();
    sync();
    mount();
})();
