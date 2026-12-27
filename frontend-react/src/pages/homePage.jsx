import { Route } from "react-router-dom";
import { Routes } from "react-router-dom";
import Header from "../components/header.jsx";
import ProductsPage from "./productsPage.jsx";
import OverviewPage from "./overviewPage.jsx";
import CartPage from "./cartPage.jsx";
import CheckoutPage from "./checkout.jsx";
import MyOrders from "./myOrder.jsx";
import UserSettingsPage from "./userSettingsPage.jsx";
import LandingPage from "./landingPage.jsx";
import ContactUs from "./ContactUs.jsx";
import RequireAuth from "../components/RequireAuth.jsx";
import OrderConfirmationPage from "./OrderConfirmationPage.jsx";
import Footer from "../components/Footer.jsx";
import FaqPage from "./FaqPage.jsx";
import {
    AboutPage,
    ShippingPolicyPage,
    ReturnsPolicyPage,
    PrivacyPolicyPage,
    TermsPage,
    CookiePolicyPage,
} from "./policyPages.jsx";
import ScrollToTop from "../components/ScrollToTop.jsx";

export default function HomePage() {
    return (
        <div className="w-full min-h-screen bg-primary text-secondary">

            <Header />

            <div className="min-h-[calc(100vh-100px)] w-full">

                <ScrollToTop />

                <Routes>
                    <Route path="/" element={<LandingPage />} />
                    {/* products */}
                    <Route path="/products" element={<ProductsPage />} />
                    {/* Contact us */}
                    <Route path="/contact-us" element={<ContactUs />} />
                    {/* About us */}
                    <Route path="/about-us" element={<AboutPage />} />

                    <Route path="/faq" element={<FaqPage />} />

                    <Route path="/shipping-policy" element={<ShippingPolicyPage />} />

                    <Route path="/returns-policy" element={<ReturnsPolicyPage />} />

                    <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />

                    <Route path="/terms" element={<TermsPage />} />

                    <Route path="/cookie-policy" element={<CookiePolicyPage />} />

                    <Route path="/overview/:productId" element={<OverviewPage />} />

                    <Route path="/cart" element={<RequireAuth message="Please sign in to view your cart."><CartPage /></RequireAuth>} />

                    <Route path="/checkout" element={<RequireAuth message="Please sign in to check out."><CheckoutPage /></RequireAuth>} />

                    <Route path="/my-orders" element={<RequireAuth message="Please sign in to view your orders."><MyOrders/></RequireAuth>} />

                    <Route path="/settings" element={<UserSettingsPage />} />

                    <Route
                        path="/order-confirmation/:orderId"
                        element={
                            <RequireAuth message="Please sign in to view your order.">
                                <OrderConfirmationPage />
                            </RequireAuth>
                        }
                    />

                    <Route path="/*" element={<h1>404 Not Found</h1>} />

                </Routes>
            </div>
            <Footer />
        </div>
    )
}