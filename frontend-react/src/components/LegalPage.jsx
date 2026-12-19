import { Link } from "react-router-dom";
import { useEffect, useRef } from "react";
import { FiChevronRight } from "react-icons/fi";

const slugify = (text) =>
    text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* Dark header band shared by the policy pages and the FAQ page */
export function PageHero({ title, intro, meta }) {

    const topRef = useRef(null);

    // A footer link opened a new page: start at the top (works whichever element scrolls)
    useEffect(() => {
        topRef.current?.scrollIntoView({ block: "start" });
    }, [title]);

    return (
        <section className="relative isolate overflow-hidden bg-slate-950 px-6 py-16 sm:py-20">

            <div ref={topRef} className="absolute left-0 top-0" />

            <div className="absolute -left-32 top-0 -z-10 h-80 w-80 rounded-full bg-blue-600/20 blur-[110px]" />
            <div className="absolute -right-24 bottom-0 -z-10 h-72 w-72 rounded-full bg-cyan-500/15 blur-[110px]" />

            <div className="mx-auto max-w-5xl">

                <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-slate-400">
                    <Link to="/" className="transition-colors hover:text-white">Home</Link>
                    <FiChevronRight />
                    <span className="text-slate-200">{title}</span>
                </nav>

                <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">{title}</h1>

                {intro && <p className="mt-4 max-w-2xl text-base leading-8 text-slate-300">{intro}</p>}

                {meta && <p className="mt-5 text-sm text-slate-500">{meta}</p>}
            </div>
        </section>
    );
}

/* sections: [{ title, paragraphs: [string], items: [string] }] */
export default function LegalPage({ title, intro, updated, sections }) {

    return (
        <main className="w-full bg-slate-50">

            <PageHero title={title} intro={intro} meta={updated ? `Last updated: ${updated}` : ""} />

            <div className="mx-auto grid max-w-5xl gap-10 px-6 py-14 lg:grid-cols-[210px_1fr]">

                {/* Table of contents (desktop) */}
                <nav aria-label="On this page" className="hidden lg:block">
                    <div className="sticky top-6">
                        <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-slate-400">On this page</p>
                        <ul className="space-y-2 border-l border-slate-200">
                            {sections.map((section) => (
                                <li key={section.title}>
                                    <a
                                        href={`#${slugify(section.title)}`}
                                        className="-ml-px block border-l-2 border-transparent py-1 pl-4 text-sm text-slate-500
                                                   transition-colors hover:border-accent hover:text-accent"
                                    >
                                        {section.title}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </nav>

                {/* Content */}
                <div className="min-w-0 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white shadow-sm">
                    {sections.map((section, index) => (
                        <section key={section.title} id={slugify(section.title)} className="scroll-mt-6 p-6 sm:p-8">

                            <h2 className="flex items-baseline gap-3 text-xl font-bold text-slate-900">
                                <span className="text-sm font-semibold text-accent">{String(index + 1).padStart(2, "0")}</span>
                                {section.title}
                            </h2>

                            {section.paragraphs?.map((text, i) => (
                                <p key={i} className="mt-4 leading-7 text-slate-600">{text}</p>
                            ))}

                            {section.items && (
                                <ul className="mt-4 list-disc space-y-2 pl-5 leading-7 text-slate-600 marker:text-accent">
                                    {section.items.map((item, i) => (
                                        <li key={i}>{item}</li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    ))}
                </div>

            </div>
        </main>
    );
}