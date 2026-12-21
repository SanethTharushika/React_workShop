import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiCpu,
  FiShield,
  FiTruck,
  FiHeadphones,
  FiTarget,
  FiEye,
  FiArrowRight,
} from "react-icons/fi";
import { FaLaptop, FaDesktop, FaMemory, FaKeyboard } from "react-icons/fa";

/* Fades and slides content in when it scrolls into view */
const Reveal = ({ children, delay = 0, className = "" }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${
        visible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
};

const offerings = [
  {
    icon: FaLaptop,
    title: "Laptops",
    text: "Work, study and gaming laptops from trusted brands.",
  },
  {
    icon: FaDesktop,
    title: "Desktops & Monitors",
    text: "Ready-made systems and displays for every budget.",
  },
  {
    icon: FiCpu,
    title: "Components",
    text: "Processors, graphics cards, motherboards and more for custom builds.",
  },
  {
    icon: FaMemory,
    title: "Memory & Storage",
    text: "RAM, SSDs and hard drives to upgrade your setup.",
  },
  {
    icon: FaKeyboard,
    title: "Accessories",
    text: "Keyboards, mice, headsets and everyday peripherals.",
  },
];

const differentiators = [
  {
    icon: FiShield,
    title: "Genuine Products",
    text: "Every item is sourced from authorized suppliers and checked before it ships.",
  },
  {
    icon: FiTruck,
    title: "Fast Delivery",
    text: "Quick, tracked shipping so your tech reaches you on time.",
  },
  {
    icon: FiHeadphones,
    title: "Helpful Support",
    text: "Real people ready to help you choose the right product.",
  },
];

const AboutUs = () => {
  return (
    <main className="bg-slate-50 text-slate-800">
      {/* Hero / Introduction */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900 px-4 py-20 text-center sm:px-6 sm:py-28 lg:px-8">
        <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 animate-pulse rounded-full bg-blue-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -right-10 h-72 w-72 animate-pulse rounded-full bg-cyan-400/10 blur-3xl" />

        <Reveal className="relative mx-auto max-w-3xl">
          <span className="mb-4 inline-block rounded-full border border-blue-400/40 bg-blue-500/10 px-4 py-1 text-sm font-medium text-blue-200">
            About TechMart
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Your trusted destination for{" "}
            <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
              computer technology
            </span>
          </h1>
          <p className="mt-6 text-base leading-relaxed text-slate-300 sm:text-lg">
            TechMart is an online store built for students, professionals,
            gamers and builders who want quality computer products at fair
            prices, without the guesswork.
          </p>
        </Reveal>
      </section>

      {/* Mission & Vision */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          <Reveal>
            <div className="h-full rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-lg">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-xl text-blue-600">
                <FiTarget />
              </div>
              <h2 className="text-xl font-bold">Our Mission</h2>
              <p className="mt-3 leading-relaxed text-slate-600">
                To make buying computer hardware simple, affordable and
                reliable by offering genuine products, clear information and
                support that people can count on.
              </p>
            </div>
          </Reveal>

          <Reveal delay={150}>
            <div className="h-full rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-lg">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-100 text-xl text-cyan-600">
                <FiEye />
              </div>
              <h2 className="text-xl font-bold">Our Vision</h2>
              <p className="mt-3 leading-relaxed text-slate-600">
                To become the most trusted online marketplace for computer
                products, helping everyone get the right technology for their
                work, studies and play.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Products & Services */}
      <section className="bg-white px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <Reveal className="text-center">
            <h2 className="text-2xl font-bold sm:text-3xl">
              What We Offer
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-slate-600">
              Everything you need to buy, build and upgrade your setup, all in
              one place.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {offerings.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 100}>
                <div className="group h-full rounded-2xl border border-slate-200 p-6 transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-xl text-slate-700 transition group-hover:bg-blue-600 group-hover:text-white">
                    <Icon />
                  </div>
                  <h3 className="text-lg font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {text}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* What makes TechMart different */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <h2 className="text-2xl font-bold sm:text-3xl">
            Why Choose TechMart
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-slate-600">
            We focus on the things that matter most when you buy technology.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {differentiators.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 120}>
              <div className="h-full rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-lg">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-2xl text-blue-600">
                  <Icon />
                </div>
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {text}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Call to action */}
      <section className="px-4 pb-20 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-4xl rounded-3xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-12 text-center text-white shadow-lg sm:px-12">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Ready to find your next upgrade?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-blue-50">
              Browse our latest products or get in touch if you need help
              choosing.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-blue-700 transition hover:scale-105 hover:shadow-md"
              >
                Shop Now <FiArrowRight />
              </Link>
              <Link
                to="/contact-us"
                className="inline-flex items-center gap-2 rounded-full border border-white/70 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </main>
  );
};

export default AboutUs;