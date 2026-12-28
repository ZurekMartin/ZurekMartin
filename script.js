(() => {
    "use strict";

    const root = document.documentElement;
    root.dataset.wait = "";

    const STEP = 1 / 120;
    const DRAG = 16;
    const HOLD = 500;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

    const smooth = (t) => t * t * (3 - 2 * t);

    const series = (min, max, steps = 4) =>
        Array.from({ length: steps }, (_, i) => min * (max / min) ** (i / (steps - 1)));

    const shuffle = (values) => {
        const result = [...values];
        for (let i = result.length - 1; i > 0; i--) {
            const k = Math.floor(Math.random() * (i + 1));
            [result[i], result[k]] = [result[k], result[i]];
        }
        return result;
    };

    const squircle = (power) => {
        const axis = (value) => (50 + 50 * Math.sign(value) * Math.abs(value) ** (2 / power)).toFixed(2);
        const points = Array.from({ length: 120 }, (_, i) => {
            const angle = (2 * Math.PI * i) / 120;
            return `${axis(Math.cos(angle))}% ${axis(Math.sin(angle))}%`;
        });
        return `polygon(${points.join(",")})`;
    };

    const randomize = (items) => {
        const palette = ["red", "yellow", "blue", "violet"];
        const shapes = shuffle(series(2.4, 12));
        const radii = shuffle(series(24, 36));
        const cardColors = shuffle(palette);
        const cornerColors = shuffle(palette);

        items.forEach((item, i) => {
            item.style.setProperty("--shape", squircle(shapes[i]));
            item.style.setProperty("--color", `var(--color-${cardColors[i]})`);
        });
        ["tl", "tr", "br", "bl"].forEach((corner, i) => {
            root.style.setProperty(`--radius-${corner}`, `${radii[i].toFixed(2)}vmax`);
            root.style.setProperty(`--corner-${corner}`, `var(--color-${cornerColors[i]})`);
        });
    };

    const reveal = async () => {
        const fonts = [
            ["500 1em Doto", "Martin Žůrek"],
            ["400 1em 'Cutive Mono'", "Martin"],
            ["400 1em Lekton", "Martin"],
        ].map(([font, text]) => document.fonts.load(font, text));
        const timeout = new Promise((resolve) => setTimeout(resolve, 1500));
        await Promise.race([Promise.allSettled(fonts), timeout]);
        requestAnimationFrame(() => requestAnimationFrame(() => delete root.dataset.wait));
    };

    const createCaptions = (items) => {
        const arrow = document.querySelector(".arrow");
        let opened = null;
        let timer = 0;

        for (const item of items) {
            const caption = document.createElement("span");
            caption.className = "caption";
            caption.setAttribute("aria-hidden", "true");
            const lines = item.dataset.label.split("|").map((word) => [...word]);
            lines.at(-1).push(arrow.cloneNode(true));
            let index = 0;
            for (const parts of lines) {
                const line = document.createElement("span");
                for (const part of parts) {
                    const letter = document.createElement("span");
                    letter.style.setProperty("--i", index++);
                    letter.append(part);
                    line.append(letter);
                }
                caption.append(line);
            }
            item.querySelector(".card").append(caption);
        }

        const show = (item) => {
            clearTimeout(timer);
            if (item === opened) return;
            opened?.removeAttribute("data-open");
            item?.setAttribute("data-open", "");
            opened = item;
        };

        const hideSoon = () => {
            clearTimeout(timer);
            timer = setTimeout(show, 80, null);
        };

        return { show, hideSoon, isOpen: (item) => item === opened };
    };

    const createMotion = (items) => {
        const row = items[0].parentElement;
        const bodies = items.map((item, i) => ({
            item,
            stiffness: 165 - i * 10,
            damping: 9.8 + i * 0.5,
            x: 0,
            springs: {
                x: { rest: 0, value: 0, speed: 0, weight: 1 },
                y: { rest: 0, value: 0, speed: 0, weight: 1 },
                r: { rest: 0, value: 0, speed: 0, weight: 1 },
                s: { rest: 1, value: 1, speed: 0, weight: 50 },
            },
        }));
        const bounds = { y: 0, size: 0 };
        let measured = false;
        let pointer = null;
        let held = null;
        let running = false;
        let last = 0;

        const measure = () => {
            if (measured) return;
            const rect = row.getBoundingClientRect();
            const size = items[0].offsetWidth;
            for (const body of bodies) {
                body.x = rect.left + body.item.offsetLeft - row.offsetLeft + size / 2;
            }
            bounds.y = (rect.top + rect.bottom) / 2;
            bounds.size = size;
            measured = true;
        };

        const pull = (dx, dy, distance) => {
            const limit = bounds.size / 4;
            const force = distance && (limit * Math.tanh(distance / (2 * limit))) / distance;
            return { x: dx * force, y: dy * force, r: clamp(dx / bounds.size, -1, 1) * 8, s: 1.16 };
        };

        const attract = (dx, dy, distance) => {
            const limit = bounds.size / 4;
            const force = 1 - smooth(clamp(distance / bounds.size, 0, 1));
            return {
                x: clamp(dx * 0.3 * force, -limit, limit),
                y: clamp(dy * 0.3 * force, -limit, limit),
                r: clamp((2 * dx) / bounds.size, -1, 1) * 8 * force,
                s: 1 + 0.16 * force,
            };
        };

        const aim = ({ item, x }) => {
            if (!pointer || (held && held !== item)) return {};
            const dx = pointer.x - x;
            const dy = pointer.y - bounds.y;
            return (held ? pull : attract)(dx, dy, Math.hypot(dx, dy));
        };

        const frame = (time) => {
            if (!running) return;
            const elapsed = clamp((time - last) / 1000, 0, 0.032);
            const steps = Math.max(1, Math.ceil(elapsed / STEP));
            const dt = elapsed / steps;
            let energy = 0;
            last = time;

            for (const body of bodies) {
                const target = aim(body);
                for (const [name, spring] of Object.entries(body.springs)) {
                    const goal = target[name] ?? spring.rest;
                    for (let i = 0; i < steps; i++) {
                        spring.speed += (body.stiffness * (goal - spring.value) - body.damping * spring.speed) * dt;
                        spring.value += spring.speed * dt;
                    }
                    energy += (Math.abs(spring.speed) + Math.abs(goal - spring.value)) * spring.weight;
                    body.item.style.setProperty(`--${name}`, spring.value.toFixed(4));
                }
            }

            running = energy > 0.08;
            if (running) requestAnimationFrame(frame);
        };

        const start = () => {
            if (running) return;
            running = true;
            last = performance.now();
            requestAnimationFrame(frame);
        };

        const follow = (x, y, item = null) => {
            if (still.matches) return;
            measure();
            pointer = { x, y };
            held = item;
            start();
        };

        const release = () => {
            if (!pointer) return;
            pointer = null;
            held = null;
            start();
        };

        const reset = () => {
            pointer = null;
            held = null;
            running = false;
            for (const { item, springs } of bodies) {
                for (const [name, spring] of Object.entries(springs)) {
                    spring.value = spring.rest;
                    spring.speed = 0;
                    item.style.removeProperty(`--${name}`);
                }
            }
        };

        const invalidate = () => {
            measured = false;
        };

        const nearest = (x, current) => {
            measure();
            const distance = (body) => Math.abs(x - body.x) - (body.item === current ? bounds.size * 0.16 : 0);
            return bodies.reduce((best, body) => (distance(body) < distance(best) ? body : best)).item;
        };

        const hit = (x, y) => {
            measure();
            const item = nearest(x);
            const body = bodies.find((candidate) => candidate.item === item);
            const distance = Math.max(Math.abs(x - body.x), Math.abs(y - bounds.y));
            return distance <= bounds.size / 2 ? item : null;
        };

        return { follow, release, reset, invalidate, nearest, hit };
    };

    const bindTouch = (captions, motion) => {
        const viewport = window.visualViewport;
        let touch = null;
        let pinned = false;

        const canPan = () => viewport?.scale > 1.01 || root.scrollHeight > root.clientHeight;

        const syncPan = () => root.toggleAttribute("data-pan", canPan());

        const find = (list) => Array.from(list).find(({ identifier }) => identifier === touch?.id);

        const hold = (item, x, y) => {
            touch.item = item;
            captions.show(item);
            motion.follow(x, y, item);
        };

        const cancel = () => {
            if (!touch && !pinned) return;
            touch = null;
            pinned = false;
            captions.show(null);
            motion.release();
        };

        const onStart = (event) => {
            if (event.touches.length > 1) return cancel();
            const { identifier, clientX, clientY } = event.changedTouches[0];
            const item = event.target.closest(".card-item");
            pinned = false;
            touch = {
                id: identifier,
                x: clientX,
                y: clientY,
                time: event.timeStamp,
                item: null,
                dragged: false,
                claimed: Boolean(item) && !canPan(),
                ready: Boolean(item) && captions.isOpen(item),
            };
            motion.invalidate();
            if (item) hold(item, clientX, clientY);
            else {
                captions.show(null);
                motion.release();
            }
        };

        const onMove = (event) => {
            const point = find(event.changedTouches);
            if (!point) return;
            const { clientX, clientY } = point;
            const dx = clientX - touch.x;
            const dy = clientY - touch.y;

            const dragged = Math.hypot(dx, dy) > DRAG;

            if (!touch.claimed) {
                if (canPan()) {
                    if (dragged) cancel();
                    return;
                }
                if (!dx && !dy) return;
                if (dy > Math.abs(dx) || !event.cancelable) return cancel();
                touch.claimed = true;
            }

            if (event.cancelable) event.preventDefault();
            touch.dragged ||= dragged;
            const item = touch.item ? motion.nearest(clientX, touch.item) : motion.hit(clientX, clientY);
            if (item) hold(item, clientX, clientY);
            else motion.follow(clientX, clientY);
        };

        const onEnd = (event) => {
            if (!find(event.changedTouches)) return;
            const { item, dragged, ready, time } = touch;
            if (!item) return cancel();
            const tapped = !dragged && event.timeStamp - time < HOLD;
            if (!(tapped && ready) && event.cancelable) event.preventDefault();
            if (!tapped || ready) return cancel();
            touch = null;
            pinned = true;
        };

        new ResizeObserver(syncPan).observe(document.body);
        viewport?.addEventListener("resize", syncPan);
        window.addEventListener("touchstart", onStart, { passive: true });
        window.addEventListener("touchmove", onMove, { passive: false });
        window.addEventListener("touchend", onEnd, { passive: false });
        window.addEventListener("touchcancel", cancel);
        window.addEventListener("resize", cancel);
        window.addEventListener("contextmenu", (event) => {
            if (touch?.item) event.preventDefault();
        });
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) cancel();
        });
    };

    const bindMouse = (items, captions, motion) => {
        const forMouse = (handler) => (event) => {
            if (event.pointerType === "mouse") handler(event);
        };

        window.addEventListener("pointermove", forMouse(({ clientX, clientY }) => motion.follow(clientX, clientY)));
        root.addEventListener("pointerleave", forMouse(motion.release));
        for (const item of items) {
            item.addEventListener("pointerenter", forMouse(() => captions.show(item)));
            item.addEventListener("pointerleave", forMouse(captions.hideSoon));
        }
    };

    const bindKeyboard = (items, captions) => {
        for (const item of items) {
            item.addEventListener("focusin", ({ target }) => {
                if (target.matches(":focus-visible")) captions.show(item);
            });
            item.addEventListener("focusout", captions.hideSoon);
        }
    };

    document.addEventListener("DOMContentLoaded", () => {
        reveal();
        const items = Array.from(document.querySelectorAll(".card-item"));
        randomize(items);
        const captions = createCaptions(items);
        const motion = createMotion(items);
        bindTouch(captions, motion);
        bindMouse(items, captions, motion);
        bindKeyboard(items, captions);
        window.addEventListener("resize", motion.invalidate);
        window.addEventListener("scroll", motion.invalidate, { passive: true });
        still.addEventListener("change", motion.reset);
    });
})();
