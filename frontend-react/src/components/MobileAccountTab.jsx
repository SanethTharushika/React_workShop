import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { IoPersonOutline } from "react-icons/io5";
import {
    FiChevronRight,
    FiLogIn,
    FiLogOut,
    FiSettings,
    FiShield,
    FiShoppingBag,
    FiUserPlus,
    FiX,
} from "react-icons/fi";
import api from "../utils/api.js";
import { clearAuthState, saveAuthRedirect } from "../utils/auth.js";
import LogoutConfirmModal from "./LogoutConfirmModal.jsx";

// The icon and label guests see on the tab.
// For a burger instead: import { CiMenuBurger } from "react-icons/ci",
// then set GuestIcon = CiMenuBurger and GUEST_LABEL = "Menu".
const GuestIcon = IoPersonOutline;
const GUEST_LABEL = "Account";

/* Profile picture, with the first letter as a fallback when it is missing or fails to load */
function Avatar({ user, className = "" }) {
    const [failed, setFailed] = useState(false);
    const initial = (user.firstName || user.email || "?").charAt(0).toUpperCase();

    if (user.image && !failed) {
        return (
            <img
                src={user.image}
                alt=""
                onError={() => setFailed(true)}
                className={`${className} shrink-0 rounded-full object-cover`}
            />
        );
    }

    return (
        <span
            className={`${className} flex shrink-0 items-center justify-center rounded-full bg-accent font-semibold text-white`}
        >
            {initial}
        </span>
    );
}

function SheetLink({ to, icon, onClick, children }) {
    return (
        <Link
            to={to}
            onClick={onClick}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-base font-medium text-slate-700
                       transition-colors duration-200 active:bg-slate-100
                       focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-lg text-slate-600">
                {icon}
            </span>
            <span className="flex-1">{children}</span>
            <FiChevronRight className="text-slate-300" />
        </Link>
    );
}

export default function MobileAccountTab() {

    const navigate = useNavigate();
    const location = useLocation();

    const [user, setUser] = useState(null);
    const [status, setStatus] = useState(() => (localStorage.getItem("token") ? "loading" : "guest")); // loading | user | guest

    const [isOpen, setIsOpen] = useState(false);   // the sheet is mounted
    const [visible, setVisible] = useState(false); // the slide animation state
    const [showLogout, setShowLogout] = useState(false);

    const tabRef = useRef(null);
    const sheetRef = useRef(null);
    const closeTimer = useRef(null);

    // Load the logged-in user (no request at all for a guest). Refreshes when the profile is edited.
    useEffect(() => {

        let active = true;

        function load() {
            const token = localStorage.getItem("token");

            if (!token) {
                setUser(null);
                setStatus("guest");
                return;
            }

            api.get("/users/me", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
                .then((response) => {
                    if (!active) return;
                    setUser(response.data);
                    setStatus("user");
                })
                .catch((error) => {
                    if (!active) return;

                    const code = error?.response?.status;
                    if (code === 401 || code === 403) localStorage.removeItem("token");

                    setUser(null);
                    setStatus("guest");
                });
        }

        function onStorage(e) {
            if (e.key === "token") load();
        }

        load();
        window.addEventListener("profile-updated", load);
        window.addEventListener("auth-changed", load);
        window.addEventListener("storage", onStorage);

        return () => {
            active = false;
            window.removeEventListener("profile-updated", load);
            window.removeEventListener("auth-changed", load);
            window.removeEventListener("storage", onStorage);
        };
    }, []);

    useEffect(() => () => clearTimeout(closeTimer.current), []);

    function openSheet() {
        clearTimeout(closeTimer.current);
        setIsOpen(true);
    }

    function closeSheet(restoreFocus = true) {
        setVisible(false);
        clearTimeout(closeTimer.current);

        closeTimer.current = setTimeout(() => {
            setIsOpen(false);
            if (restoreFocus) tabRef.current?.focus();
        }, 300);
    }

    // Slide in, focus the sheet, close on Esc, lock the page scroll behind it
    useEffect(() => {
        if (!isOpen) return;

        const frame = requestAnimationFrame(() => {
            setVisible(true);
            sheetRef.current?.focus();
        });

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const onKey = (e) => {
            if (e.key === "Escape") closeSheet();
        };
        window.addEventListener("keydown", onKey);

        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("keydown", onKey);
            document.body.style.overflow = previousOverflow;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen]);

    // Remember this page, so signing in brings the guest back here
    function goToAuth() {
        saveAuthRedirect({ returnTo: location.pathname + location.search });
        closeSheet(false);
    }

    function askLogout() {
        closeSheet(false);
        setShowLogout(true);
    }

    function confirmLogout() {
        localStorage.removeItem("token");
        clearAuthState();
        window.dispatchEvent(new Event("auth-changed"));
        setUser(null);
        setStatus("guest");
        setShowLogout(false);
        toast.success("Logged out successfully");
        navigate("/");
    }

    const loading = status === "loading";

    const sheet = (
        <div className="fixed inset-0 z-[60]">

            {/* Backdrop */}
            <div
                aria-hidden="true"
                onClick={() => closeSheet()}
                className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300
                            ${visible ? "opacity-100" : "opacity-0"}`}
            />

            {/* Sheet (above the bottom bar, with room for the phone's safe area) */}
            <div
                ref={sheetRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="account-sheet-title"
                tabIndex={-1}
                className={`absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-white px-5 pt-3
                            pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-2xl outline-none
                            transition-transform duration-300 ease-out
                            ${visible ? "translate-y-0" : "translate-y-full"}`}
            >
                <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-200" />

                <div className="flex items-center justify-between">
                    <h2 id="account-sheet-title" className="text-lg font-bold text-slate-900">
                        Account
                    </h2>

                    <button
                        type="button"
                        aria-label="Close"
                        onClick={() => closeSheet()}
                        className="flex h-9 w-9 items-center justify-center rounded-full text-xl text-slate-400
                                   transition hover:bg-slate-100 hover:text-slate-700
                                   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                        <FiX />
                    </button>
                </div>

                {user ? (
                    <>
                        {/* Logged in */}
                        <div className="mt-5 flex items-center gap-4 rounded-2xl bg-slate-50 p-4">
                            <Avatar user={user} className="h-14 w-14 text-xl" />
                            <div className="min-w-0">
                                <p className="truncate font-semibold text-slate-900">
                                    {[user.firstName, user.lastName].filter(Boolean).join(" ") || "Your account"}
                                </p>
                                <p className="truncate text-sm text-slate-500">{user.email}</p>
                            </div>
                        </div>

                        <div className="mt-3 space-y-1">
                            <SheetLink
                                to={user.isAdmin ? "/admin/settings" : "/settings"}
                                icon={<FiSettings />}
                                onClick={() => closeSheet(false)}
                            >
                                Settings
                            </SheetLink>

                            <SheetLink to="/my-orders" icon={<FiShoppingBag />} onClick={() => closeSheet(false)}>
                                My Orders
                            </SheetLink>

                            {user.isAdmin && (
                                <SheetLink to="/admin" icon={<FiShield />} onClick={() => closeSheet(false)}>
                                    Admin Panel
                                </SheetLink>
                            )}
                        </div>

                        <div className="mt-3 border-t border-slate-100 pt-3">
                            <button
                                type="button"
                                onClick={askLogout}
                                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-base font-medium text-red-600
                                           transition-colors duration-200 active:bg-red-50
                                           focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                            >
                                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 text-lg">
                                    <FiLogOut />
                                </span>
                                Logout
                            </button>
                        </div>
                    </>
                ) : (
                    <>
                        {/* Guest */}
                        <div className="mt-5 flex items-center gap-4">
                            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-50 text-3xl text-accent">
                                <GuestIcon />
                            </span>
                            <p className="text-sm leading-6 text-slate-600">
                                Sign in to track your orders and check out faster.
                            </p>
                        </div>

                        <div className="mt-6 grid gap-3">
                            <Link
                                to="/signin"
                                onClick={goToAuth}
                                className="flex h-12 items-center justify-center gap-2 rounded-xl bg-accent font-semibold text-white
                                           shadow-md transition-all duration-200 active:scale-95
                                           focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200"
                            >
                                <FiLogIn />
                                Sign in
                            </Link>

                            <Link
                                to="/signup"
                                onClick={goToAuth}
                                className="flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white
                                           font-semibold text-slate-700 transition-all duration-200 active:scale-95
                                           focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100"
                            >
                                <FiUserPlus />
                                Create account
                            </Link>
                        </div>
                    </>
                )}
            </div>
        </div>
    );

    return (
        <>
            {/* The tab: same size and style as the other four tabs */}
            <button
                ref={tabRef}
                type="button"
                aria-haspopup="dialog"
                aria-expanded={isOpen}
                onClick={openSheet}
                className="flex h-full min-w-0 flex-1 flex-col items-center justify-center
                           focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
            >
                <span
                    className={`flex items-center justify-center rounded-full text-2xl transition-all duration-300
                                ${visible
                            ? "h-12 w-12 -translate-y-3 scale-110 bg-accent text-white shadow-lg"
                            : "h-10 w-10 text-accent"}`}
                >
                    {loading ? (
                        <span className="h-8 w-8 animate-pulse rounded-full bg-slate-200" />
                    ) : user ? (
                        <Avatar user={user} className={`h-8 w-8 text-sm ${visible ? "ring-2 ring-white" : ""}`} />
                    ) : (
                        <GuestIcon />
                    )}
                </span>

                <span
                    className={`block h-4 max-w-full truncate px-1 text-xs leading-4 transition-all duration-300
                                ${visible ? "-translate-y-2 font-semibold text-accent" : "text-accent/70"}`}
                >
                    {loading ? (
                        <span className="mx-auto block h-3 w-10 animate-pulse rounded bg-slate-200" />
                    ) : user ? (
                        user.firstName || "Account"
                    ) : (
                        GUEST_LABEL
                    )}
                </span>
            </button>

            {/* Rendered on document.body so the fixed bottom bar can't clip them or stack them wrongly */}
            {isOpen && createPortal(sheet, document.body)}

            {showLogout &&
                createPortal(
                    <LogoutConfirmModal
                        onCancel={() => setShowLogout(false)}
                        onConfirm={confirmLogout}
                    />,
                    document.body
                )}
        </>
    );
}