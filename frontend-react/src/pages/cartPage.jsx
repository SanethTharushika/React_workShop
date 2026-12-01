
import { useState } from "react";
import { addToCart, getCart, getTotal } from "../utils/cart.js";
import { getFormattedPrice } from "../utils/price-formatter.jsx";
import { Link, useLocation } from "react-router-dom";

export default function CartPage() {

    const location = useLocation();
    const data = location.state;

    const [cart, setCart] = useState(() => data ?? getCart());

    const refreshCart = () => {
        setCart(getCart());
    };

    const totalItems = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    return (
        <div className="min-h-screen w-full bg-slate-50 px-4 py-8 sm:px-6 lg:px-10">

            <div className="max-w-7xl mx-auto">

                {/* Page Heading */}
                <div className="mb-8">
                    <p className="text-sm font-semibold text-accent mb-2">
                        YOUR SHOPPING BAG
                    </p>

                    <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">
                        Shopping Cart
                    </h1>

                    <p className="text-slate-500 mt-2">
                        {totalItems} {totalItems === 1 ? "item" : "items"} in your cart
                    </p>
                </div>

                {cart.length === 0 ? (

                    /* Empty Cart */
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 
                        min-h-[400px] flex flex-col justify-center items-center 
                        text-center px-6 py-12">

                        <div className="w-24 h-24 rounded-full bg-slate-100 
                            flex items-center justify-center mb-6">

                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth={1.5}
                                stroke="currentColor"
                                className="w-12 h-12 text-slate-400"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M2.25 3h1.386c.51 0 .955.343 1.087.836L5.7 8.25m0 0 1.5 7.5a1.125 1.125 0 0 0 1.104.9h9.642a1.125 1.125 0 0 0 1.104-.9l1.5-6.75H5.7Zm3.675 10.5a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25Zm7.5 0a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25Z"
                                />
                            </svg>

                        </div>

                        <h2 className="text-2xl font-bold text-slate-800 mb-2">
                            Your cart is empty
                        </h2>

                        <p className="text-slate-500 max-w-md mb-7">
                            Looks like you haven't added anything to your cart yet.
                            Explore our products and find something you'll love!
                        </p>

                        <Link
                            to="/products"
                            className="px-8 py-3 bg-accent text-white rounded-xl 
                                font-semibold hover:opacity-90 transition-all 
                                duration-300 shadow-md hover:shadow-lg"
                        >
                            Continue Shopping
                        </Link>

                    </div>

                ) : (

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

                        {/* Cart Items */}
                        <div className="lg:col-span-2 space-y-5">

                            {cart.map((cartItem, index) => (

                                <div
                                    key={index}
                                    className="bg-white rounded-2xl border border-slate-100 
                                        shadow-sm hover:shadow-md transition-all duration-300 
                                        p-4 sm:p-5 flex flex-col sm:flex-row gap-5"
                                >

                                    {/* Product Image */}
                                    <div className="w-full sm:w-36 h-48 sm:h-36 
                                        shrink-0 bg-slate-50 rounded-xl overflow-hidden">

                                        <img
                                            src={cartItem.product.image}
                                            alt={cartItem.product.name}
                                            className="w-full h-full object-contain 
                                                hover:scale-105 transition-transform duration-300"
                                        />

                                    </div>

                                    {/* Product Details */}
                                    <div className="flex-1 flex flex-col justify-between min-w-0">

                                        <div>

                                            <h2 className="text-lg sm:text-xl font-bold 
                                                text-slate-800 line-clamp-2">
                                                {cartItem.product.name}
                                            </h2>

                                            <div className="flex items-center gap-3 mt-2">

                                                {cartItem.product.labelledPrice > cartItem.product.price && (
                                                    <span className="text-sm text-slate-400 line-through">
                                                        {getFormattedPrice(cartItem.product.labelledPrice)}
                                                    </span>
                                                )}

                                                <span className="text-lg font-bold text-accent">
                                                    {getFormattedPrice(cartItem.product.price)}
                                                </span>

                                            </div>

                                        </div>

                                        {/* Quantity Controls */}
                                        <div className="flex items-center justify-between mt-5">

                                            <div className="flex items-center border border-slate-200 
                                                rounded-lg overflow-hidden">

                                                <button
                                                    type="button"
                                                    aria-label="Decrease quantity"
                                                    className="w-10 h-9 flex items-center justify-center 
                                                        text-slate-600 hover:bg-accent hover:text-white 
                                                        transition-colors duration-200"
                                                    onClick={() => {
                                                        addToCart(cartItem.product, -1);
                                                        refreshCart();
                                                    }}
                                                >
                                                    −
                                                </button>

                                                <span className="w-10 h-9 flex items-center 
                                                    justify-center font-semibold text-slate-800 
                                                    border-x border-slate-200">
                                                    {cartItem.quantity}
                                                </span>

                                                <button
                                                    type="button"
                                                    aria-label="Increase quantity"
                                                    className="w-10 h-9 flex items-center justify-center 
                                                        text-slate-600 hover:bg-accent hover:text-white 
                                                        transition-colors duration-200"
                                                    onClick={() => {
                                                        addToCart(cartItem.product, 1);
                                                        refreshCart();
                                                    }}
                                                >
                                                    +
                                                </button>

                                            </div>

                                            {/* Remove Item */}
                                            <button
                                                type="button"
                                                className="flex items-center gap-2 text-sm 
                                                    font-medium text-slate-400 hover:text-red-500 
                                                    transition-colors duration-200"
                                                onClick={() => {
                                                    addToCart(
                                                        cartItem.product,
                                                        -cartItem.quantity
                                                    );
                                                    refreshCart();
                                                }}
                                            >

                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    strokeWidth={1.7}
                                                    stroke="currentColor"
                                                    className="w-4 h-4"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673A2.25 2.25 0 0 1 15.916 21.75H8.084a2.25 2.25 0 0 1-2.244-2.077L4.77 5.79m14.458 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0C8.91 2.71 8 3.694 8 4.874v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
                                                    />
                                                </svg>

                                                Remove
                                            </button>

                                        </div>

                                    </div>

                                    {/* Item Total */}
                                    <div className="sm:w-32 flex sm:flex-col 
                                        sm:items-end sm:justify-between 
                                        items-center justify-end">

                                        <span className="text-xs text-slate-400 hidden sm:block">
                                            Item Total
                                        </span>

                                        <span className="text-lg font-bold text-slate-900">
                                            {getFormattedPrice(
                                                cartItem.product.price * cartItem.quantity
                                            )}
                                        </span>

                                    </div>

                                </div>

                            ))}

                            {/* Continue Shopping */}
                            <div className="pt-2">
                                <Link
                                    to="/products"
                                    className="inline-flex items-center gap-2 text-accent 
                                        font-semibold hover:gap-3 transition-all duration-200"
                                >
                                    <span>←</span>
                                    Continue Shopping
                                </Link>
                            </div>

                        </div>

                        {/* Order Summary */}
                        <div className="lg:col-span-1">

                            <div className="bg-white rounded-2xl border border-slate-100 
                                shadow-sm p-6 lg:sticky lg:top-6">

                                <h2 className="text-xl font-bold text-slate-900 mb-6">
                                    Order Summary
                                </h2>

                                <div className="flex justify-between items-center 
                                    text-slate-500 mb-4">

                                    <span>Subtotal ({totalItems} items)</span>

                                    <span className="font-semibold text-slate-800">
                                        {getFormattedPrice(getTotal(cart))}
                                    </span>

                                </div>

                                <div className="border-t border-slate-100 my-5"></div>

                                <div className="flex justify-between items-center mb-6">

                                    <span className="text-lg font-bold text-slate-900">
                                        Total
                                    </span>

                                    <span className="text-2xl font-bold text-accent">
                                        {getFormattedPrice(getTotal(cart))}
                                    </span>

                                </div>

                                <Link
                                    to="/checkout"
                                    state={cart}
                                    className="w-full flex items-center justify-center 
                                        gap-2 bg-accent text-white py-3.5 rounded-xl 
                                        font-bold hover:opacity-90 hover:shadow-lg 
                                        transition-all duration-300"
                                >
                                    Proceed to Checkout
                                    <span>→</span>
                                </Link>

                                <div className="flex items-center justify-center 
                                    gap-2 mt-5 text-xs text-slate-400">

                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        strokeWidth={1.5}
                                        stroke="currentColor"
                                        className="w-4 h-4"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M16.5 10.5V6.75a4.5 4.5 0 0 0-9 0v3.75m-.75 0h10.5A2.25 2.25 0 0 1 19.5 12.75v6A2.25 2.25 0 0 1 17.25 21h-10.5A2.25 2.25 0 0 1 4.5 18.75v-6A2.25 2.25 0 0 1 6.75 10.5Z"
                                        />
                                    </svg>

                                    Secure checkout

                                </div>

                            </div>

                        </div>

                    </div>

                )}

            </div>

        </div>
    );
}
