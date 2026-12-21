import { Link, useLocation } from "react-router-dom";
import { STORE } from "../config/store.js";
import { resetScroll } from "./ScrollToTop.jsx";


// Pages that stay free of distractions
const HIDDEN_ON = ["/checkout", "/order-confirmation"];

const columns = [
    {
        title: "Company",
        links: [
            { to: "/about", label: "About Us" },
            { to: "/contact-us", label: "Contact Us" },
        ],
    },
    {
        title: "Customer Support",
        links: [
            { to: "/faq", label: "FAQ" },
            { to: "/shipping-policy", label: "Shipping Policy" },
            { to: "/returns-policy", label: "Return & Refund Policy" },
        ],
    },
    {
        title: "Legal",
        links: [
            { to: "/privacy-policy", label: "Privacy Policy" },
            { to: "/terms", label: "Terms & Conditions" },
            { to: "/cookie-policy", label: "Cookie Policy" },
        ],
    },
];

export default function Footer() {

    const { pathname } = useLocation();

    if (HIDDEN_ON.some((path) => pathname.startsWith(path))) return null;

    const year = new Date().getFullYear();

    return (
        // pb-24 keeps the copyright line clear of the fixed bottom navigation bar on mobile
        <footer aria-label="Site footer" className="relative w-full bg-slate-950 pb-24 text-slate-400 lg:pb-0">

            {/* Accent line */}
            <div className="h-px w-full bg-gradient-to-r from-transparent via-blue-500/60 to-transparent" />

            <div className="mx-auto max-w-7xl px-6 pt-16">

                <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">

                    {/* Company information */}
                    <div>
                        <Link
                            to="/"
                            aria-label={`${STORE.name} home`}
                            className="inline-flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                        >
                            <img src="/logo.jpg" alt="" className="h-12 w-auto rounded-lg object-cover" />
                            <span className="text-2xl font-extrabold tracking-tight text-white">{STORE.name}</span>
                        </Link>

                        <p className="mt-5 max-w-sm text-sm leading-7">
                            {STORE.name} is your online store for PC components: motherboards, graphics cards,
                            memory, processors and storage. Build, upgrade and get support all in one place.
                        </p>
                    </div>

                    {/* Links */}
                    <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
                        {columns.map((column) => (
                            <nav key={column.title} aria-label={column.title}>
                                <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-white">
                                    {column.title}
                                </h2>

                                <ul className="mt-5 space-y-3">
                                    {column.links.map((link) => (
                                        <li key={link.to}>
                                            <Link
                                                to={link.to}
                                                onClick={(event) => {
                                                    if (link.to === pathname ) resetScroll(event.currentTarget); 
                                                }}
                                                className="inline-block rounded text-sm transition-all duration-200
                                                           hover:translate-x-1 hover:text-cyan-300
                                                           focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                                            >
                                                {link.label}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </nav>
                        ))}
                    </div>

                </div>

                {/* Copyright (the year updates itself) */}
                <div className="mt-14 border-t border-white/10 py-6 text-center text-sm text-slate-500 sm:text-left">
                    © {year} {STORE.name}. All rights reserved.
                </div>

            </div>
        </footer>
    );
}