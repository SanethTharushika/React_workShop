import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FiArrowLeft, FiCheck, FiMinus, FiPlus, FiShoppingBag } from "react-icons/fi";
import { getTotal, getCart } from "../utils/cart.js";
import { getFormattedPrice } from "../utils/price-formatter.jsx";
import CreateOrder from "../components/creatOrder.jsx";

const FALLBACK_IMAGE = "/default-product-1.png";

/* Cart > Checkout > Done */
function Steps() {
    const steps = [
        { label: "Cart", state: "done" },
        { label: "Checkout", state: "current" },
        { label: "Done", state: "next" },
    ];

    return (
        <ol className="mt-6 flex items-center gap-3 text-base" aria-label="Checkout progress">
            {steps.map((step, index) => (
                <li key={step.label} className="flex items-center gap-3">
                    <span
                        aria-current={step.state === "current" ? "step" : undefined}
                        className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition-colors
                                    ${step.state === "done"
                                ? "bg-emerald-500 text-white"
                                : step.state === "current"
                                    ? "bg-accent text-white ring-4 ring-blue-100"
                                    : "bg-slate-200 text-slate-500"}`}
                    >
                        {step.state === "done" ? <FiCheck className="text-lg" /> : index + 1}
                    </span>
                    <span
                        className={`font-medium ${step.state === "next" ? "text-slate-400" : "text-slate-700"}`}
                    >
                        {step.label}
                    </span>
                    {index < steps.length - 1 && <span className="mx-1 h-px w-8 bg-slate-300 sm:w-14" />}
                </li>
            ))}
        </ol>
    );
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
            className="h-28 w-28 shrink-0 rounded-xl border border-slate-200 bg-slate-100 object-cover sm:h-36 sm:w-36"
        />
    );
}

function QuantityStepper({ value, name, onDecrease, onIncrease }) {
    const buttonClass =
        "flex h-full w-12 items-center justify-center text-lg text-slate-600 transition-colors duration-200 " +
        "hover:bg-accent hover:text-white active:scale-90 focus-visible:outline-none " +
        "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent " +
        "disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-slate-600";

    return (
        <div className="inline-flex h-12 items-center overflow-hidden rounded-full border border-slate-200 bg-white">
            <button
                type="button"
                aria-label={`Decrease quantity of ${name}`}
                onClick={onDecrease}
                disabled={value <= 1}
                className={buttonClass}
            >
                <FiMinus />
            </button>

            <span aria-live="polite" className="w-12 text-center text-base font-semibold text-slate-800">
                {value}
            </span>

            <button
                type="button"
                aria-label={`Increase quantity of ${name}`}
                onClick={onIncrease}
                className={buttonClass}
            >
                <FiPlus />
            </button>
        </div>
    );
}

export default function CheckoutPage() {

    const location = useLocation();
    const [cart, setCart] = useState(() => location.state ?? getCart());

    // Same rules as before: quantity can go up freely, and down only while it stays above 0
    function changeQuantity(index, change) {
        setCart((previous) =>
            previous.map((item, i) => {
                if (i !== index) return item;

                const next = item.quantity + change;
                return next > 0 ? { ...item, quantity: next } : item;
            })
        );
    }

    if (cart.length === 0) {
        return (
            <div className="flex h-full w-full flex-col items-center justify-center gap-5 bg-primary px-6 py-20 text-center">
                <span className="flex h-24 w-24 items-center justify-center rounded-full bg-white text-5xl text-slate-300 shadow-sm">
                    <FiShoppingBag />
                </span>
                <h1 className="text-3xl font-bold text-slate-800">Nothing to check out yet</h1>
                <p className="max-w-md text-base text-slate-500">Add some products to your cart, then come back here.</p>
                <Link
                    to="/products"
                    className="rounded-lg bg-accent px-8 py-3.5 text-base font-medium text-white transition-all duration-200
                               hover:brightness-110 active:scale-95"
                >
                    Browse products
                </Link>
            </div>
        );
    }

    const total = getTotal(cart);
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

    // How much the customer saves compared with the labelled prices
    const savings = cart.reduce((sum, item) => {
        const labelled = Number(item.product.labelledPrice);
        const price = Number(item.product.price);
        return labelled > price ? sum + (labelled - price) * item.quantity : sum;
    }, 0);

    return (
        <div className="h-full w-full overflow-y-auto bg-primary px-4 pb-52 pt-8 lg:px-10 lg:pb-12">
            <div className="mx-auto w-full max-w-7xl">

                {/* Header */}
                <div className="mb-10">
                    <Link
                        to="/cart"
                        className="inline-flex items-center gap-2 text-base font-medium text-slate-500 transition-colors hover:text-accent"
                    >
                        <FiArrowLeft />
                        Back to cart
                    </Link>

                    <h1 className="mt-4 text-4xl font-bold tracking-tight text-accent">Checkout</h1>
                    <p className="mt-2 text-base text-slate-600">Review your items, then place your order.</p>

                    <Steps />
                </div>

                <div className="grid items-start gap-8 lg:grid-cols-[1fr_440px]">

                    {/* Items */}
                    <section aria-labelledby="checkout-items-title">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 id="checkout-items-title" className="text-xl font-bold text-slate-800">
                                Your items
                            </h2>
                            <span className="rounded-full bg-blue-50 px-4 py-1.5 text-sm font-semibold text-accent">
                                {itemCount} {itemCount === 1 ? "item" : "items"}
                            </span>
                        </div>

                        <ul className="space-y-5">
                            {cart.map((cartItem, index) => {

                                const product = cartItem.product;
                                const price = Number(product.price);
                                const labelled = Number(product.labelledPrice);
                                const hasDiscount = labelled > price && price > 0;

                                return (
                                    <li
                                        key={product.productId || index}
                                        className="flex gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm
                                                   transition-shadow duration-300 hover:shadow-md"
                                    >
                                        <ItemImage product={product} />

                                        <div className="flex min-w-0 flex-1 flex-col">
                                            <h3 className="line-clamp-2 text-lg font-semibold leading-7 text-slate-800">
                                                {product.name}
                                            </h3>

                                            <div className="mt-1 flex flex-wrap items-baseline gap-2">
                                                <span className="text-lg font-semibold text-accent">{getFormattedPrice(price)}</span>
                                                {hasDiscount && (
                                                    <span className="text-base text-slate-400 line-through decoration-2">
                                                        {getFormattedPrice(labelled)}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="mt-auto flex items-end justify-between gap-3 pt-4">
                                                <QuantityStepper
                                                    value={cartItem.quantity}
                                                    name={product.name}
                                                    onDecrease={() => changeQuantity(index, -1)}
                                                    onIncrease={() => changeQuantity(index, 1)}
                                                />

                                                <p className="text-xl font-bold text-slate-900">
                                                    {getFormattedPrice(price * cartItem.quantity)}
                                                </p>
                                            </div>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>

                    {/* Order summary */}
                    <aside aria-labelledby="checkout-summary-title" className="lg:sticky lg:top-6">
                        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

                            <h2 id="checkout-summary-title" className="text-xl font-bold text-slate-800">
                                Order summary
                            </h2>

                            <dl className="mt-6 space-y-4 text-base">
                                <div className="flex items-center justify-between">
                                    <dt className="text-slate-500">
                                        Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})
                                    </dt>
                                    <dd className="font-medium text-slate-800">{getFormattedPrice(total)}</dd>
                                </div>

                                {savings > 0 && (
                                    <div className="flex items-center justify-between">
                                        <dt className="text-slate-500">You save</dt>
                                        <dd className="font-semibold text-emerald-600">{getFormattedPrice(savings)}</dd>
                                    </div>
                                )}
                            </dl>

                            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-6">
                                <span className="text-lg font-semibold text-slate-700">Total</span>
                                <span className="text-3xl font-bold text-accent">{getFormattedPrice(total)}</span>
                            </div>

                            {/* One CreateOrder only: a fixed bar above the bottom navigation on mobile, inside the card on desktop */}
                            <div
                                className="fixed inset-x-0 bottom-20 z-30 flex items-center justify-between gap-4 border-t border-slate-200
                                           bg-white px-5 py-4 shadow-[0_-8px_24px_rgba(15,23,42,0.08)]
                                           lg:static lg:mt-6 lg:block lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none"
                            >
                                <div className="lg:hidden">
                                    <p className="text-sm text-slate-500">Total</p>
                                    <p className="text-xl font-bold text-accent">{getFormattedPrice(total)}</p>
                                </div>

                                <div className="lg:w-full">
                                    <CreateOrder cart={cart} />
                                </div>
                            </div>
                        </div>
                    </aside>

                </div>
            </div>
        </div>
    );
}