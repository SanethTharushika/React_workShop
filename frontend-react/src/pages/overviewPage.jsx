import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import api from "../utils/api.js";
import LoadingScreen from "../components/loadingScreen.jsx";
import ProductImageSlideShow from "../components/productImageSlideShow.jsx";
import { getFormattedPrice } from "../utils/price-formatter.jsx";
import { addToCart } from "../utils/cart.js";
import { toast } from "react-hot-toast";
import { isLoggedIn, requireLogin, takePendingAction } from "../utils/auth.js";
import { getSoldCount, formatSold } from "../utils/sold-count.js";


function isOutOfStock(product) {
    const stock = product.stock === undefined || product.stock === null || product.stock === ""
        ? null
        : Number(product.stock);

    return (
        product.isAvailable === false ||
        product.isAvailable === "false" ||
        (stock !== null && stock <= 0)
    );
}

function buildBuyNowItem(product, quantity = 1) {
    return {
        product: {
            productId: product.productId,
            name: product.name,
            price: product.price,
            image: product.image[0],
            labelledPrice: product.labelledPrice
        },
        quantity
    };
}

export default function OverviewPage() {

    const parameters = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [product, setProduct] = useState(null);

    useEffect(() => {

        if (!parameters.productId) {
            navigate("/products");
            return;
        }

        api.get("/products/" + parameters.productId)
            .then((response) => {
                setProduct(response.data);
            })
            .catch((error) => {
                console.error("Failed to load product:", error);
                navigate("/products");
            });

    }, [navigate, parameters.productId]);

    // Back from sign in: run the action the guest tried (once)
    useEffect(() => {

        if (!product) return;

        const addAction = takePendingAction("addToCart", product.productId);

        if (addAction) {
            if (isOutOfStock(product)) {
                toast.error("Sorry, this product is out of stock.");
                return;
            }

            addToCart(product, addAction.quantity);
            toast.success("Product added to Cart");
            return;
        }

        const buyAction = takePendingAction("buyNow", product.productId);

        if (buyAction) {
            if (isOutOfStock(product)) {
                toast.error("Sorry, this product is out of stock.");
                return;
            }

            navigate("/checkout", { state: [buildBuyNowItem(product, buyAction.quantity)] });
        }
    }, [product, navigate]);

    if (product == null) {
        return <LoadingScreen />;
    }

    const stock = product.stock === undefined ||
        product.stock === null ||
        product.stock === ""
        ? null
        : Number(product.stock);

    const isUnavailable = isOutOfStock(product);

    const hasDiscount = product.labelledPrice > product.price;
    const sold = getSoldCount(product);

    // Where to come back to after signing in
    const returnTo = location.pathname + location.search;

    function handleAddToCart() {
        if (isUnavailable) return;

        if (!isLoggedIn()) {
            requireLogin(navigate, {
                returnTo,
                action: { type: "addToCart", productId: product.productId, quantity: 1 },
                message: "Please sign in to add items to your cart.",
            });
            return;
        }

        addToCart(product, 1);
        toast.success("Product added to Cart");
    }

    function handleBuyNow() {
        if (isUnavailable) return;

        if (!isLoggedIn()) {
            requireLogin(navigate, {
                returnTo,
                action: { type: "buyNow", productId: product.productId, quantity: 1 },
                message: "Please sign in to continue with your purchase.",
            });
            return;
        }

        navigate("/checkout", { state: [buildBuyNowItem(product, 1)] });
    }

    return (

        <div className="min-h-screen w-full bg-slate-50 px-4 py-8 sm:px-6 lg:px-10">

            <div className="max-w-7xl mx-auto">

                {/* Breadcrumb Navigation */}
                <div className="flex items-center gap-2 text-sm text-slate-400 mb-8">

                    <Link
                        to="/products"
                        className="hover:text-accent transition-colors"
                    >
                        Products
                    </Link>

                    <span>/</span>

                    <span className="text-slate-700 font-medium">
                        Product Overview
                    </span>

                </div>

                {/* Product Overview */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">

                    {/* Product Image Section */}
                    <div className="bg-white rounded-2xl border border-slate-100
                        shadow-sm p-4 sm:p-6 lg:p-8">

                        <div className="flex items-center justify-between mb-5">

                            <span className="text-sm font-semibold text-slate-700">
                                Product Gallery
                            </span>

                            <span className="text-xs text-slate-400">
                                Product ID: {product.productId}
                            </span>

                        </div>

                        <div className="w-full min-h-[300px] sm:min-h-[400px]
                            flex items-center justify-center">

                            <ProductImageSlideShow images={product.image} />

                        </div>

                    </div>

                    {/* Product Details Section */}
                    <div className="bg-white rounded-2xl border border-slate-100
                        shadow-sm p-6 sm:p-8">

                        {/* Brand and Model */}
                        <div className="flex flex-wrap items-center gap-2 mb-5">

                            <span className="px-3 py-1 bg-blue-50 text-accent
                                text-sm font-semibold rounded-full">
                                {product.brand}
                            </span>

                            <span className="text-sm text-slate-400">
                                {product.model}
                            </span>

                        </div>

                        {/* Product Name */}
                        <h1 className="text-2xl sm:text-3xl lg:text-4xl
                            font-bold text-slate-900 leading-tight">

                            {product.name}

                        </h1>

                        {/* Alternative Names */}
                        {Array.isArray(product.altNames) &&
                            product.altNames.length > 0 && (

                            <div className="flex flex-wrap gap-2 mt-4">

                                {product.altNames.map((altName, index) => (

                                    <span
                                        key={index}
                                        className="px-3 py-1 bg-slate-100
                                            text-slate-500 text-xs rounded-full"
                                    >
                                        {altName}
                                    </span>

                                ))}

                            </div>

                        )}

                        {/* Price Section */}
                        <div className="mt-8 p-5 bg-slate-50 rounded-xl">

                            <p className="text-sm text-slate-500 mb-3">
                                Price
                            </p>

                            <div className="flex flex-wrap items-center gap-3">

                                <span className="text-3xl font-bold text-accent">
                                    {getFormattedPrice(product.price)}
                                </span>

                                {hasDiscount && (

                                    <span className="text-lg text-slate-400
                                        line-through">
                                        {getFormattedPrice(product.labelledPrice)}
                                    </span>

                                )}

                            </div>

                            {hasDiscount && (

                                <span className="inline-block mt-3 px-3 py-1
                                    bg-green-50 text-green-600 text-xs
                                    font-semibold rounded-full">

                                    {Math.round(
                                        ((product.labelledPrice - product.price) /
                                            product.labelledPrice) * 100
                                    )}% OFF

                                </span>

                            )}

                        </div>

                        {/* Availability */}
                        <div className="flex items-center gap-2 mt-6">

                            <span className={`w-2.5 h-2.5 rounded-full ${
                                isUnavailable ? "bg-red-500" : "bg-green-500"
                            }`}></span>

                            <span className={`text-sm font-semibold ${
                                isUnavailable ? "text-red-500" : "text-green-600"
                            }`}>

                                {isUnavailable ? "Out of Stock" : "In Stock"}

                            </span>

                            {stock !== null && stock > 0 && (

                                <span className="text-xs text-slate-400">
                                    ({stock} available)
                                </span>

                            )}

                            {sold > 0 && (

                                <span className="text-xs text-slate-400">
                                    · {formatSold(sold)} sold
                                </span>

                            )}

                        </div>

                        {/* Product Description */}
                        <div className="mt-8">

                            <h2 className="text-lg font-bold text-slate-800 mb-3">
                                Product Description
                            </h2>

                            <p className="text-slate-500 text-sm sm:text-base
                                leading-7 whitespace-pre-line">

                                {product.description}

                            </p>

                        </div>

                        {/* Product Information */}
                        <div className="border-t border-slate-100 mt-8 pt-6">

                            <h2 className="text-sm font-bold text-slate-800 mb-4">
                                Product Information
                            </h2>

                            <div className="flex justify-between items-center
                                text-sm py-2">

                                <span className="text-slate-400">
                                    Product ID
                                </span>

                                <span className="text-slate-700 font-medium">
                                    {product.productId}
                                </span>

                            </div>

                            <div className="flex justify-between items-center
                                text-sm py-2">

                                <span className="text-slate-400">
                                    Brand
                                </span>

                                <span className="text-slate-700 font-medium">
                                    {product.brand}
                                </span>

                            </div>

                            <div className="flex justify-between items-center
                                text-sm py-2">

                                <span className="text-slate-400">
                                    Model
                                </span>

                                <span className="text-slate-700 font-medium">
                                    {product.model}
                                </span>

                            </div>

                        </div>

                        {/* Action Buttons */}
                        <div className="grid grid-cols-1 sm:grid-cols-2
                            gap-4 mt-8">

                            <button
                                type="button"
                                disabled={isUnavailable}
                                onClick={handleAddToCart}
                                className="w-full py-3.5 px-5 bg-accent
                                    text-white rounded-xl font-bold
                                    shadow-md shadow-accent/20
                                    hover:opacity-90 hover:shadow-lg
                                    transition-all duration-300
                                    disabled:opacity-50 disabled:cursor-not-allowed
                                    disabled:shadow-none"
                            >

                                Add to Cart

                            </button>

                            <button
                                type="button"
                                disabled={isUnavailable}
                                onClick={handleBuyNow}
                                className={`w-full py-3.5 px-5 rounded-xl
                                    font-bold text-center border-2
                                    transition-all duration-300 ${
                                        isUnavailable
                                            ? "border-slate-200 text-slate-400 cursor-not-allowed"
                                            : "border-slate-200 text-slate-700 hover:border-accent hover:text-accent"
                                    }`}
                            >

                                Buy Now

                            </button>

                        </div>

                    </div>

                </div>

                {/* Bottom Navigation */}
                <div className="mt-8">

                    <Link
                        to="/products"
                        className="inline-flex items-center gap-2
                            text-accent font-semibold
                            hover:gap-3 transition-all duration-200"
                    >

                        <span>←</span>
                        Back to Products

                    </Link>

                </div>

            </div>

        </div>

    );

}