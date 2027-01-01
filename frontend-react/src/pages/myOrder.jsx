import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FiAlertCircle, FiPackage } from "react-icons/fi";
import api from "../utils/api.js";
import { isLoggedIn, requireLogin } from "../utils/auth.js";
import { getFormattedPrice } from "../utils/price-formatter.jsx";
import AdminOrderDataModel from "../components/orderDataModel.jsx";
import StatusBadge, { orderStatusTone } from "../components/admin/StatusBadge.jsx";
import Pagination from "../components/admin/Pagination.jsx";
import TableSkeleton, { CardSkeleton } from "../components/admin/TableSkeleton.jsx";
import EmptyState from "../components/admin/EmptyState.jsx";
import ProductSearchBar from "../components/ProductSearchBar.jsx";

const FALLBACK_IMAGE = "/default-product-1.png";
const ORDER_STATUSES = ["pending", "processing", "shipped", "delivered"];

function formatDate(value) {
    if (!value) return "N/A";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "N/A";

    return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

// The status, date and customer details live on the items of the order
function describe(order) {
    const items = Array.isArray(order.items) ? order.items : [];
    const first = items[0] || {};

    return {
        items,
        status: first.status || "",
        date: first.date,
        itemCount: items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0),
        mainName: first.product?.name || "",
        extra: Math.max(0, items.length - 1),
    };
}

function paymentTone(status) {
    const s = String(status || "").toLowerCase();

    if (s.includes("unpaid")) return "amber";
    if (s.includes("paid") || s.includes("complete") || s.includes("success")) return "green";
    if (s.includes("fail") || s.includes("refund")) return "red";
    if (s.includes("pending") || s.includes("await")) return "amber";

    return "gray";
}

function OrderStatus({ status }) {
    if (!status) return <StatusBadge tone="gray">N/A</StatusBadge>;

    return (
        <StatusBadge tone={orderStatusTone(status)}>
            <span className="capitalize">{status}</span>
        </StatusBadge>
    );
}

function PaymentCell({ order }) {

    if (!order.paymentMethod && !order.paymentStatus) {
        return <span className="text-slate-400">—</span>;
    }

    return (
        <div className="space-y-1">
            {order.paymentMethod && (
                <p className="text-sm font-medium capitalize text-slate-700">{order.paymentMethod}</p>
            )}
            {order.paymentStatus && (
                <StatusBadge tone={paymentTone(order.paymentStatus)}>
                    <span className="capitalize">{order.paymentStatus}</span>
                </StatusBadge>
            )}
        </div>
    );
}

/* One product picture, with a fallback if it is missing or fails to load */
function Thumb({ product }) {
    const [failed, setFailed] = useState(false);
    const src = Array.isArray(product?.image) ? product.image[0] : product?.image;

    return (
        <img
            src={failed ? FALLBACK_IMAGE : src || FALLBACK_IMAGE}
            alt=""
            loading="lazy"
            onError={() => setFailed(true)}
            className="h-12 w-12 rounded-lg border-2 border-white bg-slate-100 object-cover"
        />
    );
}

/* Up to three overlapping pictures, then "+N" */
function Thumbs({ items }) {
    const shown = items.slice(0, 3);
    const more = items.length - shown.length;

    return (
        <div className="flex shrink-0 items-center -space-x-3">
            {shown.map((item, index) => (
                <Thumb key={index} product={item.product} />
            ))}

            {more > 0 && (
                <span className="flex h-12 w-12 items-center justify-center rounded-lg border-2 border-white bg-slate-200 text-xs font-bold text-slate-600">
                    +{more}
                </span>
            )}
        </div>
    );
}

function ItemsText({ info }) {
    return (
        <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-800">
                {info.mainName || "Order items"}
                {info.extra > 0 && ` + ${info.extra} more`}
            </p>
            <p className="text-xs text-slate-500">
                {info.itemCount} {info.itemCount === 1 ? "item" : "items"}
            </p>
        </div>
    );
}

export default function MyOrdersPage() {

    const [orders, setOrders] = useState([]);
    const [totalOrders, setTotalOrders] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [search, setSearch] = useState("");
    const [appliedSearch, setAppliedSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    // initialLoad: first load (skeleton). fetching: any load (dims the list while changing pages)
    const [initialLoad, setInitialLoad] = useState(true);

    useEffect(() => {
        const timeout = setTimeout(() => {
            const nextSearch = search.trim();

            if (nextSearch !== appliedSearch) {
                setPageNumber(1);
                setAppliedSearch(nextSearch);
            }
        }, 300);

        return () => clearTimeout(timeout);
    }, [search, appliedSearch]);

    const [fetching, setFetching] = useState(true);
    const [loadError, setLoadError] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {

        function goToSignIn(message) {
            requireLogin(navigate, { returnTo: "/my-orders", message, replace: true });
        }

        if (!isLoggedIn()) {
            goToSignIn("Please sign in to view your orders.");
            return;
        }

        const controller = new AbortController();
        const token = localStorage.getItem("token");
        let redirected = false;

        setFetching(true);
        setLoadError(false);

        api.get(`/orders/${pageNumber}/${pageSize}`, {
            headers: {
                Authorization: `Bearer ${token}`
            },
            params: {
                search: appliedSearch,
                status: statusFilter
            },
            signal: controller.signal
        })
            .then((response) => {
                setOrders(response.data.orders || []);
                setTotalOrders(response.data.totalOrders || 0);
                setTotalPages(response.data.totalPages || 1);
            })
            .catch((error) => {

                if (error?.code === "ERR_CANCELED") return;

                if (error?.response?.status === 401) {
                    redirected = true;
                    localStorage.removeItem("token");
                    goToSignIn("Your session has expired. Please sign in again.");
                    return;
                }

                console.error("Failed to load orders:", error);
                toast.error(error?.response?.data?.message || "Failed to load your orders");

                setOrders([]);
                setTotalOrders(0);
                setTotalPages(1);
                setLoadError(true);
            })
            .finally(() => {
                if (redirected || controller.signal.aborted) return;

                setFetching(false);
                setInitialLoad(false);
            });

        return () => controller.abort();

    }, [navigate, pageNumber, pageSize, refreshTrigger, appliedSearch, statusFilter]);

    function refresh() {
        setRefreshTrigger((value) => value + 1);
    }

    // The Payment column only appears once orders carry payment data
    const showPayment = orders.some((order) => order.paymentMethod || order.paymentStatus);

    const headings = ["Order", "Date", "Total", ...(showPayment ? ["Payment"] : []), "Status", "Actions"];

    const filtersActive = appliedSearch !== "" || statusFilter !== "All";
    const noOrders = !initialLoad && !loadError && orders.length === 0 && !filtersActive;
    const noMatches = !initialLoad && !loadError && orders.length === 0 && filtersActive;

    function clearFilters() {
        setSearch("");
        setAppliedSearch("");
        setStatusFilter("All");
        setPageNumber(1);
    }

    const clearFiltersButton = (
        <button
            type="button"
            onClick={clearFilters}
            className="rounded-lg bg-accent px-5 py-2 text-sm font-medium text-white transition-all
                   duration-200 hover:brightness-110 active:scale-95"
        >
            Clear search and filters
        </button>
    );

    const browseButton = (
        <Link
            to="/products"
            className="rounded-lg bg-accent px-6 py-2.5 text-sm font-medium text-white transition-all duration-200
                       hover:brightness-110 active:scale-95"
        >
            Browse products
        </Link>
    );

    const renderDetails = (order) => (
        <AdminOrderDataModel isAdmin={false} order={order} refresh={refresh} label="View details" />
    );

    return (
        <div className="flex min-h-[calc(100vh-100px)] w-full flex-col bg-slate-50 px-4 pb-28 pt-8 sm:px-6 lg:px-10 lg:pb-5">
            <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col">

                {/* Heading */}
                <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-accent">My Orders</h1>
                        <p className="mt-2 text-sm text-slate-600">Track your purchases and view their details.</p>
                    </div>

                    {totalOrders > 0 && (
                        <span className="self-start rounded-full bg-blue-50 px-4 py-1.5 text-sm font-semibold text-accent sm:self-auto">
                            {totalOrders} {totalOrders === 1 ? "order" : "orders"}
                        </span>
                    )}
                </div>

                <div className="mb-5 flex flex-row items-center gap-2 md:gap-3">
                    <div className="min-w-0 flex-1">
                        <ProductSearchBar
                            value={search}
                            onChange={setSearch}
                            onSearch={() => {
                                setPageNumber(1);
                                setAppliedSearch(search.trim());
                            }}
                            onClear={() => {
                                setSearch("");
                                setAppliedSearch("");
                                setPageNumber(1);
                            }}
                            searching={fetching}
                            placeholder="Search by order reference..."
                            label="Search orders"
                        />
                    </div>

                    <select
                        aria-label="Filter orders by status"
                        value={statusFilter}
                        onChange={(event) => {
                            setStatusFilter(event.target.value);
                            setPageNumber(1);
                        }}
                        className="h-[58px] w-32 shrink-0 rounded-full border border-gray-200
                   bg-white px-3 text-xs capitalize text-slate-700 shadow-md
                   outline-none transition focus:border-accent
                   focus:ring-4 focus:ring-blue-100
                   sm:w-36 sm:text-sm md:w-52"
                    >
                        <option value="All">All statuses</option>
                        {ORDER_STATUSES.map((status) => (
                            <option key={status} value={status}>
                                {status}
                            </option>
                        ))}
                    </select>
                </div>


                {loadError ? (

                    <div className="flex flex-col items-center gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
                        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-3xl text-red-500">
                            <FiAlertCircle />
                        </span>
                        <h2 className="text-xl font-bold text-slate-900">We couldn't load your orders</h2>
                        <p className="max-w-sm text-sm text-slate-500">
                            Please check your connection and try again. Your orders are safe.
                        </p>
                        <button
                            type="button"
                            onClick={refresh}
                            className="rounded-lg bg-accent px-6 py-2.5 text-sm font-medium text-white transition-all
                                       duration-200 hover:brightness-110 active:scale-95"
                        >
                            Try again
                        </button>
                    </div>

                ) : (
                    <>
                        {/* ---------- Desktop table ---------- */}
                        <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
                            <table className="w-full text-left text-sm">

                                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                    <tr>
                                        {headings.map((heading) => (
                                            <th key={heading} className="px-4 py-3 font-semibold">
                                                {heading}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>

                                <tbody className={`transition-opacity duration-200 ${fetching && !initialLoad ? "opacity-50" : "opacity-100"}`}>

                                    {initialLoad && <TableSkeleton rows={5} columns={headings.length} />}

                                    {!initialLoad && orders.map((order) => {

                                        const info = describe(order);

                                        return (
                                            <tr
                                                key={order._id || order.orderId}
                                                className="border-t border-slate-100 transition-colors duration-200 hover:bg-blue-50/40"
                                            >
                                                <td className="px-4 py-4">
                                                    <div className="flex items-center gap-4">
                                                        <Thumbs items={info.items} />
                                                        <div className="min-w-0">
                                                            <p className="font-bold text-slate-900">{order.orderId}</p>
                                                            <ItemsText info={info} />
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                                                    {formatDate(info.date)}
                                                </td>

                                                <td className="whitespace-nowrap px-4 py-4 font-bold text-slate-900">
                                                    {getFormattedPrice(order.totalAmount)}
                                                </td>

                                                {showPayment && (
                                                    <td className="px-4 py-4"><PaymentCell order={order} /></td>
                                                )}

                                                <td className="px-4 py-4"><OrderStatus status={info.status} /></td>

                                                <td className="px-4 py-4">{renderDetails(order)}</td>
                                            </tr>
                                        );
                                    })}

                                </tbody>
                            </table>

                            {noOrders && (
                                <EmptyState
                                    icon={<FiPackage />}
                                    title="You haven't placed any orders yet"
                                    message="When you place an order, it will show up here so you can follow it."
                                    action={browseButton}
                                />
                            )}
                            {noMatches && (
                                <EmptyState
                                    icon={<FiPackage />}
                                    title="No matching orders"
                                    message="Try a different order reference or status."
                                    action={clearFiltersButton}
                                />
                            )}
                        </div>

                        {/* ---------- Mobile cards ---------- */}
                        <div className="md:hidden">

                            {initialLoad && <CardSkeleton count={3} />}

                            {!initialLoad && (
                                <div className={`space-y-4 transition-opacity duration-200 ${fetching ? "opacity-50" : "opacity-100"}`}>

                                    {orders.map((order) => {

                                        const info = describe(order);

                                        return (
                                            <div
                                                key={order._id || order.orderId}
                                                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow duration-200 hover:shadow-md"
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="min-w-0">
                                                        <p className="font-bold text-slate-900">{order.orderId}</p>
                                                        <p className="text-xs text-slate-500">{formatDate(info.date)}</p>
                                                    </div>
                                                    <OrderStatus status={info.status} />
                                                </div>

                                                <div className="mt-4 flex items-center gap-4">
                                                    <Thumbs items={info.items} />
                                                    <ItemsText info={info} />
                                                </div>

                                                {showPayment && (
                                                    <div className="mt-3">
                                                        <PaymentCell order={order} />
                                                    </div>
                                                )}

                                                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                                                    <div>
                                                        <p className="text-xs text-slate-400">Total</p>
                                                        <p className="font-bold text-slate-900">{getFormattedPrice(order.totalAmount)}</p>
                                                    </div>
                                                    {renderDetails(order)}
                                                </div>
                                            </div>
                                        );
                                    })}

                                    {noOrders && (
                                        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                                            <EmptyState
                                                icon={<FiPackage />}
                                                title="You haven't placed any orders yet"
                                                message="When you place an order, it will show up here so you can follow it."
                                                action={browseButton}
                                            />
                                        </div>
                                    )}
                                    {noMatches && (
                                        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                                            <EmptyState
                                                icon={<FiPackage />}
                                                title="No matching orders"
                                                message="Try a different order reference or status."
                                                action={clearFiltersButton}
                                            />
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Pagination (under the list, not floating) */}
                        {!initialLoad && totalOrders > 0 && (
                            <div className="mt-auto pt-4">
                                <Pagination
                                    pageNumber={pageNumber}
                                    pageSize={pageSize}
                                    totalItems={totalOrders}
                                    totalPages={totalPages}
                                    onPageChange={setPageNumber}
                                    onPageSizeChange={(size) => {
                                        setPageSize(size);
                                        setPageNumber(1);
                                    }}
                                    pageSizeOptions={[5, 10, 20]}
                                />
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}