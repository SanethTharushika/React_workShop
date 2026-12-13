import { useEffect, useRef, useState } from "react";
import api from "../utils/api.js";

/* ---------------- Data (replace with your real details) ---------------- */
const contacts = [
  {
    title: "Email",
    text: "sanethsiriwardhana@gmail.com",
    note: "We reply within one working day",
    d: "M4 6h16v12H4z M4 6l8 7 8-7",
  },
  {
    title: "Phone",
    text: "+94 11 234 5678",
    note: "Mon–Fri, 9:00 AM – 6:00 PM",
    d: "M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z",
  },
  {
    title: "Showroom",
    text: "Colombo, Sri Lanka",
    note: "Open Mon–Sat, 10:00 AM – 7:00 PM",
    d: "M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z M12 12a2 2 0 100-4 2 2 0 000 4z",
  },
];

// Keep this list in sync with TOPICS in the backend (validation/contactSchemas.js)
const topics = ["Order", "Product advice", "Warranty", "Bulk quote"];

const faqs = [
  {
    q: "How long does delivery take?",
    a: "Orders within Colombo usually arrive in 1–2 working days. Island-wide delivery takes 3–5 working days.",
  },
  {
    q: "Do products come with a warranty?",
    a: "Yes. Every item includes the manufacturer's warranty, and we'll help you with the claim process.",
  },
  {
    q: "Can you help me choose compatible parts?",
    a: "Send us your current setup or budget and our team will recommend parts that work together.",
  },
  {
    q: "Do you offer pricing for businesses?",
    a: "Yes. Choose 'Bulk quote' in the form and tell us what you need. We'll send a quote within one working day.",
  },
];

/* ---------------- Validation (same rules as the backend) ---------------- */
const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M}\u200C\u200D '’.-]*$/u;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MESSAGE_MAX = 2000;
const FIELD_ORDER = ["name", "email", "message"];
const emptyValues = { name: "", email: "", message: "", website: "" };

function validate(values) {
  const errors = {};
  const name = values.name.replace(/\s+/g, " ").trim();
  const email = values.email.trim();
  const message = values.message.trim();

  if (!name) errors.name = "Enter your name.";
  else if (name.length < 2) errors.name = "Name must be at least 2 characters.";
  else if (name.length > 80) errors.name = "Name must be 80 characters or fewer.";
  else if (!NAME_PATTERN.test(name)) errors.name = "Name can only contain letters, spaces, apostrophes, hyphens and dots.";

  if (!email) errors.email = "Enter your email address.";
  else if (email.length > 254 || !EMAIL_PATTERN.test(email)) errors.email = "Enter a valid email address, like name@example.com.";

  if (!message) errors.message = "Tell us how we can help.";
  else if (message.length < 10) errors.message = "Message must be at least 10 characters.";
  else if (message.length > MESSAGE_MAX) errors.message = `Message must be ${MESSAGE_MAX} characters or fewer.`;

  return errors;
}

/* ---------------- Scroll-reveal wrapper (Tailwind transitions only) ---------------- */
function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out motion-reduce:transition-none ${
        shown ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100"
      } ${className}`}
    >
      {children}
    </div>
  );
}

/* ---------------- Hero ---------------- */
function Hero() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const enter = (delay) =>
    `transition-all duration-700 ease-out motion-reduce:transition-none ${delay} ${
      mounted ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
    }`;

  return (
    <section className="relative isolate h-[70vh] min-h-[420px] w-full overflow-hidden bg-slate-950">
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:56px_56px]" />
      <div className="absolute left-1/2 top-0 -z-10 h-80 w-[40rem] -translate-x-1/2 rounded-full bg-sky-500/25 blur-3xl motion-safe:animate-pulse" />

      <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-gray-100 px-6 text-center">
        <span className={`rounded-full border border-white/20 bg-white/10 px-4 py-1 text-sm text-accent backdrop-blur ${enter("delay-0")}`}>
          We usually reply within a day
        </span>

        <h1 className={`text-4xl font-bold tracking-tight text-secondary md:text-6xl ${enter("delay-100")}`}>Contact Us</h1>

        <p className={`max-w-xl text-lg text-accent ${enter("delay-200")}`}>
          Have any questions? We're here to help!
        </p>

        <a
          href="#contact-form"
          className={`group relative inline-flex items-center gap-2 overflow-hidden rounded-lg bg-accent px-6 py-3 font-medium text-white shadow-lg shadow-black/30 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white active:scale-95 ${enter("delay-300")}`}
        >
          {/* shine sweep on hover */}
          <span className="absolute inset-0 -translate-x-full skew-x-[-20deg] bg-white/20 transition-transform duration-700 group-hover:translate-x-full" />
          <span className="relative">Get in Touch</span>
          <svg className="relative h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </a>
      </div>

      <a href="#contact-form" aria-label="Scroll to contact form" className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/70 hover:text-white motion-safe:animate-bounce">
        <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </a>
    </section>
  );
}

/* ---------------- Contact info cards ---------------- */
function ContactInfo() {
  return (
    <div className="space-y-4">
      {contacts.map((c, i) => (
        <Reveal key={c.title} delay={i * 120}>
          <div className="group flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-lg">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-700 transition duration-300 group-hover:bg-accent group-hover:text-white">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d={c.d} />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">{c.title}</p>
              <p className="font-semibold text-slate-900">{c.text}</p>
              <p className="text-sm text-slate-500">{c.note}</p>
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

/* ---------------- Floating-label field ---------------- */
function Field({ id, label, value, onChange, onBlur, error, inputRef, textarea = false, type = "text", maxLength, autoComplete }) {
  const base = `peer w-full border-b bg-transparent pb-2 pt-6 text-slate-900 placeholder-transparent outline-none ${
    error ? "border-red-400" : "border-slate-300"
  }`;

  const shared = {
    id,
    name: id,
    value,
    placeholder: label,
    maxLength,
    autoComplete,
    onBlur,
    onChange: (e) => onChange(e.target.value),
    "aria-required": true,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : undefined,
  };

  return (
    <div>
      <div className="relative">
        {textarea ? (
          <textarea ref={inputRef} rows={4} {...shared} className={`${base} resize-none`} />
        ) : (
          <input ref={inputRef} type={type} {...shared} className={base} />
        )}

        <label
          htmlFor={id}
          className={`pointer-events-none absolute left-0 top-1 text-xs transition-all duration-300 peer-placeholder-shown:top-6 peer-placeholder-shown:text-base peer-placeholder-shown:text-slate-400 peer-focus:top-1 peer-focus:text-xs ${
            error ? "text-red-500 peer-focus:text-red-500" : "text-accent peer-focus:text-accent"
          }`}
        >
          {label}
        </label>

        <span className="absolute bottom-0 left-0 h-0.5 w-full origin-left scale-x-0 bg-accent transition-transform duration-500 peer-focus:scale-x-100" />
      </div>

      <div className="mt-1.5 flex items-start justify-between gap-3">
        {error ? (
          <p id={`${id}-error`} className="text-xs font-medium text-red-600">
            {error}
          </p>
        ) : (
          <span />
        )}

        {textarea && (
          <span className="shrink-0 text-xs text-slate-400">
            {value.length} / {MESSAGE_MAX}
          </span>
        )}
      </div>
    </div>
  );
}

/* ---------------- Form ---------------- */
function ContactForm() {
  const [status, setStatus] = useState("idle"); // idle | sending | sent
  const [topic, setTopic] = useState(topics[0]);
  const [values, setValues] = useState(emptyValues);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState("");

  const sendingRef = useRef(false);
  const fieldRefs = useRef({});

  const errors = validate(values);

  const setField = (name) => (value) => setValues((previous) => ({ ...previous, [name]: value }));
  const touch = (name) => () => setTouched((previous) => (previous[name] ? previous : { ...previous, [name]: true }));
  const errorFor = (name) => (touched[name] || submitted ? errors[name] : undefined);
  const refFor = (name) => (element) => {
    fieldRefs.current[name] = element;
  };

  async function handleSubmit(e) {
    e.preventDefault();

    if (sendingRef.current) return;

    setSubmitted(true);
    setServerError("");

    // Stop here and focus the first field that needs attention
    const firstInvalid = FIELD_ORDER.find((name) => errors[name]);

    if (firstInvalid) {
      fieldRefs.current[firstInvalid]?.focus();
      return;
    }

    sendingRef.current = true;
    setStatus("sending");

    try {
      await api.post("/contact", {
        name: values.name.replace(/\s+/g, " ").trim(),
        email: values.email.trim(),
        topic,
        message: values.message.trim(),
        website: values.website, // hidden spam trap, always empty for real visitors
      });

      // Success screen only after the server confirmed
      setStatus("sent");
      setValues(emptyValues);
      setTouched({});
      setSubmitted(false);
      setTopic(topics[0]);
    } catch (error) {
      // Keep everything the visitor typed, so nothing is lost
      setStatus("idle");

      if (!error?.response) {
        setServerError("We couldn't reach the server. Check your connection and try again.");
      } else {
        setServerError(error.response.data?.message || "We couldn't send your message. Please try again.");
      }
    } finally {
      sendingRef.current = false;
    }
  }

  if (status === "sent") {
    return (
      <div className="flex h-full min-h-[420px] flex-col items-center justify-center gap-4 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <span className="relative grid h-16 w-16 place-items-center">
          <span className="absolute inset-0 rounded-full bg-emerald-400/40 motion-safe:animate-ping" />
          <span className="relative grid h-16 w-16 place-items-center rounded-full bg-emerald-500 text-white">
            <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 13l4 4L19 7" />
            </svg>
          </span>
        </span>
        <h3 className="text-xl font-semibold text-slate-900">Message sent</h3>
        <p className="max-w-xs text-slate-500">Thanks for reaching out. We'll get back to you within one working day.</p>
        <button
          onClick={() => setStatus("idle")}
          className="mt-2 rounded-lg border border-slate-300 px-5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 active:scale-95"
        >
          Send another message
        </button>
      </div>
    );
  }

  const sending = status === "sending";

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <div>
        <p className="mb-3 text-sm font-medium text-slate-600">What is this about?</p>
        <div className="flex flex-wrap gap-2">
          {topics.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={topic === t}
              onClick={() => setTopic(t)}
              className={`rounded-full border px-4 py-1.5 text-sm transition duration-300 active:scale-95 ${
                topic === t
                  ? "border-accent bg-accent text-white shadow-md"
                  : "border-slate-300 text-slate-600 hover:border-accent hover:text-accent"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-8 sm:grid-cols-2">
        <Field
          id="name"
          label="Full name"
          autoComplete="name"
          maxLength={80}
          value={values.name}
          onChange={setField("name")}
          onBlur={touch("name")}
          error={errorFor("name")}
          inputRef={refFor("name")}
        />
        <Field
          id="email"
          label="Email address"
          type="email"
          autoComplete="email"
          maxLength={254}
          value={values.email}
          onChange={setField("email")}
          onBlur={touch("email")}
          error={errorFor("email")}
          inputRef={refFor("email")}
        />
      </div>

      <Field
        id="message"
        label="How can we help?"
        textarea
        maxLength={MESSAGE_MAX}
        value={values.message}
        onChange={setField("message")}
        onBlur={touch("message")}
        error={errorFor("message")}
        inputRef={refFor("message")}
      />

      {/* Spam trap: hidden from people and screen readers, bots tend to fill it in */}
      <div aria-hidden="true" className="absolute left-[-9999px] h-px w-px overflow-hidden">
        <label htmlFor="website">Leave this field empty</label>
        <input
          id="website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(e) => setField("website")(e.target.value)}
        />
      </div>

      {serverError && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={sending}
        className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-lg bg-accent px-6 py-3 font-medium text-white transition duration-300 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 active:scale-[0.98] disabled:cursor-wait disabled:opacity-80"
      >
        <span className="absolute inset-0 -translate-x-full skew-x-[-20deg] bg-white/20 transition-transform duration-700 group-hover:translate-x-full" />
        {sending ? (
          <>
            <svg className="relative h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <circle cx="12" cy="12" r="9" className="opacity-25" />
              <path d="M21 12a9 9 0 00-9-9" strokeLinecap="round" />
            </svg>
            <span className="relative">Sending…</span>
          </>
        ) : (
          <span className="relative">{serverError ? "Try again" : "Send message"}</span>
        )}
      </button>
    </form>
  );
}

/* ---------------- FAQ accordion (animated height with grid-rows) ---------------- */
function Faq() {
  const [open, setOpen] = useState(0);

  return (
    <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
      {faqs.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q}>
            <button
              onClick={() => setOpen(isOpen ? -1 : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-medium text-slate-900 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
            >
              {f.q}
              <svg
                className={`h-5 w-5 shrink-0 text-slate-400 transition-transform duration-300 ${isOpen ? "rotate-180 text-accent" : ""}`}
                viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
              <div className="overflow-hidden">
                <p className="px-6 pb-5 text-slate-600">{f.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- Page ---------------- */
export default function ContactUs() {
  return (
    <main className="bg-slate-50 text-slate-800 scroll-smooth">
      <Hero />

      <section id="contact-form" className="mx-auto grid max-w-6xl gap-12 px-6 py-20 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-6">
          <Reveal>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">Talk to our team</h2>
            <p className="mt-3 max-w-md text-slate-600">
              Questions about an order, help choosing parts, or a quote for a bulk build. Send us a message and we'll point you in the right direction.
            </p>
          </Reveal>
          <ContactInfo />
        </div>

        <Reveal delay={150}>
          <ContactForm />
        </Reveal>
      </section>

      <section className="mx-auto max-w-3xl px-6 pb-24">
        <Reveal>
          <h2 className="mb-6 text-2xl font-bold tracking-tight text-slate-900">Frequently asked questions</h2>
          <Faq />
        </Reveal>
      </section>
    </main>
  );
}