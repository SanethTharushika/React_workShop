import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FiAlertCircle, FiMapPin, FiShoppingBag, FiUser, FiX } from "react-icons/fi";
import api from "../utils/api.js";
import { useNavigate } from "react-router-dom";


export default function CreateOrder(props) {

    const cart = props.cart || [];
    const navigate = useNavigate();
    const cart = props.cart;

    async function placeOrder() {

        try {

             const body = {
                firstName: firstName,
                lastName: lastName,
                email: email,
                addressLine1: addressLine1,
                addressLine2: addressLine2,
                city: city,
                phone: phone, 
                items: []  

             }

            for (let i = 0; i < cart.length; i++) {

                const item = cart[i];
                body.items.push({
                    productId: item.product.productId,
                    quantity: item.quantity
                });
            }

            const token = localStorage.getItem("token");

            await api.post("/orders", body, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            toast.success("Order placed successfully");
            setVisible(false);
            setIsOpen(false);
            navigate("/");

        } catch (error) {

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
                    <h2 className="text-2xl font-semibold">Enter Shipping Details</h2>
                    <input type="text" placeholder="First Name" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md"></input>
                    <input type="text" placeholder="Last Name" value={lastName} onChange={(e) => setLastName(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md"></input>
                    <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md"></input>
                    <input type="text" placeholder="Address Line 1" value={addressLine1} onChange={(e) => setAddressLine1(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md"></input>
                    <input type="text" placeholder="Address Line 2" value={addressLine2} onChange={(e) => setAddressLine2(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md"></input>
                    <input type="text" placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md"></input>
                    <input type="text" placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md"></input>
                    <button onClick = {placeOrder} className="w-full p-2 text-white bg-accent rounded-sm hover:bg-accent/90">Confirm Order</button>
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