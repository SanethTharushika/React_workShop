import { useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import { PageHero } from "../components/LegalPage.jsx";
import { STORE } from "../config/store.js";

const faqs = [
    {
        q: "How long does delivery take?",
        a: `Orders in Colombo and nearby areas usually arrive in ${STORE.colomboDelivery}. Other areas take ${STORE.islandDelivery}.`,
    },
    {
        q: "How can I track my order?",
        a: "Sign in and open My Orders from your account menu. Your order's status moves from pending to processing, shipped and delivered.",
    },
    {
        q: "Do products come with a warranty?",
        a: "Yes. Every item includes the manufacturer's warranty, and we will help you with the claim process.",
    },
    {
        q: "Can you help me choose compatible parts?",
        a: "Yes. Send us your current setup or your budget through the Contact Us page and our team will recommend parts that work together.",
    },
    {
        q: "Do you offer pricing for businesses?",
        a: "Yes. Choose 'Bulk quote' in the Contact Us form and tell us what you need. We will send a quote within one working day.",
    },
    {
        q: "What is your return policy?",
        a: `You can ask to return an unused item in its original packaging within ${STORE.returnDays} days of receiving it. Read the Return & Refund Policy for the full details.`,
    },
    {
        q: "I forgot my password. What should I do?",
        a: "On the sign in page, choose 'Click here' next to 'Forgot your password?'. We will email you a code to set a new password.",
    },
    {
        q: "Do I need an account to place an order?",
        a: "You can browse without one, but you need to sign in to add items to your cart and place an order. It only takes a minute to create an account.",
    },
];

export default function FaqPage() {

    const [open, setOpen] = useState(0);

    return (
        <main className="w-full bg-slate-50">

            <PageHero
                title="Frequently Asked Questions"
                intro="Quick answers about orders, delivery, returns and your account."
            />

            <div className="mx-auto max-w-3xl px-6 py-14">

                <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-sm">
                    {faqs.map((faq, index) => {

                        const isOpen = open === index;

                        return (
                            <div key={faq.q}>
                                <button
                                    type="button"
                                    id={`faq-button-${index}`}
                                    aria-expanded={isOpen}
                                    aria-controls={`faq-panel-${index}`}
                                    onClick={() => setOpen(isOpen ? -1 : index)}
                                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-medium text-slate-900
                                               transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2
                                               focus-visible:ring-inset focus-visible:ring-accent"
                                >
                                    {faq.q}
                                    <svg
                                        className={`h-5 w-5 shrink-0 text-slate-400 transition-transform duration-300
                                                    ${isOpen ? "rotate-180 text-accent" : ""}`}
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <path d="M6 9l6 6 6-6" />
                                    </svg>
                                </button>

                                <div
                                    id={`faq-panel-${index}`}
                                    role="region"
                                    aria-labelledby={`faq-button-${index}`}
                                    className={`grid transition-[grid-template-rows] duration-300 ease-out
                                                ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                                >
                                    <div className="overflow-hidden">
                                        <p className="px-6 pb-5 leading-7 text-slate-600">{faq.a}</p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="mt-10 rounded-2xl bg-slate-950 px-6 py-10 text-center">
                    <h2 className="text-xl font-bold text-white">Still need help?</h2>
                    <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
                        Our team is happy to help. Send us a message and we will get back to you.
                    </p>
                    <Link
                        to="/contact-us"
                        className="group mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-bold text-white
                                   transition-all hover:-translate-y-0.5 hover:bg-blue-500 active:scale-95"
                    >
                        Contact us
                        <FiArrowRight className="transition-transform group-hover:translate-x-1" />
                    </Link>
                </div>

            </div>
        </main>
    );
}