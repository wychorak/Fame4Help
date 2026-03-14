import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Filter, Heart, Tag, X, Send, Users, Clock, FileText, SlidersHorizontal, ChevronDown, UserPlus, Monitor } from "lucide-react";
import { useLocation } from "wouter";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { getCategoryConfig, CATEGORY_CONFIG } from "@/lib/categoryConfig";
import { getFollowersRangeIndex, FOLLOWERS_RANGES } from "@shared/schema";

function parseCampaignMeta(offer: any) {
  const m = offer.campaignMeta || {};
  return {
    personCount: m.personCount || undefined,
    platforms: m.platforms ? m.platforms.split(",") : undefined,
    platformOnly: m.platformOnly === "true",
  };
}

const PLATFORM_OPTIONS = [
  { id: "youtube", label: "YouTube", color: "bg-red-100 text-red-700 border-red-200" },
  { id: "instagram", label: "Instagram", color: "bg-pink-100 text-pink-700 border-pink-200" },
  { id: "tiktok", label: "TikTok", color: "bg-gray-900 text-white border-gray-700" },
  { id: "kick", label: "Kick", color: "bg-green-100 text-green-700 border-green-200" },
  { id: "twitch", label: "Twitch", color: "bg-purple-100 text-purple-700 border-purple-200" },
];

const PLATFORM_LABELS: Record<string, { label: string; color: string }> = {
  youtube: { label: "YouTube", color: "bg-red-100 text-red-700" },
  instagram: { label: "Instagram", color: "bg-pink-100 text-pink-700" },
  tiktok: { label: "TikTok", color: "bg-gray-900 text-white" },
  kick: { label: "Kick", color: "bg-green-100 text-green-700" },
  twitch: { label: "Twitch", color: "bg-purple-100 text-purple-700" },
};

function timeAgo(date: string | Date) {
  const d = new Date(date);
  const now = new Date();
  const diff = Math.floor((now.getTime() - d.getTime()) / 1000);
  if (diff < 3600) return `${Math.floor(diff / 60)} min temu`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} godz. temu`;
  return `${Math.floor(diff / 86400)} dni temu`;
}

function timeLeft(expiresAt: string | null | undefined) {
  if (!expiresAt) return null;
  const exp = new Date(expiresAt).getTime();
  const now = Date.now();
  const diff = exp - now;
  if (diff <= 0) return "Wygasło";
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  if (days > 1) return `${days} dni`;
  if (days === 1) return `1 dzień`;
  return `${hours} godz.`;
}

const ALL_CATEGORIES = Object.keys(CATEGORY_CONFIG);

export default function Home() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [applyModal, setApplyModal] = useState<{ campaignId: string; brandName: string } | null>(null);
  const [applyMessage, setApplyMessage] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const [filterCategory, setFilterCategory] = useState<string | null>(null);
  const [filterCompType, setFilterCompType] = useState<string | null>(null);
  const [filterAvailable, setFilterAvailable] = useState(true);
  const [filterMinFollowers, setFilterMinFollowers] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<"newest" | "popular">("newest");

  const activeFilterCount = [filterCategory, filterCompType, filterAvailable ? "x" : null, filterMinFollowers].filter(Boolean).length;

  const filterParams = (() => {
    const p: any = {};
    if (filterCompType === "paid") p.type = "paid";
    if (filterCompType === "barter") p.type = "barter";
    if (filterCategory) p.category = filterCategory;
    return p;
  })();

  const { data: campaigns = [], isLoading } = useQuery({
    queryKey: ["campaigns", filterParams],
    queryFn: () => api.getCampaigns(filterParams),
  });

  const { data: favoritesData = [] } = useQuery({
    queryKey: ["favorites"],
    queryFn: api.getFavorites,
    enabled: !!user,
  });

  const { data: favCounts = {} } = useQuery({
    queryKey: ["favoriteCounts"],
    queryFn: api.getFavoriteCounts,
  });

  const { data: appCounts = {} } = useQuery({
    queryKey: ["applicationCounts"],
    queryFn: api.getApplicationCounts,
  });

  const applyMutation = useMutation({
    mutationFn: (data: { campaignId: string; message?: string }) => api.apply(data),
    onSuccess: () => {
      toast({ title: "Zgłoszono!", description: "Twoja aplikacja została wysłana." });
      setApplyModal(null);
      setApplyMessage("");
    },
    onError: (err: any) => toast({ title: "Błąd", description: err.message, variant: "destructive" }),
  });

  const favMutation = useMutation({
    mutationFn: (campaignId: string) => api.toggleFavorite(campaignId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
      queryClient.invalidateQueries({ queryKey: ["favoriteCounts"] });
    },
  });

  const userRange = user?.socialLinks?.followersRange || null;

  let filteredCampaigns = campaigns;

  if (filterAvailable && user) {
    filteredCampaigns = filteredCampaigns.filter((c: any) => {
      if (!c.minFollowers) return true;
      return getFollowersRangeIndex(userRange) >= getFollowersRangeIndex(c.minFollowers);
    });
  }

  if (filterMinFollowers) {
    filteredCampaigns = filteredCampaigns.filter((c: any) => {
      if (!c.minFollowers) return true;
      return getFollowersRangeIndex(c.minFollowers) <= getFollowersRangeIndex(filterMinFollowers);
    });
  }

  const sortedCampaigns = [...filteredCampaigns].sort((a: any, b: any) => {
    if (sortBy === "popular") {
      return (favCounts[b.id] || 0) - (favCounts[a.id] || 0);
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const handleApplyClick = (campaignId: string, brandName: string) => {
    setApplyModal({ campaignId, brandName });
    setApplyMessage("");
  };

  const handleApplySubmit = () => {
    if (!applyModal) return;
    applyMutation.mutate({ campaignId: applyModal.campaignId, message: applyMessage || undefined });
  };

  const clearAllFilters = () => {
    setFilterCategory(null);
    setFilterCompType(null);
    setFilterAvailable(false);
    setFilterMinFollowers(null);
    setSortBy("newest");
  };

  return (
    <div className="flex flex-col min-h-full w-full bg-[#F8F9FA] relative">
      <div className="pt-4 pb-3 px-5 flex items-center justify-between sticky top-0 bg-[#F8F9FA]/90 backdrop-blur-xl z-10 border-b border-gray-100/50">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Odkrywaj</h1>
          <p className="text-xs font-medium text-gray-500">Najnowsze współprace</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setLocation('/support')} className="flex flex-col items-center gap-0.5" data-testid="button-support">
            <div className="w-10 h-10 bg-red-50 shadow-sm rounded-full flex items-center justify-center border border-red-100 hover:bg-red-100 transition-colors">
              <Heart className="w-5 h-5 text-red-500 fill-red-500/20" />
            </div>
            <span className="text-[9px] font-bold text-red-500 uppercase tracking-wider">Wesprzyj</span>
          </button>
          <button onClick={() => setShowFilters(!showFilters)} className="flex flex-col items-center gap-0.5" data-testid="button-filter-toggle">
            <div className={`w-10 h-10 shadow-sm rounded-full flex items-center justify-center border transition-colors relative ${showFilters ? 'bg-primary/10 border-primary/30' : 'bg-white border-gray-100 hover:bg-gray-50'}`}>
              <SlidersHorizontal className={`w-5 h-5 ${showFilters ? 'text-primary' : 'text-gray-700'}`} />
              {activeFilterCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4.5 h-4.5 bg-primary text-white text-[9px] font-bold rounded-full flex items-center justify-center min-w-[18px] h-[18px]">
                  {activeFilterCount}
                </span>
              )}
            </div>
            <span className={`text-[9px] font-bold uppercase tracking-wider ${showFilters ? 'text-primary' : 'text-gray-500'}`}>Filtruj</span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-b border-gray-100/50 bg-white"
          >
            <div className="px-5 py-4 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                  <Filter className="w-4 h-4 text-primary" />
                  Filtry i sortowanie
                </h3>
                {activeFilterCount > 0 && (
                  <button onClick={clearAllFilters} className="text-xs font-semibold text-red-500 hover:text-red-600" data-testid="clear-filters">
                    Wyczyść wszystkie
                  </button>
                )}
              </div>

              <div>
                <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2 block">Kategoria</label>
                <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
                  <button
                    onClick={() => setFilterCategory(null)}
                    data-testid="filter-cat-all"
                    className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${!filterCategory ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600'}`}
                  >
                    Wszystkie
                  </button>
                  {ALL_CATEGORIES.map(cat => {
                    const config = getCategoryConfig(cat);
                    return (
                      <button
                        key={cat}
                        onClick={() => setFilterCategory(filterCategory === cat ? null : cat)}
                        data-testid={`filter-cat-${cat}`}
                        className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${filterCategory === cat ? config.badge : 'bg-gray-100 text-gray-600'}`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2 block">Typ wynagrodzenia</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setFilterCompType(null)}
                    data-testid="filter-comp-all"
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${!filterCompType ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600'}`}
                  >
                    Wszystkie
                  </button>
                  <button
                    onClick={() => setFilterCompType(filterCompType === "paid" ? null : "paid")}
                    data-testid="filter-comp-paid"
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${filterCompType === "paid" ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-gray-100 text-gray-600'}`}
                  >
                    💰 Płatne
                  </button>
                  <button
                    onClick={() => setFilterCompType(filterCompType === "barter" ? null : "barter")}
                    data-testid="filter-comp-barter"
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${filterCompType === "barter" ? 'bg-orange-100 text-orange-700 border border-orange-200' : 'bg-gray-100 text-gray-600'}`}
                  >
                    🤝 Barter
                  </button>
                </div>
              </div>

              {user && (
                <div>
                  <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2 block">Zakres followersów</label>
                  <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
                    <button
                      onClick={() => { setFilterMinFollowers(null); setFilterAvailable(false); }}
                      className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${!filterMinFollowers && !filterAvailable ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600'}`}
                    >
                      Dowolne
                    </button>
                    <button
                      onClick={() => { setFilterAvailable(!filterAvailable); setFilterMinFollowers(null); }}
                      data-testid="filter-available"
                      className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1 ${filterAvailable ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-gray-100 text-gray-600'}`}
                    >
                      <Users className="w-3 h-3" /> Dostępne dla mnie
                    </button>
                    {FOLLOWERS_RANGES.slice(0, 8).map(range => (
                      <button
                        key={range}
                        onClick={() => setFilterMinFollowers(filterMinFollowers === range ? null : range)}
                        className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${filterMinFollowers === range ? 'bg-purple-100 text-purple-700 border border-purple-200' : 'bg-gray-100 text-gray-600'}`}
                      >
                        do {range}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2 block">Sortowanie</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setSortBy("newest")}
                    data-testid="sort-newest"
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${sortBy === "newest" ? 'bg-primary/10 text-primary border border-primary/30' : 'bg-gray-100 text-gray-600'}`}
                  >
                    <Clock className="w-3.5 h-3.5" /> Najnowsze
                  </button>
                  <button
                    onClick={() => setSortBy("popular")}
                    data-testid="sort-popular"
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${sortBy === "popular" ? 'bg-primary/10 text-primary border border-primary/30' : 'bg-gray-100 text-gray-600'}`}
                  >
                    <Heart className="w-3.5 h-3.5" /> Najpopularniejsze
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {activeFilterCount > 0 && !showFilters && (
        <div className="px-5 py-2 flex gap-1.5 overflow-x-auto scrollbar-hide">
          {filterCategory && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-[11px] font-semibold">
              {filterCategory}
              <button onClick={() => setFilterCategory(null)}><X className="w-3 h-3" /></button>
            </span>
          )}
          {filterCompType && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-green-100 text-green-700 text-[11px] font-semibold">
              {filterCompType === "paid" ? "Płatne" : "Barter"}
              <button onClick={() => setFilterCompType(null)}><X className="w-3 h-3" /></button>
            </span>
          )}
          {filterAvailable && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-green-100 text-green-700 text-[11px] font-semibold">
              Dostępne
              <button onClick={() => setFilterAvailable(false)}><X className="w-3 h-3" /></button>
            </span>
          )}
          {filterMinFollowers && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-100 text-purple-700 text-[11px] font-semibold">
              do {filterMinFollowers}
              <button onClick={() => setFilterMinFollowers(null)}><X className="w-3 h-3" /></button>
            </span>
          )}
        </div>
      )}

      <div className="flex-1 px-5 pb-4 pt-3 space-y-5">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
          </div>
        ) : sortedCampaigns.length === 0 ? (
          <div className="text-center py-16">
            <Filter className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 font-medium">Brak ofert do wyświetlenia</p>
            <p className="text-xs text-gray-400 mt-1">Sprawdź później lub zmień filtry</p>
            {activeFilterCount > 0 && (
              <button onClick={clearAllFilters} className="mt-3 text-sm font-semibold text-primary" data-testid="clear-filters-empty">
                Wyczyść filtry
              </button>
            )}
          </div>
        ) : (
          sortedCampaigns.map((offer: any, index: number) => (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              key={offer.id}
              className="relative rounded-3xl p-5 shadow-ios border border-gray-50 flex flex-col gap-4 overflow-hidden"
              style={{
                background: offer.categories?.[0]
                  ? `linear-gradient(to bottom, white 30%, ${getCategoryConfig(offer.categories[0]).hex}25 100%)`
                  : "white"
              }}
            >

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setLocation(`/profile/${offer.brand?.id}`)}
                  className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shrink-0"
                  data-testid={`avatar-brand-${offer.id}`}
                >
                  {offer.brand?.avatar ? (
                    <img src={offer.brand.avatar} alt="" className="w-full h-full rounded-full object-cover" />
                  ) : (
                    offer.brand?.name?.[0] || "?"
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <button onClick={() => setLocation(`/profile/${offer.brand?.id}`)} className="flex items-center gap-1.5 text-left">
                    <h3 className="font-semibold text-gray-900 text-base truncate">{offer.brand?.name || "Marka"}</h3>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${offer.brand?.role === 'brand' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                      {offer.brand?.role === 'brand' ? 'Marka' : 'Twórca'}
                    </span>
                  </button>
                  <p className="text-xs text-gray-500 font-medium">{offer.createdAt ? timeAgo(offer.createdAt) : ""}</p>
                </div>
                <button onClick={() => favMutation.mutate(offer.id)} className="flex items-center gap-1 text-gray-400 hover:text-red-500 transition-colors" data-testid={`fav-btn-${offer.id}`}>
                  <Heart className={`w-6 h-6 ${favoritesData.includes(offer.id) ? 'text-red-500 fill-red-500' : ''}`} />
                  {(favCounts[offer.id] || 0) > 0 && <span className="text-xs font-bold text-gray-500">{favCounts[offer.id]}</span>}
                </button>
              </div>

              <div className="cursor-pointer" onClick={() => setLocation(`/campaign/${offer.id}`)}>
                <h2 className="text-lg font-bold text-gray-900 mb-2 leading-snug">{offer.title}</h2>
                <p className="text-sm text-gray-600 line-clamp-3 leading-relaxed">{offer.description}</p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {offer.categories?.[0] && (() => {
                  const config = getCategoryConfig(offer.categories[0]);
                  const Icon = config.icon;
                  return (
                    <span className={`text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 ${config.badge}`}>
                      <Icon className="w-3.5 h-3.5" />
                      {offer.categories[0]}
                    </span>
                  );
                })()}
                {offer.minFollowers && (
                  <span className="text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 bg-purple-100 text-purple-700">
                    <Users className="w-3.5 h-3.5" />
                    Min. {offer.minFollowers}
                  </span>
                )}
                {(() => {
                  const meta = parseCampaignMeta(offer);
                  return (
                    <>
                      {meta.personCount && (
                        <span className="text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 bg-blue-100 text-blue-700">
                          <UserPlus className="w-3.5 h-3.5" />
                          {meta.personCount} {parseInt(meta.personCount) === 1 ? 'osoba' : parseInt(meta.personCount) < 5 ? 'osoby' : 'osób'}
                        </span>
                      )}
                      {meta.platforms && meta.platforms.length > 0 && meta.platforms.map(p => {
                        const platformInfo = PLATFORM_LABELS[p];
                        return (
                          <span key={p} className={`text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 ${platformInfo?.color || 'bg-gray-100 text-gray-700'}`}>
                            {platformInfo?.label || p}
                            {meta.platformOnly && " ⚡"}
                          </span>
                        );
                      })}
                    </>
                  );
                })()}
              </div>

              <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-3.5 flex flex-col gap-2.5 border border-gray-100/50">
                <div className="flex items-start gap-2.5">
                  <Tag className="w-4 h-4 text-primary mt-0.5" />
                  <div className="flex-1">
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-0.5">Wynagrodzenie</span>
                    <span className="text-sm font-semibold text-gray-900 block capitalize">{offer.compensationType === "paid" ? "Płatne" : "Barter"}</span>
                    {offer.compensationValue && <span className="text-xs text-gray-600 block">{offer.compensationValue}{offer.compensationType === "paid" && !offer.compensationValue.includes("zł") ? " zł" : ""}</span>}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                {offer.expiresAt && (() => {
                  const remaining = timeLeft(offer.expiresAt);
                  const isUrgent = remaining && !remaining.includes("dni") && remaining !== "Wygasło";
                  return (
                    <div className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full ${
                      remaining === "Wygasło" ? "bg-red-100 text-red-600" : isUrgent ? "bg-orange-100 text-orange-600" : "bg-blue-50 text-blue-600"
                    }`} data-testid={`time-left-${offer.id}`}>
                      <Clock className="w-3.5 h-3.5" />
                      {remaining === "Wygasło" ? remaining : `Pozostało ${remaining}`}
                    </div>
                  );
                })()}
                <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500" data-testid={`app-count-${offer.id}`}>
                  <FileText className="w-3.5 h-3.5" />
                  {appCounts[offer.id] || 0} {(appCounts[offer.id] || 0) === 1 ? 'aplikacja' : 'aplikacji'}
                </div>
              </div>

              {(() => {
                const userRange = user?.socialLinks?.followersRange || null;
                const minRequired = offer.minFollowers;
                const isBrand = user?.role === 'brand';
                const isOwner = user?.id === offer.brandId;
                const belowMin = !isOwner && minRequired && getFollowersRangeIndex(userRange) < getFollowersRangeIndex(minRequired);
                const cantApply = isBrand || isOwner || belowMin;

                return (
                  <>
                    <button
                      onClick={() => handleApplyClick(offer.id, offer.brand?.name || "Marka")}
                      disabled={applyMutation.isPending || !!cantApply}
                      data-testid={`apply-btn-${offer.id}`}
                      className={`w-full font-semibold py-3.5 rounded-xl transition-colors disabled:opacity-50 ${belowMin ? 'bg-gray-200 text-gray-500' : 'bg-primary text-white shadow-md shadow-primary/20'}`}
                    >
                      {isOwner ? 'Twoje ogłoszenie' : isBrand ? 'Jesteś marką' : belowMin ? 'Nie spełniasz wymagań' : 'Aplikuj do projektu'}
                    </button>
                    {belowMin && (
                      <p className="text-[11px] text-red-500 text-center mt-1.5">
                        Wymagane min. {minRequired} followersów. Twój zakres: {userRange || "nie ustawiony"}
                      </p>
                    )}
                  </>
                );
              })()}
            </motion.div>
          ))
        )}
      </div>

      <AnimatePresence>
        {applyModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] flex items-end justify-center"
            onClick={() => setApplyModal(null)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-t-3xl w-full max-w-[430px] p-6 pb-8"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-xl font-bold text-gray-900">Aplikuj do projektu</h3>
                <button onClick={() => setApplyModal(null)} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center" data-testid="close-apply-modal">
                  <X className="w-4 h-4 text-gray-600" />
                </button>
              </div>

              <p className="text-sm text-gray-500 mb-4">
                Napisz wiadomość do <span className="font-semibold text-gray-700">{applyModal.brandName}</span> — zostanie wysłana automatycznie.
              </p>

              <textarea
                value={applyMessage}
                onChange={(e) => setApplyMessage(e.target.value.slice(0, 500))}
                placeholder="Cześć! Chciałbym/Chciałabym wziąć udział w tym projekcie, ponieważ..."
                data-testid="apply-message-input"
                className="w-full min-h-[120px] bg-gray-50 border border-gray-200 rounded-2xl p-4 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
              />
              <div className="text-right text-xs text-gray-400 mt-1 mb-4">{applyMessage.length}/500</div>

              <button
                onClick={handleApplySubmit}
                disabled={applyMutation.isPending}
                data-testid="submit-apply-btn"
                className="w-full bg-primary text-white font-semibold py-4 rounded-xl hover:bg-primary/90 transition-colors shadow-md shadow-primary/20 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Send className="w-5 h-5" />
                {applyMutation.isPending ? "Wysyłanie..." : "Wyślij zgłoszenie"}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
