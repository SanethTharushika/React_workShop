import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

function toTop(element) {
    if (element && element.scrollTop !== 0) {
        // behavior "instant" also beats any CSS scroll-behavior: smooth
        element.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
}

// Scrolls the window and every element that is scrolled down
// (whichever one holds the page) back to the top
export function resetScroll() {

    window.scrollTo({ top: 0, left: 0, behavior: "instant" });

    toTop(document.scrollingElement);
    toTop(document.documentElement);
    toTop(document.body);

    document.querySelectorAll("body *").forEach((element) => {
        if (element.scrollTop > 0) toTop(element);
    });
}

export default function ScrollToTop() {

    const { pathname } = useLocation();

    // Runs before the browser paints, so the new page never flashes at the old position
    useLayoutEffect(() => {
        resetScroll();

        // Second pass once the new page has painted, in case the scrolling element was created late
        const frame = requestAnimationFrame(resetScroll);
        return () => cancelAnimationFrame(frame);
    }, [pathname]);

    return null;
}