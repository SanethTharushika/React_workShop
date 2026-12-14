// Login helpers shared by every page that needs an account.
// The browser-side token check is only for a better experience: the backend is what really protects the data.

const TOKEN_KEY = "token";
const REDIRECT_KEY = "authRedirect"; // where to go after login, plus a message and the action to repeat
const PENDING_KEY = "pendingAction"; // the action to run once after coming back
const MAX_AGE = 10 * 60 * 1000;      // saved redirects and actions expire after 10 minutes
const ACTION_TYPES = ["addToCart", "buyNow"];
const AUTH_PATHS = ["/signin", "/signup", "/forget-password"];

/* ---------- session storage helpers (never throw) ---------- */

function readJson(key) {
    try {
        const raw = sessionStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

function writeJson(key, value) {
    try {
        sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
        // storage unavailable: the flow still works, it just can't return to the page
    }
}

function removeKey(key) {
    try {
        sessionStorage.removeItem(key);
    } catch {
        // ignore
    }
}

// Reads a record and drops it if it is too old
function readFresh(key) {
    const record = readJson(key);

    if (!record) return null;

    if (typeof record.createdAt !== "number" || Date.now() - record.createdAt > MAX_AGE) {
        removeKey(key);
        return null;
    }

    return record;
}

/* ---------- token ---------- */

function readPayload(token) {
    try {
        const part = token.split(".")[1];
        if (!part) return null;

        const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
        const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");

        // decodeURIComponent keeps names written in Sinhala or Tamil readable
        const json = decodeURIComponent(
            atob(padded)
                .split("")
                .map((c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0"))
                .join("")
        );

        return JSON.parse(json);
    } catch {
        return null;
    }
}

// A missing, unreadable or expired token counts as logged out (and an invalid one is removed)
export function isLoggedIn() {
    const token = localStorage.getItem(TOKEN_KEY);

    if (!token) return false;

    const payload = readPayload(token);

    if (!payload || (payload.exp && payload.exp * 1000 <= Date.now())) {
        localStorage.removeItem(TOKEN_KEY);
        return false;
    }

    return true;
}

/* ---------- return path (internal paths only) ---------- */

export function safeReturnPath(path, fallback = "/") {

    if (typeof path !== "string") return fallback;

    // Must be a path on this site: not "//evil.com", not "https://...", not a backslash trick
    if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return fallback;

    // No control characters
    if ([...path].some((char) => char.charCodeAt(0) < 32)) return fallback;

    // Never send someone back to a sign in page (it would loop)
    if (AUTH_PATHS.some((p) => path === p || path.startsWith(p + "/") || path.startsWith(p + "?"))) {
        return fallback;
    }

    try {
        if (new URL(path, window.location.origin).origin !== window.location.origin) return fallback;
    } catch {
        return fallback;
    }

    return path;
}

/* ---------- the action to repeat after login ---------- */

// Only a small, known shape is ever stored: type, product ID and quantity
function cleanAction(action) {

    if (!action || !ACTION_TYPES.includes(action.type)) return null;

    const productId = String(action.productId ?? "").trim();
    const quantity = Math.floor(Number(action.quantity ?? 1));

    if (!productId || productId.length > 100) return null;
    if (!Number.isFinite(quantity) || quantity < 1 || quantity > 99) return null;

    return { type: action.type, productId, quantity };
}

export function savePendingAction(action) {
    const clean = cleanAction(action);

    if (clean) writeJson(PENDING_KEY, { ...clean, createdAt: Date.now() });
}

// Returns the saved action once and removes it, so it can never run twice.
// A product page calls this with its own type and product ID, and leaves other actions alone.
export function takePendingAction(type, productId) {

    const record = readFresh(PENDING_KEY);

    if (!record) return null;

    const action = cleanAction(record);

    if (!action) {
        removeKey(PENDING_KEY);
        return null;
    }

    if (action.type !== type) return null;
    if (productId !== undefined && action.productId !== String(productId)) return null;

    removeKey(PENDING_KEY);
    return action;
}

/* ---------- sending a guest to sign in, and bringing them back ---------- */

export function saveAuthRedirect({ returnTo, action, message } = {}) {
    writeJson(REDIRECT_KEY, {
        returnTo: safeReturnPath(returnTo),
        action: cleanAction(action),
        message: typeof message === "string" ? message.slice(0, 120) : "",
        createdAt: Date.now(),
    });
}

export function readAuthRedirect() {

    const record = readFresh(REDIRECT_KEY);

    if (!record) return null;

    return {
        returnTo: safeReturnPath(record.returnTo),
        action: cleanAction(record.action),
        message: typeof record.message === "string" ? record.message : "",
    };
}

// The sign in page shows this message once (it stays hidden when moving between sign in and sign up)
export function takeAuthMessage() {

    const record = readFresh(REDIRECT_KEY);

    if (!record?.message) return "";

    writeJson(REDIRECT_KEY, { ...record, message: "" });
    return String(record.message);
}

export function clearAuthRedirect() {
    removeKey(REDIRECT_KEY);
}

// Call this from the guest-facing buttons and route guards
export function requireLogin(navigate, { returnTo, action, message = "Please sign in to continue.", replace = false } = {}) {
    saveAuthRedirect({ returnTo, action, message });
    navigate("/signin", { replace });
}

// Call this after a successful login (email, Google or after registering and signing in)
export function finishLogin(navigate, { isAdmin = false, fallback } = {}) {

    const redirect = readAuthRedirect();
    clearAuthRedirect();

    if (redirect) {
        // The page we return to runs this action once
        if (redirect.action) savePendingAction(redirect.action);

        navigate(redirect.returnTo, { replace: true });
        return;
    }

    navigate(fallback ?? (isAdmin ? "/admin" : "/"), { replace: true });
}

// Call this on logout, so nothing saved can run for the next person
export function clearAuthState() {
    clearAuthRedirect();
    removeKey(PENDING_KEY);
}