export function formatCurrency(n?: number | null) {
    if (n == null) return "—";
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
}

export function formatBudget(min?: number | null, max?: number | null, type?: string | null) {
    const suffix = type === "hourly" ? "/hr" : "";
    if (min != null && max != null && min !== max) return `${formatCurrency(min)} – ${formatCurrency(max)}${suffix}`;
    if (max != null) return `${formatCurrency(max)}${suffix}`;
    if (min != null) return `${formatCurrency(min)}${suffix}`;
    return "Open budget";
}

export function timeAgo(iso: string) {
    const d = new Date(iso).getTime();
    const diff = (Date.now() - d) / 1000;
    if (diff < 60) return "just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 2592000) return `${Math.floor(diff / 86400)}d ago`;
    return new Date(iso).toLocaleDateString();
}

export function initials(name?: string | null) {
    if (!name) return "??";
    return name.split(" ").map((s) => s[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
}
