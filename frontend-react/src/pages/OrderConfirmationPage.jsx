import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { FiAlertCircle, FiCheck, FiCopy, FiMapPin, FiPackage, FiShoppingBag, FiUser } from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../utils/api.js";
import { requireLogin } from "../utils/auth.js";
import { getFormattedPrice } from "../utils/price-formatter.jsx";

const FALLBACK_IMAGE = "/default-product-1.png";

function formatDate(value) {
    if (!value) return "";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

/* The product image can be a single URL or an array of URLs */
function ItemImage({ product }) {
    const [failed, setFailed] = useState(false);
    const src = Array.isArray(product?.image) ? product.image[0] : product?.image;

    return (
        <img
            src={failed ? FALLBACK_IMAGE : src || FALLBACK_IMAGE}
            alt={product?.name || "Product"}
            loading="lazy"
            onError={() => setFailed(true)}
            className="h-20 w-20 shrink-0 rounded-xl border border-slate-200 bg-slate-100 object-cover"
        />
    );
}

function Card({ icon, title, children }) {
    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-lg text-accent">
                    {icon}
                </span>
                <h2 className="text-lg font-bold text-slate-900">{title}</h2>
            </div>
            {children}
        </section>
    );
}

function InfoRow({ label, children }) {
    return (
        <div className="min-w-0">
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</dt>
            <dd className="mt-0.5 break-words text-sm font-medium text-slate-800">{children || "N/A"}</dd>
        </div>
    );
}

function PageSkeleton() {
    return (
        <div className="mx-auto w-full max-w-5xl animate-pulse space-y-6" aria-busy="true" aria-label="Loading your order">
            <div className="h-80 rounded-3xl bg-slate-200" />
            <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
                <div className="h-64 rounded-2xl bg-slate-200" />
                <div className="h-64 rounded-2xl bg-slate-200" />
            </div>
        </div>
    );
}

function MessageCard({ title, text, children }) {
    return (
        <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-3xl text-red-500">
                <FiAlertCircle />
            </span>
            <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
            <p className="max-w-sm text-sm text-slate-500">{text}</p>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">{children}</div>
        </div>
    );
}

const primaryButton =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-7 py-3.5 font-semibold text-white shadow-md " +
    "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:brightness-110 active:scale-95 " +
    "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200";

const secondaryButton =
    "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-7 py-3.5 font-semibold " +
    "text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-accent hover:text-accent active:scale-95 " +
    "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100";

export default function OrderConfirmationPage() {

    const { orderId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();

    // Coming from checkout, the new order is passed along, so it can be shown straight away
    const initialOrder = location.state?.order?.orderId === orderId ? location.state.order : null;

    const [order, setOrder] = useState(initialOrder);
    const [status, setStatus] = useState(initialOrder ? "ready" : "loading"); // loading | ready | notFound | error
    const [reloadKey, setReloadKey] = useState(0);
    const [mounted, setMounted] = useState(false);

    const hadInitialOrder = useRef(Boolean(initialOrder));
    const headingRef = useRef(null);

    useEffect(() => {
        window.scrollTo(0, 0);
        const id = requestAnimationFrame(() => setMounted(true));
        return () => cancelAnimationFrame(id);
    }, []);

    // Read the order from the server (this page never creates or changes an order)
    useEffect(() => {

        const controller = new AbortController();
        const token = localStorage.getItem("token");

        api.get("/orders/" + encodeURIComponent(orderId), {
            headers: {
                Authorization: `Bearer ${token}`
            },
            signal: controller.signal
        })
            .then((response) => {
                setOrder(response.data);
                setStatus("ready");
            })
            .catch((error) => {

                if (error?.code === "ERR_CANCELED") return;

                const code = error?.response?.status;

                if (code === 401) {
                    requireLogin(navigate, {
                        returnTo: location.pathname,
                        message: "Please sign in to view your order.",
                        replace: true,
                    });
                    return;
                }

                // The order that was just placed is already on screen, so keep showing it
                if (hadInitialOrder.current) return;

                setStatus(code === 404 ? "notFound" : "error");
            });

        return () => controller.abort();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [orderId, reloadKey]);

    // Move focus to the heading once the order is on screen (helps screen readers)
    useEffect(() => {
        if (status === "ready") headingRef.current?.focus({ preventScroll: true });
    }, [status]);

    async function copyOrderId() {
        try {
            await navigator.clipboard.writeText(orderId);
            toast.success("Order number copied");
        } catch {
            toast.error("Couldn't copy. Please select the number and copy it.");
        }
    }

    function retry() {
        setStatus("loading");
        setReloadKey((value) => value + 1);
    }

    let content;

    if (status === "loading") {

        content = <PageSkeleton />;

    } else if (status === "notFound") {

        content = (
            <MessageCard
                title="We couldn't find this order"
                text="The order number may be wrong, or it may belong to a different account."
            >
                <Link to="/my-orders" className={primaryButton}>
                    <FiPackage />
                    View My Orders
                </Link>
                <Link to="/products" className={secondaryButton}>
                    Continue Shopping
                </Link>
            </MessageCard>
        );

    } else if (status === "error" || !order) {

        content = (
            <MessageCard
                title="Something went wrong"
                text="We couldn't load your order details. Your order is safe, please try again."
            >
                <button type="button" onClick={retry} className={primaryButton}>
                    Try again
                </button>
                <Link to="/my-orders" className={secondaryButton}>
                    View My Orders
                </Link>
            </MessageCard>
        );

    } else {

        const items = Array.isArray(order.items) ? order.items : [];
        const first = items[0] || {};

        const customerName = [first.firstName, first.lastName].filter(Boolean).join(" ");
        const placedOn = formatDate(first.date);

        const itemCount = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);

        const itemsTotal = items.reduce(
            (sum, item) => sum + (Number(item.product?.price) || 0) * (Number(item.quantity) || 0),
            0
        );

        const total = Number.isFinite(Number(order.totalAmount)) ? Number(order.totalAmount) : itemsTotal;

        // How much the customer saved compared with the labelled prices
        const savings = items.reduce((sum, item) => {
            const labelled = Number(item.product?.labelledPrice);
            const price = Number(item.product?.price);
            const quantity = Number(item.quantity) || 0;

            return labelled > price ? sum + (labelled - price) * quantity : sum;
        }, 0);

        content = (
            <div
                className={`mx-auto w-full max-w-5xl transition-all duration-700 ease-out motion-reduce:transition-none
                            ${mounted
                        ? "translate-y-0 opacity-100"
                        : "translate-y-6 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100"}`}
            >

                {/* Success message */}
                <section className="rounded-3xl border border-slate-200 bg-white px-6 py-10 text-center shadow-sm sm:px-10">

                    <span className="relative mx-auto grid h-20 w-20 place-items-center">
                        <span className="absolute inset-0 rounded-full bg-emerald-400/40 motion-safe:animate-ping" />
                        <span className="relative grid h-20 w-20 place-items-center rounded-full bg-emerald-500 text-4xl text-white shadow-lg shadow-emerald-500/30">
                            <FiCheck />
                        </span>
                    </span>

                    <h1
                        ref={headingRef}
                        tabIndex={-1}
                        className="mt-6 text-2xl font-extrabold tracking-tight text-slate-900 outline-none sm:text-3xl"
                    >
                        Your order has been placed successfully!
                    </h1>

                    <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-500 sm:text-base">
                        Thank you for shopping with TechMart. Keep your order number for reference.
                    </p>

                    <div className="mx-auto mt-6 inline-flex max-w-full items-center gap-3 rounded-2xl bg-blue-50 px-5 py-3">
                        <div className="min-w-0 text-left">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Order number</p>
                            <p className="truncate text-xl font-bold tracking-wide text-accent">{order.orderId}</p>
                        </div>

                        <button
                            type="button"
                            onClick={copyOrderId}
                            aria-label="Copy order number"
                            title="Copy order number"
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-lg text-accent
                                       shadow-sm transition-all duration-200 hover:scale-110 active:scale-95
                                       focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        >
                            <FiCopy />
                        </button>
                    </div>

                    {placedOn && <p className="mt-3 text-sm text-slate-400">Placed on {placedOn}</p>}

                    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                        <Link to="/my-orders" className={primaryButton}>
                            <FiPackage />
                            View My Orders
                        </Link>
                        <Link to="/products" className={secondaryButton}>
                            Continue Shopping
                        </Link>
                    </div>
                </section>

                <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_360px]">

                    {/* Items */}
                    <Card icon={<FiShoppingBag />} title={`Order items (${itemCount})`}>
                        <ul className="divide-y divide-slate-100">
                            {items.map((item, index) => {

                                const product = item.product || {};
                                const quantity = Number(item.quantity) || 0;
                                const price = Number(product.price) || 0;

                                return (
                                    <li key={`${product.productId}-${index}`} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                                        <ItemImage product={product} />

                                        <div className="min-w-0 flex-1">
                                            <p className="line-clamp-2 font-semibold leading-6 text-slate-800">
                                                {product.name || "Product"}
                                            </p>
                                            <p className="mt-0.5 truncate text-xs text-slate-400">{product.productId}</p>
                                            <p className="mt-1 text-sm text-slate-500">
                                                {quantity} × {getFormattedPrice(price)}
                                            </p>
                                        </div>

                                        <p className="shrink-0 font-bold text-slate-900">
                                            {getFormattedPrice(price * quantity)}
                                        </p>
                                    </li>
                                );
                            })}
                        </ul>

                        <dl className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm">
                            <div className="flex items-center justify-between">
                                <dt className="text-slate-500">
                                    Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})
                                </dt>
                                <dd className="font-medium text-slate-800">{getFormattedPrice(itemsTotal)}</dd>
                            </div>

                            {savings > 0 && (
                                <div className="flex items-center justify-between">
                                    <dt className="text-slate-500">You saved</dt>
                                    <dd className="font-semibold text-emerald-600">{getFormattedPrice(savings)}</dd>
                                </div>
                            )}

                            <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                                <dt className="text-base font-semibold text-slate-700">Total</dt>
                                <dd className="text-2xl font-bold text-accent">{getFormattedPrice(total)}</dd>
                            </div>
                        </dl>
                    </Card>

                    {/* Delivery details */}
                    <div className="space-y-6">
                        <Card icon={<FiUser />} title="Contact details">
                            <dl className="space-y-4">
                                <InfoRow label="Name">{customerName}</InfoRow>
                                <InfoRow label="Phone">{first.phone}</InfoRow>
                                <InfoRow label="Email">{first.email}</InfoRow>
                            </dl>
                        </Card>

                        <Card icon={<FiMapPin />} title="Delivery address">
                            <address className="space-y-1 text-sm font-medium not-italic leading-6 text-slate-800">
                                {[first.addressLine1, first.addressLine2, first.city]
                                    .filter(Boolean)
                                    .map((line, index) => (
                                        <p key={index} className="break-words">{line}</p>
                                    ))}

                                {![first.addressLine1, first.addressLine2, first.city].some(Boolean) && <p>N/A</p>}
                            </address>
                        </Card>
                    </div>

                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen w-full bg-slate-50 px-4 pb-28 pt-8 sm:px-6 lg:px-10 lg:pb-12">
            {content}
        </div>
    );
}