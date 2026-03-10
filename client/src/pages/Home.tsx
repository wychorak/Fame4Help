import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { BottomNav } from "@/components/BottomNav";
import { Filter, Star, Heart, Share2, Tag, X, Send, Users, ArrowDownUp } from "lucide-react";
import { useLocation } from "wouter";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { getCategoryConfig } from "@/lib/categoryConfig";

function timeAgo(date: string | Date) {
  const d = new Date(date);
  const now = new Date();
  const diff = Math.floor((now.getTime() - d.getTime()) / 1000);
  if (diff < 3600) return `${Math.floor(diff / 60)} min temu`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} godz. temu`;
  return `${Math.floor(diff / 86400)} dni temu`;
}

export default function Home() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeFilter, setActiveFilter] = useState("Wszystkie");
  const [sortBy, setSortBy] = useState<"newest" | "popular">("newest");
  const [applyModal, setApplyModal] = useState<{ campaignId: string; brandName: string } | null>(null);
  const [applyMessage, setApplyMessage] = useState("");

  const filters = ["Wszystkie", "Płatne", "Barter", "Gaming", "Moda"];

  const filterParams = (() => {
    if (activeFilter === "Płatne") return { type: "paid" };
    if (activeFilter === "Barter") return { type: "barter" };
    if (!["Wszystkie", "Płatne", "Barter"].includes(activeFilter)) return { category: activeFilter };
    return {};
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

  const sortedCampaigns = [...campaigns].sort((a: any, b: any) => {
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

  return (
    <div className="flex flex-col h-full w-full bg-[#F8F9FA] relative">
      <div className="pt-4 pb-3 px-5 flex items-center justify-between sticky top-0 bg-[#F8F9FA]/90 backdrop-blur-xl z-10 border-b border-gray-100/50">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Odkrywaj</h1>
          <p className="text-xs font-medium text-gray-500">Najnowsze współprace</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setLocation('/support')} className="w-10 h-10 bg-red-50 shadow-sm rounded-full flex items-center justify-center border border-red-100 hover:bg-red-100 transition-colors" data-testid="button-support">
            <Heart className="w-5 h-5 text-red-500 fill-red-500/20" />
          </button>
          <button className="w-10 h-10 bg-white shadow-sm rounded-full flex items-center justify-center border border-gray-100 hover:bg-gray-50 transition-colors relative">
            <Filter className="w-5 h-5 text-gray-700" />
          </button>
        </div>
      </div>

      <div className="px-5 py-3">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide snap-x">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              data-testid={`filter-${filter}`}
              className={`snap-start whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeFilter === filter ? "bg-gray-900 text-white shadow-md" : "bg-white text-gray-600 border border-gray-200 hover:border-gray-300"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
        <div className="flex gap-2 mt-2">
          <button onClick={() => setSortBy("newest")} data-testid="sort-newest" className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${sortBy === "newest" ? "bg-primary/10 text-primary border border-primary/30" : "bg-white text-gray-500 border border-gray-200"}`}>
            <ArrowDownUp className="w-3 h-3" /> Najnowsze
          </button>
          <button onClick={() => setSortBy("popular")} data-testid="sort-popular" className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${sortBy === "popular" ? "bg-primary/10 text-primary border border-primary/30" : "bg-white text-gray-500 border border-gray-200"}`}>
            <Heart className="w-3 h-3" /> Najpopularniejsze
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-24 space-y-5">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
          </div>
        ) : campaigns.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-400 font-medium">Brak ofert do wyświetlenia</p>
            <p className="text-xs text-gray-400 mt-1">Sprawdź później lub zmień filtry</p>
          </div>
        ) : (
          sortedCampaigns.map((offer: any, index: number) => (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              key={offer.id}
              className="bg-white rounded-3xl p-5 shadow-ios border border-gray-50 flex flex-col gap-4"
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
                    <div className="w-4 h-4 bg-primary/20 rounded-full flex items-center justify-center shrink-0">
                      <Star className="w-2.5 h-2.5 text-primary fill-primary" />
                    </div>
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

              {offer.categories && offer.categories.length > 0 && (
                <div className="relative rounded-2xl overflow-hidden">
                  <div className={`absolute inset-0 bg-gradient-to-br ${offer.categories[0] ? getCategoryConfig(offer.categories[0]).gradient : "from-gray-50 to-gray-100"}`}></div>
                  <div className="relative p-3.5 flex flex-wrap gap-2">
                    {offer.categories.map((cat: string) => {
                      const config = getCategoryConfig(cat);
                      return (
                        <span key={cat} className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${config.badge}`}>
                          {cat}
                        </span>
                      );
                    })}
                    {offer.categories[0] && (
                      <div className="absolute top-2 right-2 opacity-30">
                        {(() => {
                          const config = getCategoryConfig(offer.categories[0]);
                          const Icon = config.icon;
                          return <Icon className="w-5 h-5" style={{ color: config.hex }} />;
                        })()}
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="bg-gray-50 rounded-2xl p-3.5 flex flex-col gap-2.5 border border-gray-100">
                <div className="flex items-start gap-2.5">
                  <Tag className="w-4 h-4 text-primary mt-0.5" />
                  <div>
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-0.5">Wynagrodzenie</span>
                    <span className="text-sm font-semibold text-gray-900 block capitalize">{offer.compensationType === "paid" ? "Płatne" : "Barter"}</span>
                    {offer.compensationValue && <span className="text-xs text-gray-600 block">{offer.compensationValue}</span>}
                    {offer.compensationDescription && <span className="text-xs text-gray-500 block">{offer.compensationDescription}</span>}
                  </div>
                </div>
                {offer.minFollowers && (
                  <div className="flex items-center gap-2 pt-1 border-t border-gray-100">
                    <Users className="w-3.5 h-3.5 text-purple-500" />
                    <span className="text-xs font-semibold text-purple-600">Min. {offer.minFollowers} followersów</span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 pt-1">
                <button
                  onClick={() => handleApplyClick(offer.id, offer.brand?.name || "Marka")}
                  disabled={applyMutation.isPending || user?.role === 'brand'}
                  data-testid={`apply-btn-${offer.id}`}
                  className="flex-1 bg-primary text-white font-semibold py-3.5 rounded-xl hover:bg-primary/90 transition-colors shadow-md shadow-primary/20 disabled:opacity-50"
                >
                  {user?.role === 'brand' ? 'Jesteś marką' : 'Aplikuj do projektu'}
                </button>
                <button
                  onClick={() => setLocation(`/campaign/${offer.id}`)}
                  data-testid={`details-btn-${offer.id}`}
                  className="w-12 h-12 flex items-center justify-center bg-gray-50 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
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

      {!applyModal && <BottomNav />}
    </div>
  );
}