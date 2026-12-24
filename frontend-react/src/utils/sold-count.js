// Products created before the feature have no soldCount, so they count as 0
export function getSoldCount(product) {
    const count = Number(product?.soldCount);
    return Number.isFinite(count) && count > 0 ? Math.floor(count) : 0;
}

// 128 -> "128", 1250 -> "1.2k", 1000000 -> "1M" (rounded down, never up)
export function formatSold(count) {

    if (count >= 1000000) return `${Math.floor(count / 100000) / 10}M`;
    if (count >= 1000) return `${Math.floor(count / 100) / 10}k`;

    return String(count);
}