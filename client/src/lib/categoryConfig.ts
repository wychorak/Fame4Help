import { 
  Gamepad2, Palette, Sparkles, Zap, MapPin, Music, 
  UtensilsCrossed, Popcorn, Book, Dumbbell 
} from "lucide-react";

export const CATEGORY_CONFIG = {
  "Gaming": {
    color: "#EC4899",
    lightBg: "bg-pink-50",
    badge: "bg-pink-100 text-pink-700",
    gradient: "from-pink-50 to-pink-100",
    icon: Gamepad2,
    hex: "#EC4899"
  },
  "Moda": {
    color: "#A855F7",
    lightBg: "bg-purple-50",
    badge: "bg-purple-100 text-purple-700",
    gradient: "from-purple-50 to-purple-100",
    icon: Palette,
    hex: "#A855F7"
  },
  "Uroda": {
    color: "#F472B6",
    lightBg: "bg-pink-50",
    badge: "bg-pink-100 text-pink-600",
    gradient: "from-pink-50 to-pink-100",
    icon: Sparkles,
    hex: "#F472B6"
  },
  "Technologia": {
    color: "#3B82F6",
    lightBg: "bg-blue-50",
    badge: "bg-blue-100 text-blue-700",
    gradient: "from-blue-50 to-blue-100",
    icon: Zap,
    hex: "#3B82F6"
  },
  "Tech": {
    color: "#3B82F6",
    lightBg: "bg-blue-50",
    badge: "bg-blue-100 text-blue-700",
    gradient: "from-blue-50 to-blue-100",
    icon: Zap,
    hex: "#3B82F6"
  },
  "Sport": {
    color: "#F97316",
    lightBg: "bg-orange-50",
    badge: "bg-orange-100 text-orange-700",
    gradient: "from-orange-50 to-orange-100",
    icon: Dumbbell,
    hex: "#F97316"
  },
  "Zdrowie": {
    color: "#10B981",
    lightBg: "bg-green-50",
    badge: "bg-green-100 text-green-700",
    gradient: "from-green-50 to-green-100",
    icon: Sparkles,
    hex: "#10B981"
  },
  "Lifestyle": {
    color: "#FBBF24",
    lightBg: "bg-amber-50",
    badge: "bg-amber-100 text-amber-700",
    gradient: "from-amber-50 to-amber-100",
    icon: Sparkles,
    hex: "#FBBF24"
  },
  "Podróże": {
    color: "#06B6D4",
    lightBg: "bg-cyan-50",
    badge: "bg-cyan-100 text-cyan-700",
    gradient: "from-cyan-50 to-cyan-100",
    icon: MapPin,
    hex: "#06B6D4"
  },
  "Muzyka": {
    color: "#8B5CF6",
    lightBg: "bg-violet-50",
    badge: "bg-violet-100 text-violet-700",
    gradient: "from-violet-50 to-violet-100",
    icon: Music,
    hex: "#8B5CF6"
  },
  "Jedzenie": {
    color: "#D97706",
    lightBg: "bg-amber-50",
    badge: "bg-amber-100 text-amber-700",
    gradient: "from-amber-50 to-amber-100",
    icon: UtensilsCrossed,
    hex: "#D97706"
  },
  "Rozrywka": {
    color: "#F43F5E",
    lightBg: "bg-rose-50",
    badge: "bg-rose-100 text-rose-700",
    gradient: "from-rose-50 to-rose-100",
    icon: Popcorn,
    hex: "#F43F5E"
  },
  "Edukacja": {
    color: "#14B8A6",
    lightBg: "bg-teal-50",
    badge: "bg-teal-100 text-teal-700",
    gradient: "from-teal-50 to-teal-100",
    icon: Book,
    hex: "#14B8A6"
  }
};

export const getCategoryConfig = (category: string) => {
  return CATEGORY_CONFIG[category as keyof typeof CATEGORY_CONFIG] || CATEGORY_CONFIG["Gaming"];
};
