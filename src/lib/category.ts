import {
    Hammer, Laptop, Palette, PenTool, Sparkles, Truck, Zap, Wrench,
    Leaf, Camera, GraduationCap, Megaphone, Briefcase,
    type LucideIcon,
} from "lucide-react";

export const CATEGORY_ICONS: Record<string, LucideIcon> = {
    Hammer, Laptop, Palette, PenTool, Sparkles, Truck, Zap, Wrench,
    Leaf, Camera, GraduationCap, Megaphone,
};

export function categoryIcon(name?: string | null): LucideIcon {
    if (!name) return Briefcase;
    return CATEGORY_ICONS[name] ?? Briefcase;
}

export const CATEGORY_TINT: Record<string, string> = {
    blue: "from-blue-500/15 to-blue-500/0 text-blue-600",
    purple: "from-violet-500/15 to-violet-500/0 text-violet-600",
    pink: "from-pink-500/15 to-pink-500/0 text-pink-600",
    emerald: "from-emerald-500/15 to-emerald-500/0 text-emerald-600",
    cyan: "from-cyan-500/15 to-cyan-500/0 text-cyan-600",
    orange: "from-orange-500/15 to-orange-500/0 text-orange-600",
    amber: "from-amber-500/15 to-amber-500/0 text-amber-600",
    sky: "from-sky-500/15 to-sky-500/0 text-sky-600",
    green: "from-green-500/15 to-green-500/0 text-green-600",
    rose: "from-rose-500/15 to-rose-500/0 text-rose-600",
    indigo: "from-indigo-500/15 to-indigo-500/0 text-indigo-600",
    violet: "from-violet-500/15 to-violet-500/0 text-violet-600",
};

export function categoryTint(color?: string | null) {
    if (!color) return CATEGORY_TINT.indigo;
    return CATEGORY_TINT[color] ?? CATEGORY_TINT.indigo;
}
