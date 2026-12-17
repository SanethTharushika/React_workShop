import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    FiSettings,
    FiPackage,
    FiLogOut,
    FiShield,
    FiChevronDown
} from "react-icons/fi";
import api from "../utils/api.js";
import toast from "react-hot-toast";
import LogoutConfirmModal from "./LogoutConfirmModal.jsx";
import { PROFILE_UPDATED_EVENT } from "../hooks/useProfileSettings.js";
import { clearAuthState } from "../utils/auth.js";

// Desktop header menu. On mobile the bottom bar uses MobileAccountTab instead.
export default function UserData() {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [imageFailed, setImageFailed] = useState(false);

    const menuRef = useRef(null);
    const triggerRef = useRef(null);

    const navigate = useNavigate();

    // Fetch the currently logged-in user.
    // silent = true refreshes the data without showing the loading skeleton (used after a profile update).
    const fetchUser = useCallback(async (silent = false) => {
        const token = localStorage.getItem("token");

        if (!token) {
            setUser(null);
            setIsLoading(false);
            return;
        }

        if (!silent) setIsLoading(true);

        try {
            const response = await api.get("/users/me", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setUser(response.data);
            setImageFailed(false);

        } catch (error) {
            console.error("Failed to load user data:", error);

            if (error.response?.status === 401) {
                localStorage.removeItem("token");
            }

            setUser(null);

        } finally {
            setIsLoading(false);
        }
    }, []);

    // Load the user once, and refresh when the login changes or the profile is edited
    useEffect(() => {
        fetchUser();

        const handleAuthChange = () => {
            setIsMenuOpen(false);
            fetchUser();
        };

        const handleStorageChange = (event) => {
            if (event.key === "token") {
                handleAuthChange();
            }
        };

        const handleProfileUpdate = () => fetchUser(true);

        window.addEventListener("auth-changed", handleAuthChange);
        window.addEventListener("storage", handleStorageChange);
        window.addEventListener(PROFILE_UPDATED_EVENT, handleProfileUpdate);

        return () => {
            window.removeEventListener("auth-changed", handleAuthChange);
            window.removeEventListener("storage", handleStorageChange);
            window.removeEventListener(PROFILE_UPDATED_EVENT, handleProfileUpdate);
        };
    }, [fetchUser]);

    // Close the menu when clicking outside
    useEffect(() => {
        function handleOutsideClick(event) {
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target)
            ) {
                setIsMenuOpen(false);
            }
        }

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("touchstart", handleOutsideClick);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("touchstart", handleOutsideClick);
        };
    }, []);

    // Close the menu with Esc and return focus to the avatar button
    useEffect(() => {
        if (!isMenuOpen) return;

        function handleKey(event) {
            if (event.key === "Escape") {
                setIsMenuOpen(false);
                triggerRef.current?.focus();
            }
        }

        document.addEventListener("keydown", handleKey);
        return () => document.removeEventListener("keydown", handleKey);
    }, [isMenuOpen]);

    function toggleMenu() {
        setIsMenuOpen((previous) => !previous);
    }

    function closeMenu() {
        setIsMenuOpen(false);
    }

    function confirmLogout() {
        localStorage.removeItem("token");
        clearAuthState();

        setUser(null);
        setIsMenuOpen(false);
        setShowLogoutConfirm(false);

        // Tells the mobile Account tab (and any other listener) that the login changed
        window.dispatchEvent(new Event("auth-changed"));

        toast.success("Logged out successfully");

        navigate("/");
    }

    // User information
    const fullName = user
        ? `${user.firstName || ""} ${user.lastName || ""}`.trim() || "User"
        : "";

    const initials = fullName
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("");

    const isAdmin =
        user?.role?.toLowerCase() === "admin" ||
        user?.isAdmin === true;

    // Loading skeleton
    if (isLoading) {
        return (
            <div className="flex items-center gap-2" aria-label="Loading user">
                <div className="h-9 w-9 animate-pulse rounded-full bg-white/20" />
                <div className="h-3 w-20 animate-pulse rounded bg-white/20" />
            </div>
        );
    }

    // Logged-out state
    if (!user) {
        return (
            <div className="flex items-center gap-2">
                <Link
                    to="/signin"
                    className="rounded-full border border-white/70 px-5 py-2
                    text-sm font-semibold text-white transition-all duration-300
                    hover:bg-white/10 focus-visible:outline-none
                    focus-visible:ring-2 focus-visible:ring-white"
                >
                    Login
                </Link>

                <Link
                    to="/signup"
                    className="rounded-full bg-white px-5 py-2
                    text-sm font-semibold text-accent shadow-md
                    transition-all duration-300 hover:-translate-y-0.5
                    hover:shadow-lg active:scale-95
                    focus-visible:outline-none focus-visible:ring-2
                    focus-visible:ring-white"
                >
                    Register
                </Link>
            </div>
        );
    }

    return (
        <>
            <div className="relative" ref={menuRef}>

                {/* Avatar Dropdown Trigger */}
                <button
                    ref={triggerRef}
                    type="button"
                    onClick={toggleMenu}
                    aria-haspopup="menu"
                    aria-expanded={isMenuOpen}
                    aria-label={`User menu for ${fullName}`}
                    className="group flex items-center gap-2 rounded-full
                    px-2 py-1.5 text-white transition-all duration-200
                    hover:bg-white/10 focus-visible:outline-none
                    focus-visible:ring-2 focus-visible:ring-white"
                >
                    {/* Avatar */}
                    <div className="flex h-9 w-9 shrink-0 items-center
                    justify-center overflow-hidden rounded-full
                    border-2 border-white/40 bg-indigo-500
                    text-sm font-bold text-white shadow-md">

                        {user.image && !imageFailed ? (
                            <img
                                src={user.image}
                                alt={`${fullName}'s profile`}
                                className="h-full w-full object-cover"
                                onError={() => setImageFailed(true)}
                            />
                        ) : (
                            <span aria-label={`${fullName} initials`}>
                                {initials || "U"}
                            </span>
                        )}
                    </div>

                    {/* Name */}
                    <span className="max-w-32 truncate text-sm font-semibold">
                        {user.firstName || "My Account"}
                    </span>

                    <FiChevronDown
                        className={`text-white/80 transition-transform duration-200
                        ${isMenuOpen ? "rotate-180" : ""}`}
                    />
                </button>

                {/* Dropdown Menu */}
                <div
                    className={`absolute right-0 top-full z-50 mt-3 w-80
                    origin-top-right rounded-2xl border border-gray-100
                    bg-white p-2 text-gray-800 shadow-2xl
                    transition-all duration-200 ease-out
                    ${isMenuOpen
                            ? "visible translate-y-0 scale-100 opacity-100"
                            : "invisible translate-y-2 scale-95 opacity-0 pointer-events-none"
                        }`}
                    role="menu"
                    aria-label="User account menu"
                    aria-hidden={!isMenuOpen}
                >

                    {/* Menu Header */}
                    <div className="flex items-center gap-3 rounded-xl
                    bg-slate-50 p-4">

                        <div className="flex h-12 w-12 shrink-0
                        items-center justify-center overflow-hidden
                        rounded-full border-2 border-white
                        bg-indigo-500 text-lg font-bold text-white shadow">

                            {user.image && !imageFailed ? (
                                <img
                                    src={user.image}
                                    alt={`${fullName}'s profile`}
                                    className="h-full w-full object-cover"
                                    onError={() => setImageFailed(true)}
                                />
                            ) : (
                                initials || "U"
                            )}
                        </div>

                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-gray-900">
                                {fullName}
                            </p>

                            <p className="truncate text-xs text-gray-500">
                                {user.email}
                            </p>

                            {isAdmin && (
                                <span className="mt-1 inline-flex items-center
                                gap-1 rounded-full bg-indigo-100 px-2 py-0.5
                                text-[10px] font-semibold text-indigo-700">
                                    <FiShield size={11} />
                                    Administrator
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Menu Items */}
                    <div className="space-y-1 p-1">

                        <Link
                            to={isAdmin ? "/admin/settings" : "/settings"}
                            role="menuitem"
                            tabIndex={isMenuOpen ? 0 : -1}
                            onClick={closeMenu}
                            className="flex items-center gap-3 rounded-xl
                            px-3 py-3 text-sm font-medium text-gray-700
                            transition-colors hover:bg-indigo-50
                            hover:text-indigo-700 focus-visible:outline-none
                            focus-visible:bg-indigo-50 focus-visible:text-indigo-700"
                        >
                            <FiSettings size={18} />
                            Settings
                        </Link>

                        <Link
                            to="/my-orders"
                            role="menuitem"
                            tabIndex={isMenuOpen ? 0 : -1}
                            onClick={closeMenu}
                            className="flex items-center gap-3 rounded-xl
                            px-3 py-3 text-sm font-medium text-gray-700
                            transition-colors hover:bg-indigo-50
                            hover:text-indigo-700 focus-visible:outline-none
                            focus-visible:bg-indigo-50 focus-visible:text-indigo-700"
                        >
                            <FiPackage size={18} />
                            My Orders
                        </Link>

                        {isAdmin && (
                            <Link
                                to="/admin"
                                role="menuitem"
                                tabIndex={isMenuOpen ? 0 : -1}
                                onClick={closeMenu}
                                className="flex items-center gap-3 rounded-xl
                                px-3 py-3 text-sm font-medium text-gray-700
                                transition-colors hover:bg-indigo-50
                                hover:text-indigo-700 focus-visible:outline-none
                                focus-visible:bg-indigo-50 focus-visible:text-indigo-700"
                            >
                                <FiShield size={18} />
                                Admin Panel
                            </Link>
                        )}

                        <div className="my-1 border-t border-gray-100" />

                        <button
                            type="button"
                            role="menuitem"
                            tabIndex={isMenuOpen ? 0 : -1}
                            onClick={() => {
                                closeMenu();
                                setShowLogoutConfirm(true);
                            }}
                            className="flex w-full items-center gap-3
                            rounded-xl px-3 py-3 text-sm font-semibold
                            text-red-600 transition-colors hover:bg-red-50
                            focus-visible:outline-none focus-visible:bg-red-50"
                        >
                            <FiLogOut size={18} />
                            Logout
                        </button>
                    </div>
                </div>
            </div>

            {/* Logout Confirmation */}
            {showLogoutConfirm && (
                <LogoutConfirmModal
                    onCancel={() => setShowLogoutConfirm(false)}
                    onConfirm={confirmLogout}
                />
            )}
        </>
    );
}