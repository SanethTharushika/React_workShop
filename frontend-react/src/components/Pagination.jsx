import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

/* Builds the list of page buttons, e.g. [1, "...", 4, 5, 6, "...", 10] */
function getPageNumbers(current, total) {
    // Few pages: show them all
    if (total <= 7) {
        return Array.from({ length: total }, (_, i) => i + 1);
    }

    const pages = [1];
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    if (start > 2) pages.push("start-ellipsis");

    for (let i = start; i <= end; i++) pages.push(i);

    if (end < total - 1) pages.push("end-ellipsis");

    pages.push(total);
    return pages;
}

export default function Pagination({ currentPage, totalPages, onPageChange }) {

    // Nothing to paginate
    if (totalPages <= 1) return null;

    const pages = getPageNumbers(currentPage, totalPages);

    const navButtonClass =
        "inline-flex h-10 items-center justify-center gap-1 rounded-full border border-gray-200 bg-white " +
        "px-3 text-sm font-medium text-gray-700 shadow-sm transition-all duration-200 " +
        "hover:border-accent hover:text-accent hover:shadow-md active:scale-95 " +
        "disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-gray-200 " +
        "disabled:hover:text-gray-700 disabled:hover:shadow-sm disabled:active:scale-100 sm:px-4";

    return (
        <nav
            aria-label="Pagination"
            className="mt-10 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2"
        >
            {/* Previous */}
            <button
                type="button"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                aria-label="Previous page"
                className={navButtonClass}
            >
                <FiChevronLeft />
                <span className="hidden sm:inline">Previous</span>
            </button>

            {/* Page numbers */}
            {pages.map((page) =>
                typeof page === "string" ? (
                    <span
                        key={page}
                        className="flex h-10 w-6 items-end justify-center pb-2 text-gray-400 sm:w-8"
                    >
                        …
                    </span>
                ) : (
                    <button
                        key={page}
                        type="button"
                        onClick={() => onPageChange(page)}
                        aria-label={`Page ${page}`}
                        aria-current={page === currentPage ? "page" : undefined}
                        className={`h-10 min-w-10 rounded-full px-3 text-sm font-semibold transition-all duration-200 active:scale-95
                            ${page === currentPage
                                ? "bg-accent text-white shadow-md"
                                : "border border-gray-200 bg-white text-gray-700 shadow-sm hover:border-accent hover:text-accent hover:shadow-md"
                            }`}
                    >
                        {page}
                    </button>
                )
            )}

            {/* Next */}
            <button
                type="button"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                aria-label="Next page"
                className={navButtonClass}
            >
                <span className="hidden sm:inline">Next</span>
                <FiChevronRight />
            </button>
        </nav>
    );
}