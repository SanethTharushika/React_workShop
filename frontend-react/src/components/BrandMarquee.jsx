import { useEffect, useRef, useState } from "react";
import {
    SiAmd,
    SiApple,
    SiAsus,
    SiCorsair,
    SiDell,
    SiHp,
    SiIntel,
    SiLenovo,
    SiSamsung,
} from "react-icons/si";

// Only list brands you really sell.
// Brands without an Icon show a letter badge (see the notes about adding more icons).
const brands = [
    { name: "Asus", Icon: SiAsus, color: "#000000" },
    { name: "Gigabyte", mark: "G", color: "#F58220" },
    { name: "MSI", mark: "M", color: "#E60012" },
    { name: "AMD", Icon: SiAmd, color: "#ED1C24" },
    { name: "Intel", Icon: SiIntel, color: "#0071C5" },
    { name: "Kingston", mark: "K", color: "#D2232A" },
    { name: "Corsair", Icon: SiCorsair, color: "#111111" },
    { name: "Samsung", Icon: SiSamsung, color: "#1428A0" },
    { name: "Seagate", mark: "S", color: "#6EBE49" },
    { name: "Apple", Icon: SiApple, color: "#000000" },
    { name: "Dell", Icon: SiDell, color: "#007DB8" },
    { name: "HP", Icon: SiHp, color: "#0096D6" },
    { name: "Lenovo", Icon: SiLenovo, color: "#E2231A" },
];

// 4 copies: the track slides by half its width (2 copies), so it never shows a gap even on very wide screens
const COPIES = 4;

// Scroll speed in pixels per second (the same on every screen size)
const SPEED = 50;

function usePrefersReducedMotion() {
    const [reduced, setReduced] = useState(
        () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );

    useEffect(() => {
        const media = window.matchMedia("(prefers-reduced-motion: reduce)");
        const onChange = (e) => setReduced(e.matches);

        media.addEventListener("change", onChange);
        return () => media.removeEventListener("change", onChange);
    }, []);

    return reduced;
}

function BrandItem({ brand }) {
    const { name, Icon, mark, color } = brand;

    return (
        <li
            style={{ "--brand": color }}
            className="group flex h-20 w-[150px] shrink-0 items-center justify-center gap-3 text-slate-400
                       transition-colors duration-300 sm:w-[190px]"
        >
            {Icon ? (
                <Icon
                    aria-hidden="true"
                    className="h-8 w-8 shrink-0 transition-colors duration-300
                               group-hover:text-[color:var(--brand)] sm:h-9 sm:w-9"
                />
            ) : (
                <span
                    aria-hidden="true"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-current
                               text-sm font-black transition-colors duration-300
                               group-hover:text-[color:var(--brand)] sm:h-9 sm:w-9"
                >
                    {mark}
                </span>
            )}

            <span className="text-sm font-bold tracking-wide transition-colors duration-300 group-hover:text-slate-800 sm:text-base">
                {name}
            </span>
        </li>
    );
}

export default function BrandMarquee() {

    const reduced = usePrefersReducedMotion();
    const trackRef = useRef(null);
    const animationRef = useRef(null);

    useEffect(() => {
        const track = trackRef.current;

        if (!track || reduced || typeof track.animate !== "function") return;

        let animation = null;

        // (Re)start the loop. The distance is half of the track, so the second half
        // lines up exactly with the first one and the jump back to the start can't be seen.
        function start() {
            animation?.cancel();

            const distance = track.scrollWidth / 2;
            if (distance <= 0) return;

            animation = track.animate(
                [
                    { transform: "translateX(0)" },
                    { transform: `translateX(-${distance}px)` },
                ],
                {
                    duration: (distance / SPEED) * 1000,
                    iterations: Infinity,
                    easing: "linear",
                }
            );

            animationRef.current = animation;
        }

        start();

        // The logo size changes at the "sm" breakpoint, so recalculate when the width changes
        const observer = new ResizeObserver(start);
        observer.observe(track);

        return () => {
            observer.disconnect();
            animation?.cancel();
            animationRef.current = null;
        };
    }, [reduced]);

    // Pause while a mouse is over the bar (touch screens keep moving)
    function pause(e) {
        if (e.pointerType === "mouse") animationRef.current?.pause();
    }

    function resume() {
        animationRef.current?.play();
    }

    return (
        <section aria-label="Brands we carry" className="border-y border-slate-100 bg-white py-10">

            <p className="mb-6 px-6 text-center text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
                Top brands in our catalogue
            </p>

            {/* Soft fade at both edges. With reduced motion the fade is removed */}
            <div
                onPointerEnter={pause}
                onPointerLeave={resume}
                className="overflow-hidden
                           [-webkit-mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]
                           [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]
                           motion-reduce:[-webkit-mask-image:none] motion-reduce:[mask-image:none]"
            >
                <div
                    ref={trackRef}
                    className="flex w-max will-change-transform
                               motion-reduce:mx-auto motion-reduce:w-auto motion-reduce:max-w-5xl
                               motion-reduce:flex-wrap motion-reduce:justify-center"
                >
                    {Array.from({ length: COPIES }, (_, copy) => (
                        <ul
                            key={copy}
                            aria-hidden={copy > 0 ? "true" : undefined}
                            className={`flex shrink-0 motion-reduce:flex-wrap motion-reduce:justify-center
                                        ${copy > 0 ? "motion-reduce:hidden" : ""}`}
                        >
                            {brands.map((brand) => (
                                <BrandItem key={brand.name} brand={brand} />
                            ))}
                        </ul>
                    ))}
                </div>
            </div>

        </section>
    );
}