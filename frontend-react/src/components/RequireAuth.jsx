import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { isLoggedIn, requireLogin } from "../utils/auth.js";

function RedirectToSignIn({ returnTo, message }) {
    const navigate = useNavigate();

    useEffect(() => {
        // replace: pressing Back on the sign in page must not bounce straight back into the guard
        requireLogin(navigate, { returnTo, message, replace: true });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return null;
}

export default function RequireAuth({ children, message = "Please sign in to continue." }) {

    const location = useLocation();

    if (!isLoggedIn()) {
        return <RedirectToSignIn returnTo={location.pathname + location.search} message={message} />;
    }

    return children;
}