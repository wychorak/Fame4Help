import { useState, useMemo } from "react";
import { Search as SearchIcon, SlidersHorizontal, X, Star } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { getCategoryConfig, CATEGORY_CONFIG } from "@/lib/categoryConfig";

const PLATFORMS = ["Instagram", "TikTok", "YouTube", "Twitter", "Facebook", "Twitch", "Pinterest"];
const FOLLOWER_RANGES = ["1K-10K", "10K-50K", "50K-100K", "100K-500K", "500K+"];

export default function Search() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("tworcy");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedFollowers, setSelectedFollowers] = useState<string | null>(null);
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  // Auto-default to creators tab for brands
  const defaultTab = user?.role === "brand" ? "tworcy" : activeTab;

  const { data: results = [], isLoading } = useQuery({
    queryKey: ["search", searchQuery, activeTab],
    queryFn: () => api.searchUsers(searchQuery, activeTab === "tworcy" ? "influencer" : "brand"),
    enabled: true,
  });

  const { data: reviewsMap = {} } = useQuery({
    queryKey: ["search-ratings"],
    queryFn: async () => {
      // We won't fetch all reviews here — just return empty, ratings shown per-user when loaded
      return {};
    },
  });

  const filtered = useMemo(() => {
    let list = results as any[];
    if (selectedPlatforms.length > 0) {
      list = list.filter((u: any) =>
        u.platforms?.some((p: any) => selectedPlatforms.includes(p.name))
      );
    }
    if (selectedCategories.length > 0) {
      list = list.filter((u: any) =>
        u.categories?.some((c: string) => selectedCategories.includes(c))
      );
    }
    if (selectedFollowers) {
      list = list.filter((u: any) => {
        const range = u.socialLinks?.followersRange || u.followers_range || "";
        return range === selectedFollowers || range.includes(selectedFollowers);
      });
    }
    return list;
  }, [results, selectedPlatforms, selectedCategories, selectedFollowers]);

  const activeFilterCount = selectedPlatforms.length + selectedCategories.length + (selectedFollowers ? 1 : 0);

  const togglePlatform = (p: string) =>
    setSelectedPlatforms(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]);

  const toggleCategory = (c: string) =>
    setSelectedCategories(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]);

  const clearFilters = () => {
    setSelectedPlatforms([]);
    setSelectedCategories([]);
    setSelectedFollowers(null);
  };

  return (
    <div className="flex flex-col min-h-full w-full bg-[#F8F9FA] relative">
      {/* Header */}
      <div className="pt-4 pb-2 px-5 bg-white z-10 sticky top-0 border-b border-gray-100">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 mb-4">Szukaj</h1>

        <div className="flex gap-3 mb-4">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <SearchIcon className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={activeTab === "tworcy" ? "Szukaj twórców..." : "Szukaj marek..."}
              className="w-full h-11 bg-gray-100/80 border-transparent focus:bg-white focus:ring-1 focus:ring-primary focus:border-primary rounded-xl text-sm pl-10 pr-4 transition-all"
            />
          </div>
          <button
            onClick={() => setShowFilters(v => !v)}
            className={`w-11 h-11 rounded-xl flex items-center justify-center transition-colors relative ${showFilters ? "bg-primary text-white" : "bg-gray-100/80 text-gray-700 hover:bg-gray-200"}`}
          >
            <SlidersHorizontal className="w-5 h-5" />
            {activeFilterCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        <div className="flex bg-gray-100/50 p-1 rounded-xl mb-2">
          <button
            onClick={() => setActiveTab("tworcy")}
            className={`flex-1 py-1.5 text-sm font-semibold rounded-lg transition-all ${activeTab === "tworcy" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}
          >
            Twórcy
          </button>
          <button
            onClick={() => setActiveTab("marki")}
            className={`flex-1 py-1.5 text-sm font-semibold rounded-lg transition-all ${activeTab === "marki" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}
          >
            Marki
          </button>
        </div>
      </div>

      {/* Filters panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-white border-b border-gray-100 overflow-hidden"
          >
            <div className="px-5 py-4 space-y-4">
              {/* Platforms */}
              {activeTab === "tworcy" && (
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Platforma</p>
                  <div className="flex flex-wrap gap-2">
                    {PLATFORMS.map(p => (
                      <button
                        key={p}
                        onClick={() => togglePlatform(p)}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${selectedPlatforms.includes(p) ? "bg-primary text-white border-primary" : "bg-gray-50 text-gray-600 border-gray-200"}`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Categories */}
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Kategoria</p>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(CATEGORY_CONFIG).map(cat => {
                    const cfg = getCategoryConfig(cat);
                    const active = selectedCategories.includes(cat);
                    return (
                      <button
                        key={cat}
                        onClick={() => toggleCategory(cat)}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${active ? "text-white border-transparent" : "bg-gray-50 text-gray-600 border-gray-200"}`}
                        style={active ? { backgroundColor: cfg.hex, borderColor: cfg.hex } : {}}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Follower range (creators only) */}
              {activeTab === "tworcy" && (
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Zasięg</p>
                  <div className="flex flex-wrap gap-2">
                    {FOLLOWER_RANGES.map(r => (
                      <button
                        key={r}
                        onClick={() => setSelectedFollowers(selectedFollowers === r ? null : r)}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${selectedFollowers === r ? "bg-purple-600 text-white border-purple-600" : "bg-gray-50 text-gray-600 border-gray-200"}`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeFilterCount > 0 && (
                <button onClick={clearFilters} className="text-xs text-red-500 font-semibold flex items-center gap-1">
                  <X className="w-3 h-3" /> Wyczyść filtry
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results */}
      <div className="flex-1 px-5 pt-4 pb-4">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-center px-6">
            <p className="text-gray-400 font-medium">{searchQuery || activeFilterCount > 0 ? "Brak wyników" : "Wpisz zapytanie lub wybierz filtry"}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((u: any, index: number) => {
              const mainPlatform = u.socialLinks?.mainPlatform;
              const platforms = u.platforms || [];
              const categories = u.categories || [];
              return (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04 }}
                  key={u.id}
                  onClick={() => setLocation(`/profile/${u.id}`)}
                  className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex gap-4 items-center cursor-pointer hover:bg-gray-50 transition-colors"
                >
                  {/* Avatar */}
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xl flex-shrink-0 overflow-hidden">
                    {u.avatar
                      ? <img src={u.avatar} alt="" className="w-full h-full rounded-full object-cover" />
                      : u.name[0]
                    }
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-gray-900 text-base truncate">{u.name}</h3>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${u.role === "brand" ? "bg-purple-100 text-purple-700" : "bg-green-100 text-green-700"}`}>
                        {u.role === "brand" ? "Marka" : "Twórca"}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 font-medium mb-1.5">@{u.username}</p>

                    <div className="flex flex-wrap gap-1.5 items-center">
                      {/* Follower range */}
                      {u.socialLinks?.followersRange && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-100 text-violet-700">
                          {u.socialLinks.followersRange}
                        </span>
                      )}
                      {/* Platforms */}
                      {platforms.slice(0, 3).map((p: any) => (
                        <span
                          key={p.name}
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${p.name === mainPlatform ? "bg-yellow-100 text-yellow-700" : "bg-gray-100 text-gray-600"}`}
                        >
                          {p.name}
                        </span>
                      ))}
                      {/* Categories */}
                      {categories.slice(0, 2).map((cat: string) => {
                        const cfg = getCategoryConfig(cat);
                        return (
                          <span key={cat} className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: `${cfg.hex}18`, color: cfg.hex }}>
                            {cat}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
