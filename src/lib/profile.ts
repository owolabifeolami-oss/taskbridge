export type VerificationBadge = {
    label: string;
    description: string;
};

export function getVerificationBadges(profile: {
    badges?: string[] | null;
    portfolio_urls?: string[] | null;
    skills?: string[] | null;
    completed_jobs?: number | null;
    rating_avg?: number | null;
    is_provider?: boolean | null;
}) {
    const items: VerificationBadge[] = [];
    const badgeSlugs = new Set(
        (profile.badges ?? [])
            .map((badge) => String(badge).toLowerCase())
            .filter(Boolean),
    );

    if (
        badgeSlugs.has("verified") ||
        badgeSlugs.has("identity_verified") ||
        badgeSlugs.has("business_verified") ||
        badgeSlugs.has("email_verified")
    ) {
        items.push({
            label: "Verified profile",
            description: "TaskBridge verified this professional",
        });
    }

    if ((profile.portfolio_urls?.length ?? 0) > 0) {
        items.push({
            label: "Portfolio ready",
            description: "Shows work samples and proof of quality",
        });
    }

    if ((profile.skills?.length ?? 0) >= 3) {
        items.push({
            label: "Skilled specialist",
            description: "Strong skill set and focused expertise",
        });
    }

    if ((profile.rating_avg ?? 0) >= 4.5) {
        items.push({
            label: "Top rated",
            description: "Highly rated by clients",
        });
    }

    if ((profile.completed_jobs ?? 0) >= 5) {
        items.push({
            label: "Trusted by clients",
            description: "Reliable track record and repeat work",
        });
    }

    return Array.from(
        new Map(items.map((item) => [item.label, item])).values(),
    ).slice(0, 3);
}

export function getAvailabilityStatus(profile: {
    availability_status?: string | null;
    response_time?: string | null;
    is_provider?: boolean | null;
}) {
    const status = (profile.availability_status ?? "available").toLowerCase();
    const statusLabel =
        status === "busy"
            ? "Busy"
            : status === "unavailable"
                ? "Not accepting work"
                : "Available now";

    const responseTime = profile.response_time ?? "Usually replies within 1 day";

    return {
        statusLabel,
        responseTime,
        isAvailable: status !== "busy" && status !== "unavailable",
    };
}
