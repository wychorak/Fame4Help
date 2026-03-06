import { useState } from "react";
import { motion } from "framer-motion";
import { BottomNav } from "@/components/BottomNav";
import { Filter, Star, Heart, Share2, MapPin, Tag } from "lucide-react";
import { useLocation } from "wouter";

// Mock Data
const MOCK_OFFERS = [
  {
    id: 1,
    brand: "GamerGear PL",
    avatar: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=150&h=150&fit=crop",
    title: "Recenzja nowej klawiatury mechanicznej",
    description: "Szukamy twórcy gamingowego do recenzji naszej najnowszej klawiatury mechanicznej z przełącznikami Red. Zależy nam na video na YouTube i TikToku.",
    type: "Barter + Prowizja",
    value: "Klawiatura (wartość 599 zł) + 15% z kodu zniżkowego",
    categories: ["Gaming", "Tech"],
    requirements: "Min. 10k subskrypcji na YT",
    timeAgo: "2 godz. temu",
  },
  {
    id: 2,
    brand: "FitLife Supplements",
    avatar: "https://images.unsplash.com/photo-1593013820725-ca0b606fa70f?w=150&h=150&fit=crop",
    title: "Ambasador marki odżywek premium",
    description: "Nawiążemy stałą współpracę z trenerem personalnym lub osobą aktywną fizycznie. Wymagane 2 posty i 4 instastory w miesiącu.",
    type: "Płatne",
    value: "1500 zł / miesiąc + zapas odżywek",
    categories: ["Sport", "Zdrowie"],
    requirements: "Zaangażowana społeczność, profil o tematyce fitness",
    timeAgo: "5 godz. temu",
  },
  {
    id: 3,
    brand: "Urban Style Boutique",
    avatar: "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=150&h=150&fit=crop",
    title: "Promocja nowej kolekcji jesiennej",
    description: "Szukamy modowych influencerek do stworzenia rolki (TikTok/Reels) prezentującej 3 outfity z naszej nowej kolekcji.",
    type: "Barter",
    value: "Ubrania o wartości 800 zł do wyboru",
    categories: ["Moda", "Lifestyle"],
    requirements: "Estetyczny profil, min. 5k followersów",
    timeAgo: "1 dzień temu",
  }
];

const CATEGORY_COLORS: Record<string, string> = {
  "Gaming": "bg-pink-100 text-pink-700",
  "Tech": "bg-blue-100 text-blue-700",
  "Sport": "bg-orange-100 text-orange-700",
  "Zdrowie": "bg-green-100 text-green-700",
  "Moda": "bg-purple-100 text-purple-700",
  "Lifestyle": "bg-yellow-100 text-yellow-700"
};

export default function Home() {
  const [, setLocation] = useLocation();
  const [activeFilter, setActiveFilter] = useState("Wszystkie");

  const filters = ["Wszystkie", "Płatne", "Barter", "Gaming", "Moda"];

  return (
    <div className="flex flex-col h-full w-full bg-[#F8F9FA] relative">
      {/* Header */}
      <div className="pt-4 pb-3 px-5 flex items-center justify-between sticky top-0 bg-[#F8F9FA]/90 backdrop-blur-xl z-10 border-b border-gray-100/50">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Odkrywaj</h1>
          <p className="text-xs font-medium text-gray-500">Najnowsze współprace</p>
        </div>
        <div className="flex gap-2">
          {/* Minimal Support Button */}
          <button 
            onClick={() => setLocation('/support')}
            className="w-10 h-10 bg-red-50 shadow-sm rounded-full flex items-center justify-center border border-red-100 hover:bg-red-100 transition-colors"
          >
            <Heart className="w-5 h-5 text-red-500 fill-red-500/20" />
          </button>
          
          <button className="w-10 h-10 bg-white shadow-sm rounded-full flex items-center justify-center border border-gray-100 hover:bg-gray-50 transition-colors relative">
            <Filter className="w-5 h-5 text-gray-700" />
            <span className="absolute top-2 right-2.5 w-2 h-2 bg-primary rounded-full border border-white"></span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="px-5 py-3">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide snap-x">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`snap-start whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeFilter === filter
                  ? "bg-gray-900 text-white shadow-md"
                  : "bg-white text-gray-600 border border-gray-200 hover:border-gray-300"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Feed */}
      <div className="flex-1 overflow-y-auto px-5 pb-24 space-y-5">
        {MOCK_OFFERS.map((offer, index) => (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            key={offer.id}
            className="bg-white rounded-3xl p-5 shadow-ios border border-gray-50 flex flex-col gap-4"
          >
            {/* Author */}
            <div className="flex items-center gap-3">
              <img src={offer.avatar} alt={offer.brand} className="w-12 h-12 rounded-full object-cover bg-gray-100" />
              <div className="flex-1">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-semibold text-gray-900 text-base">{offer.brand}</h3>
                  <div className="w-4 h-4 bg-primary/20 rounded-full flex items-center justify-center">
                    <Star className="w-2.5 h-2.5 text-primary fill-primary" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 font-medium">{offer.timeAgo}</p>
              </div>
              <button className="text-gray-400 hover:text-red-500 transition-colors">
                <Heart className="w-6 h-6" />
              </button>
            </div>

            {/* Content */}
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-2 leading-snug">{offer.title}</h2>
              <p className="text-sm text-gray-600 line-clamp-3 leading-relaxed">
                {offer.description}
              </p>
            </div>

            {/* Categories */}
            <div className="flex flex-wrap gap-2">
              {offer.categories.map((cat) => (
                <span 
                  key={cat} 
                  className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${CATEGORY_COLORS[cat] || "bg-gray-100 text-gray-700"}`}
                >
                  {cat}
                </span>
              ))}
            </div>

            {/* Details Box */}
            <div className="bg-gray-50 rounded-2xl p-3.5 flex flex-col gap-2.5 border border-gray-100">
              <div className="flex items-start gap-2.5">
                <Tag className="w-4 h-4 text-primary mt-0.5" />
                <div>
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-0.5">Wynagrodzenie</span>
                  <span className="text-sm font-semibold text-gray-900 block">{offer.type}</span>
                  <span className="text-xs text-gray-600 block">{offer.value}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-1">
              <button className="flex-1 bg-primary text-white font-semibold py-3.5 rounded-xl hover:bg-primary/90 transition-colors shadow-md shadow-primary/20">
                Aplikuj do projektu
              </button>
              <button className="w-12 h-12 flex items-center justify-center bg-gray-50 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-100 transition-colors">
                <Share2 className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      <BottomNav />
    </div>
  );
}