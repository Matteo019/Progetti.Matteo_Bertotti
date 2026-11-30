import { useCallback, useEffect, useRef, useState } from 'react';

const WHEEL_STEP = 60;      // accumulated delta needed to move one card
const WHEEL_COOLDOWN = 260; // ms between wheel-driven moves
const DRAG_STEP = 70;       // px of vertical drag per card

// Active-card state for the deck, driven by wheel/trackpad, drag/swipe and keyboard.
// Returns `moved()` so click handlers can ignore the click that ends a drag.
export function useDeckNavigation(count) {
    const [active, setActive] = useState(0);
    const deckRef = useRef(null);
    const activeRef = useRef(0);
    activeRef.current = active;
    const drag = useRef({ id: null, startY: 0, startIndex: 0, moved: false });

    const go = useCallback(index => {
        setActive(Math.max(0, Math.min(count - 1, index)));
    }, [count]);

    useEffect(() => {
        if (active > count - 1) setActive(Math.max(0, count - 1));
    }, [active, count]);

    // Wheel needs a non-passive listener to stop page scroll while browsing the deck.
    // At the first/last card the page scrolls normally.
    useEffect(() => {
        const el = deckRef.current;
        if (!el || count < 2) return undefined;

        let acc = 0;
        let last = 0;
        const onWheel = event => {
            const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : 0;
            if (!delta) return;
            const current = activeRef.current;
            const dir = Math.sign(delta);
            const atEdge = (dir > 0 && current >= count - 1) || (dir < 0 && current <= 0);
            if (atEdge) { acc = 0; return; }

            event.preventDefault();
            acc += delta;
            const now = performance.now();
            if (Math.abs(acc) < WHEEL_STEP || now - last < WHEEL_COOLDOWN) return;
            acc = 0;
            last = now;
            activeRef.current = current + dir;
            setActive(current + dir);
        };

        el.addEventListener('wheel', onWheel, { passive: false });
        return () => el.removeEventListener('wheel', onWheel);
    }, [count]);

    const onPointerDown = useCallback(event => {
        if (event.button !== 0) return;
        drag.current = { id: event.pointerId, startY: event.clientY, startIndex: active, moved: false };
    }, [active]);

    const onPointerMove = useCallback(event => {
        const d = drag.current;
        if (d.id !== event.pointerId) return;
        const dy = event.clientY - d.startY;
        if (!d.moved && Math.abs(dy) > 8) {
            d.moved = true;
            event.currentTarget.setPointerCapture?.(event.pointerId);
        }
        // Dragging down pulls the cards behind (above) to the front
        if (d.moved) go(d.startIndex + Math.round(dy / DRAG_STEP));
    }, [go]);

    const onPointerUp = useCallback(event => {
        if (drag.current.id !== event.pointerId) return;
        drag.current.id = null;
        // `moved` stays set until the click that follows has been ignored
        setTimeout(() => { drag.current.moved = false; }, 0);
    }, []);

    const onKeyDown = useCallback(event => {
        const keys = {
            ArrowDown: active + 1,
            ArrowRight: active + 1,
            ArrowUp: active - 1,
            ArrowLeft: active - 1,
            Home: 0,
            End: count - 1,
        };
        if (!(event.key in keys)) return;
        event.preventDefault();
        go(keys[event.key]);
    }, [active, count, go]);

    return {
        active,
        go,
        deckRef,
        moved: () => drag.current.moved,
        handlers: {
            onPointerDown,
            onPointerMove,
            onPointerUp,
            onPointerCancel: onPointerUp,
            onKeyDown,
        },
    };
}
