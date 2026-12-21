import './App.css'
import { useEffect, useState } from 'react'
import HomePage from './pages/homePage'
import LoginPage from './pages/loginPage'
import RegisterPage from './pages/registerPage'
import AdminPage from './pages/adminPage'
import AboutUs from "./pages/AboutUs";

import { Routes, Route, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { GoogleOAuthProvider } from '@react-oauth/google';
import ForgetPasswordPage from './pages/forgetPasswordPage'
import ScrollToTop from './components/ScrollToTop'

// Pages that don't render the customer header and bottom navigation bar
const NO_BOTTOM_BAR_PATHS = ["/signin", "/signup", "/forget-password", "/admin"];

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);

  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = (e) => setMatches(e.matches);

    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [query]);

  return matches;
}

function App() {

  const { pathname } = useLocation();
  const isMobile = useMediaQuery("(max-width: 1023px)");

  // Keep toasts clear of the fixed UI at the bottom of the screen
  const hasBottomBar =
    isMobile && !NO_BOTTOM_BAR_PATHS.some((path) => pathname.startsWith(path));

  let bottomOffset = 16;

  if (hasBottomBar) {
    // 80px bottom navigation bar + a gap (and the phone's safe area)
    bottomOffset = "calc(96px + env(safe-area-inset-bottom))";
  } else if (pathname === "/admin/products") {
    // floating "Add product" button (56px + 24px from the edge)
    bottomOffset = 96;
  }

  return (

    <GoogleOAuthProvider clientId="1096830050116-bhcg9vceg4mkod3egkospq5hgclj0jbq.apps.googleusercontent.com">
    <div className="w-full h-full bg-white">

      <Toaster
        position="bottom-right"
        containerStyle={{ bottom: bottomOffset }}
      />

      <ScrollToTop />

    <Routes>
      <Route path="/*" element={<HomePage />} />
      <Route path="/signin" element={<LoginPage />} />
      <Route path="/signup" element={<RegisterPage />} />
      <Route path="/forget-password" element={<ForgetPasswordPage />} />
      <Route path="/admin/*" element={<AdminPage />} />
      <Route path="/about" element={<AboutUs />} />
      
      
    </Routes> 
    </div>
    </GoogleOAuthProvider>
  )
}

export default App