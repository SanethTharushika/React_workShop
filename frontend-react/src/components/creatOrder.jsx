import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FiAlertCircle, FiMapPin, FiShoppingBag, FiUser, FiX } from "react-icons/fi";
import api from "../utils/api.js";
import { getTotal } from "../utils/cart.js";
import { getFormattedPrice } from "../utils/price-formatter.jsx";
import { orderFormSchema, normalizeValues, getFieldErrors } from "../utils/validation.js";
import { useLocation } from "react-router-dom";
import { isLoggedIn, requireLogin } from "../utils/auth.js";
import { addToCart, getTotal } from "../utils/cart.js";

// Order used to focus the first invalid field
const FIELD_ORDER = ["firstName", "lastName", "email", "phone", "addressLine1", "addressLine2", "city"];

// Fields that show their message while typing as soon as the text is clearly wrong
const LIVE_CHECK_FIELDS = ["firstName", "lastName", "city"];

const emptyValues = {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
};

function Spinner() {
    return <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />;
}

function Section({ icon, title, children }) {
    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="mb-4 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-lg text-accent">
                    {icon}
                </span>
                <h3 className="font-bold text-slate-900">{title}</h3>
            </div>
            {children}
        </section>
    );
}

function Field({ id, label, required = false, value, onChange, onBlur, error, inputRef, className = "", ...inputProps }) {
    return (
        <div className={className}>
            <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-700">
                {label}
                {required ? (
                    <span className="ml-0.5 text-red-500" aria-hidden="true">*</span>
                ) : (
                    <span className="ml-1 text-xs font-normal text-slate-400">(optional)</span>
                )}
            </label>

            <input
                id={id}
                ref={inputRef}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onBlur={onBlur}
                aria-required={required}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : undefined}
                className={`h-12 w-full rounded-xl border bg-slate-50 px-4 text-sm outline-none transition
                            placeholder:text-slate-400 focus:bg-white focus:ring-4
                            ${error
                        ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                        : "border-slate-200 focus:border-accent focus:ring-blue-100"}`}
                {...inputProps}
            />

            {error && (
                <p id={`${id}-error`} className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600">
                    <FiAlertCircle className="shrink-0" />
                    {error}
                </p>
            )}
        </div>
    );
}

export default function CreateOrder(props) {

    const cart = props.cart || [];
    const navigate = useNavigate();
    const location = useLocation();

    const [isOpen, setIsOpen] = useState(false);
    const [visible, setVisible] = useState(false);
    const [values, setValues] = useState(emptyValues);
    const [touched, setTouched] = useState({});
    const [submitted, setSubmitted] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [serverError, setServerError] = useState("");

    const submittingRef = useRef(false);
    const triggerRef = useRef(null);
    const fieldRefs = useRef({});

    // All the rules live in src/utils/validation.js (Zod)
    const errors = useMemo(() => getFieldErrors(orderFormSchema, values), [values]);

    const total = getTotal(cart);
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

    const setField = (name) => (value) => {
        setValues((previous) => ({ ...previous, [name]: value }));

        // Name and city: once the text is at least 2 characters and clearly wrong
        // (for example "John1"), show the message right away instead of waiting for blur
        if (LIVE_CHECK_FIELDS.includes(name) && value.trim().length >= 2) {
            const fieldErrors = getFieldErrors(orderFormSchema, { ...values, [name]: value });

            if (fieldErrors[name]) {
                setTouched((previous) => (previous[name] ? previous : { ...previous, [name]: true }));
            }
        }
    };

    const touch = (name) => () => setTouched((previous) => (previous[name] ? previous : { ...previous, [name]: true }));
    const errorFor = (name) => ((touched[name] || submitted) ? errors[name] : undefined);

    const refFor = (name) => (element) => {
        fieldRefs.current[name] = element;
    };

    function openModal() {
        if (!isLoggedIn()) {
            requireLogin(navigate, {
                returnTo: location.pathname,
                message: "Your session has expired. Please sign in to place your order.",
            });
            return;
        }

        setServerError("");
        setIsOpen(true);
    }

    // Play the exit animation, then unmount (blocked while the order is being sent)
    function closeModal() {
        if (submittingRef.current) return;

        setVisible(false);
        setTimeout(() => {
            setIsOpen(false);
            triggerRef.current?.focus();
        }, 200);
    }

    // Enter animation, Esc to close, focus the first field, lock the page scroll
    useEffect(() => {
        if (!isOpen) return;

        const frame = requestAnimationFrame(() => setVisible(true));
        const focusTimer = setTimeout(() => fieldRefs.current.firstName?.focus(), 80);

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const onKey = (e) => {
            if (e.key === "Escape") closeModal();
        };
        window.addEventListener("keydown", onKey);

        return () => {
            cancelAnimationFrame(frame);
            clearTimeout(focusTimer);
            window.removeEventListener("keydown", onKey);
            document.body.style.overflow = previousOverflow;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen]);

    async function handleSubmit(e) {

        e.preventDefault();

        if (submittingRef.current) return;

        setSubmitted(true);
        setServerError("");

        // Stop here and focus the first field that needs attention
        const firstInvalid = FIELD_ORDER.find((name) => errors[name]);

        if (firstInvalid) {
            fieldRefs.current[firstInvalid]?.focus();
            return;
        }

        if (cart.length === 0) {
            setServerError("Your cart is empty.");
            return;
        }

        submittingRef.current = true;
        setSubmitting(true);

        try {

            // Trimmed values with repeated spaces collapsed
            const clean = normalizeValues(values);

            const body = {
                firstName: clean.firstName,
                lastName: clean.lastName,
                email: clean.email,
                addressLine1: clean.addressLine1,
                addressLine2: clean.addressLine2,
                city: clean.city,
                phone: clean.phone,
                items: []
            };

            for (let i = 0; i < cart.length; i++) {

                const item = cart[i];
                body.items.push({
                    productId: item.product.productId,
                    quantity: item.quantity
                });
            }

            const token = localStorage.getItem("token");

                        const response = await api.post("/orders", body, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const createdOrder = response.data?.order;
            const createdOrderId = response.data?.orderId || createdOrder?.orderId;

            // Take the purchased items out of the saved cart. A storage problem here
            // must never turn an order that was placed into an error message.
            try {
                cart.forEach((item) => addToCart(item.product, -item.quantity));
            } catch (cartError) {
                console.error("Could not update the saved cart:", cartError);
            }

            setVisible(false);
            setIsOpen(false);

            if (createdOrderId) {
                // replace: the Back button must not return to a checkout page that could send the same order again
                navigate(`/order-confirmation/${encodeURIComponent(createdOrderId)}`, {
                    replace: true,
                    state: { order: createdOrder }
                });
            } else {
                toast.success("Order placed successfully");
                navigate("/my-orders", { replace: true });
            }
                } catch (error) {

            // The session ended: sign in again, then come back to checkout
            if (error?.response?.status === 401) {
                setVisible(false);
                setIsOpen(false);
                requireLogin(navigate, {
                    returnTo: location.pathname,
                    message: "Your session has expired. Please sign in again to place your order.",
                });
                return;
            }

            const message = error?.response?.data?.message || "Failed to place order. Please try again.";

            // The form stays open and filled in, so nothing the customer typed is lost
            setServerError(message);
            toast.error(message);

        } finally {
            submittingRef.current = false;
            setSubmitting(false);
        }
    }

    const hasFieldErrors = submitted && Object.keys(errors).length > 0;

    const modal = (
        <div
            onClick={closeModal}
            className={`fixed inset-0 z-[60] flex items-end justify-center bg-black/50 backdrop-blur-sm
                        transition-opacity duration-200 sm:items-center sm:p-4
                        ${visible ? "opacity-100" : "opacity-0"}`}
        >
            <form
                noValidate
                role="dialog"
                aria-modal="true"
                aria-labelledby="create-order-title"
                onSubmit={handleSubmit}
                onClick={(e) => e.stopPropagation()}
                style={{ transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)" }}
                className={`flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl bg-slate-50 shadow-2xl
                            transition-all duration-300 sm:max-w-2xl sm:rounded-2xl
                            ${visible
                        ? "translate-y-0 opacity-100 sm:scale-100"
                        : "translate-y-full opacity-0 sm:translate-y-6 sm:scale-95"}`}
            >

                {/* Header */}
                <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4 sm:px-6">
                    <div>
                        <h2 id="create-order-title" className="text-xl font-bold text-slate-900">
                            Shipping details
                        </h2>
                        <p className="mt-0.5 text-sm text-slate-500">Tell us where to deliver your order.</p>
                    </div>

                    <button
                        type="button"
                        aria-label="Close"
                        onClick={closeModal}
                        disabled={submitting}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xl text-slate-400
                                   transition-all duration-200 hover:rotate-90 hover:bg-slate-100 hover:text-slate-700
                                   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent
                                   disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <FiX />
                    </button>
                </div>

                {/* Scrollable body */}
                <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">

                    {/* Order summary strip */}
                    <div className="flex items-center justify-between gap-3 rounded-2xl bg-blue-50 px-4 py-3">
                        <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-lg text-accent">
                                <FiShoppingBag />
                            </span>
                            <p className="text-sm font-medium text-slate-700">
                                {itemCount} {itemCount === 1 ? "item" : "items"} in your order
                            </p>
                        </div>
                        <p className="text-lg font-bold text-accent">{getFormattedPrice(total)}</p>
                    </div>

                    {hasFieldErrors && (
                        <p
                            role="alert"
                            className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
                        >
                            <FiAlertCircle className="shrink-0 text-lg" />
                            Please fix the highlighted fields to continue.
                        </p>
                    )}

                    {/* Contact details */}
                    <Section icon={<FiUser />} title="Contact details">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field
                                id="order-first-name"
                                label="First name"
                                required
                                placeholder="e.g. Nimal"
                                autoComplete="given-name"
                                maxLength={50}
                                value={values.firstName}
                                onChange={setField("firstName")}
                                onBlur={touch("firstName")}
                                error={errorFor("firstName")}
                                inputRef={refFor("firstName")}
                            />

                            <Field
                                id="order-last-name"
                                label="Last name"
                                required
                                placeholder="e.g. Perera"
                                autoComplete="family-name"
                                maxLength={50}
                                value={values.lastName}
                                onChange={setField("lastName")}
                                onBlur={touch("lastName")}
                                error={errorFor("lastName")}
                                inputRef={refFor("lastName")}
                            />

                            <Field
                                id="order-email"
                                label="Email"
                                required
                                type="email"
                                placeholder="name@example.com"
                                autoComplete="email"
                                maxLength={254}
                                value={values.email}
                                onChange={setField("email")}
                                onBlur={touch("email")}
                                error={errorFor("email")}
                                inputRef={refFor("email")}
                            />

                            <Field
                                id="order-phone"
                                label="Phone"
                                required
                                type="tel"
                                inputMode="tel"
                                placeholder="e.g. 0771234567"
                                autoComplete="tel"
                                maxLength={20}
                                value={values.phone}
                                onChange={setField("phone")}
                                onBlur={touch("phone")}
                                error={errorFor("phone")}
                                inputRef={refFor("phone")}
                            />
                        </div>
                    </Section>

                    {/* Delivery address */}
                    <Section icon={<FiMapPin />} title="Delivery address">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field
                                id="order-address-1"
                                label="Address line 1"
                                required
                                className="sm:col-span-2"
                                placeholder="House number and street"
                                autoComplete="address-line1"
                                maxLength={100}
                                value={values.addressLine1}
                                onChange={setField("addressLine1")}
                                onBlur={touch("addressLine1")}
                                error={errorFor("addressLine1")}
                                inputRef={refFor("addressLine1")}
                            />

                            <Field
                                id="order-address-2"
                                label="Address line 2"
                                className="sm:col-span-2"
                                placeholder="Apartment, suite or landmark"
                                autoComplete="address-line2"
                                maxLength={100}
                                value={values.addressLine2}
                                onChange={setField("addressLine2")}
                                onBlur={touch("addressLine2")}
                                error={errorFor("addressLine2")}
                                inputRef={refFor("addressLine2")}
                            />

                            <Field
                                id="order-city"
                                label="City / Town"
                                required
                                className="sm:col-span-2"
                                placeholder="e.g. Colombo"
                                autoComplete="address-level2"
                                maxLength={50}
                                value={values.city}
                                onChange={setField("city")}
                                onBlur={touch("city")}
                                error={errorFor("city")}
                                inputRef={refFor("city")}
                            />
                        </div>
                    </Section>

                </div>

                {/* Footer */}
                <div className="shrink-0 border-t border-slate-200 bg-white px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4 sm:px-6 sm:pb-4">

                    {serverError && (
                        <p
                            role="alert"
                            className="mb-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
                        >
                            <FiAlertCircle className="mt-0.5 shrink-0 text-lg" />
                            {serverError}
                        </p>
                    )}

                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={closeModal}
                            disabled={submitting}
                            className="h-12 rounded-xl border border-slate-200 bg-white px-6 font-medium text-slate-600
                                       transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-100 active:scale-95
                                       disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="flex h-12 items-center justify-center gap-2 rounded-xl bg-accent px-8 font-semibold text-white
                                       shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg
                                       hover:brightness-110 active:scale-95 disabled:cursor-wait disabled:opacity-70
                                       disabled:hover:translate-y-0 sm:min-w-[260px]"
                        >
                            {submitting ? (
                                <>
                                    <Spinner />
                                    Placing your order...
                                </>
                            ) : (
                                <>Place order · {getFormattedPrice(total)}</>
                            )}
                        </button>
                    </div>
                </div>

            </form>
        </div>
    );

    return (
        <>
            <button
                ref={triggerRef}
                type="button"
                aria-haspopup="dialog"
                onClick={openModal}
                className="w-full min-w-[170px] rounded-xl bg-accent px-6 py-3.5 text-base font-semibold text-white shadow-md
                           transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:brightness-110
                           active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200"
            >
                Order Now
            </button>

            {/* Rendered on document.body so the fixed bottom bar can't clip it or put it behind the navigation */}
            {isOpen && createPortal(modal, document.body)}
        </>
    );
}