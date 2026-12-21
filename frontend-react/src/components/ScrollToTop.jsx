import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

// Scrolls the window and every scrolling parent of `start` back to the top
export function resetScroll(start) {

    window.scrollTo({ top: 0, left: 0, behavior: "instant" });

    let element = start?.parentElement;

    while (element && element !== document.body) {
        if (element.scrollTop > 0) {
            element.scrollTo({ top: 0, left: 0, behavior: "instant" });
        }
        element = element.parentElement;
    }
}

// Put this inside the element that scrolls the customer pages
export default function ScrollToTop() {

    const { pathname } = useLocation();
    const markerRef = useRef(null);

    // useLayoutEffect runs before the browser paints, so the new page never flashes at the old position
    useLayoutEffect(() => {
        resetScroll(markerRef.current);
    }, [pathname]);

    return <span ref={markerRef} aria-hidden="true" className="hidden" />;
}