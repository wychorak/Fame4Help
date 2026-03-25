import { useState, useEffect } from "react";
import { useRevenueCat, isNativeiOS } from "@/hooks/useRevenueCat";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, Tag, Users, Clock, CheckCircle, XCircle, ArrowUpDown, MessageSquare, ShieldAlert, Pencil, Crown, Heart, Sparkles } from "lucide-react";
import { useLocation, useParams, useSearch } from "wouter";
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

const STATUS_LABELS: Record<string, { label: string; color: string; icon: any }> = {
  pending: { label: "Oczekujące", color: "bg-amber-100 text-amber-700", icon: Clock },
  accepted: { label: "Zaakceptowane", color: "bg-green-100 text-green-700", icon: CheckCircle },
  rejected: { label: "Odrzucone", color: "bg-red-100 text-red-700", icon: XCircle },
};

export default function CampaignDetail() {
  const [, setLocation] = useLocation();
  const params = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "name">("newest");
  const [activeTab, setActiveTab] = useState<"details" | "applicants">("details");
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [selectedColor, setSelectedColor] = useState("#FF1493");
  const [premiumPending, setPremiumPending] = useState(false);
  const { purchasePremiumIAP, priceString, loading: rcLoading } = useRevenueCat(user?.id);
  const search = useSearch();

  // Obsługa powrotu z Stripe
  useEffect(() => {
    const params2 = new URLSearchParams(search);
    if (params2.get("premium_success") === "1") {
      toast({ title: "🎉 Premium aktywowane!", description: "Twoje ogłoszenie jest teraz wyróżnione." });
      queryClient.invalidateQueries({ queryKey: ["campaign", params.id] });
    }
    if (params2.get("premium_cancelled") === "1") {
      toast({ title: "Płatność anulowana", description: "Możesz spróbować ponownie kiedy chcesz." });
    }
  }, [search]);

  const { data: campaign, isLoading } = useQuery({
    queryKey: ["campaign", params.id],
    queryFn: () => api.getCampaign(params.id!),
    enabled: !!params.id,
  });

  const isOwner = user && campaign && campaign.brandId === user.id;

  const { data: applications = [], isLoading: appsLoading } = useQuery({
    queryKey: ["campaign-applications", params.id],
    queryFn: () => api.getCampaignApplications(params.id!),
    enabled: !!params.id && !!isOwner,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => api.updateApplicationStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campaign-applications", params.id] });
      toast({ title: "Zaktualizowano status" });
    },
    onError: (err: any) => toast({ title: "Błąd", description: err.message, variant: "destructive" }),
  });

  const filteredApps = applications
    .filter((a: any) => statusFilter === "all" || a.status === statusFilter)
    .sort((a: any, b: any) => {
      if (sortBy === "name") return (a.influencer?.name || "").localeCompare(b.influencer?.name || "");
      if (sortBy === "oldest") return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full bg-white">
        <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-white gap-4">
        <p className="text-gray-500 font-medium">Nie znaleziono ogłoszenia</p>
        <button onClick={() => setLocation("/home")} className="text-primary font-semibold">Wróć</button>
      </div>
    );
  }

  const categoryConfig = campaign.categories?.[0] ? getCategoryConfig(campaign.categories[0]) : null;

  const isPremium = campaign.isPremium;
  const premColor = campaign.premiumColor || "#F59E0B";

  return (
    <div className="flex flex-col h-full w-full bg-[#F8F9FA]">
      {/* Hero header */}
      <div
        className="relative pt-4 pb-6 px-5 overflow-hidden"
        style={{
          background: isPremium
            ? `linear-gradient(160deg, #1a1a1a 50%, ${premColor}30 100%)`
            : categoryConfig
              ? `linear-gradient(160deg, white 40%, ${categoryConfig.hex}20 100%)`
              : "white",
        }}
      >
        {/* Top bar */}
        <div className="flex items-center gap-3 mb-5">
          <button onClick={() => window.history.length > 1 ? window.history.back() : setLocation("/home")} className={`w-10 h-10 rounded-full flex items-center justify-center ${isPremium ? 'bg-white/10' : 'bg-black/5'}`} data-testid="back-btn">
            <ChevronLeft className={`w-5 h-5 ${isPremium ? 'text-white' : 'text-gray-700'}`} />
          </button>
          <div className="flex-1" />
          {isOwner && (
            <div className="flex gap-2">
              {!isPremium && (
                <button
                  onClick={() => setShowPremiumModal(true)}
                  className="flex items-center gap-1.5 px-3 h-10 rounded-full bg-amber-400 hover:bg-amber-500 transition-colors"
                  data-testid="activate-premium-btn"
                >
                  <Crown className="w-4 h-4 text-white" />
                  <span className="text-white text-xs font-bold">Premium</span>
                </button>
              )}
              <button
                onClick={() => setLocation(`/edit/${params.id}`)}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${isPremium ? 'bg-white/10 hover:bg-white/20' : 'bg-primary/10 hover:bg-primary/20'}`}
                data-testid="edit-campaign-btn"
              >
                <Pencil className={`w-4 h-4 ${isPremium ? 'text-white' : 'text-primary'}`} />
              </button>
            </div>
          )}
        </div>

        {/* Premium badge */}
        {isPremium && (
          <div className="mb-3">
            <span className="bg-gradient-to-r from-amber-400 to-orange-500 text-white text-[10px] font-bold px-3 py-1 rounded-full inline-flex items-center gap-1 shadow-sm">
              <Crown className="w-3 h-3" /> PREMIUM
            </span>
          </div>
        )}

        {/* Title */}
        <h1 className={`text-2xl font-bold leading-tight mb-2 ${isPremium ? 'text-white' : 'text-gray-900'}`}>
          {campaign.title}
        </h1>

        {/* Author row */}
        <button
          onClick={() => setLocation(`/profile/${campaign.brandId}`)}
          className="flex items-center gap-2.5 mt-3"
          data-testid="btn-view-author"
        >
          <div className={`w-9 h-9 rounded-full flex items-center justify-center overflow-hidden shrink-0 ${
            isPremium ? 'bg-gradient-to-br from-amber-400 to-orange-500 ring-2 ring-amber-400/30' : 'bg-primary/10'
          }`}>
            {campaign.brand?.avatar ? (
              <img src={campaign.brand.avatar} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className={`text-sm font-bold ${isPremium ? 'text-white' : 'text-primary'}`}>{campaign.brand?.name?.[0] || "?"}</span>
            )}
          </div>
          <div className="text-left">
            <p className={`text-sm font-semibold ${isPremium ? 'text-white' : 'text-gray-900'}`}>{campaign.brand?.name || "Użytkownik"}</p>
            <p className={`text-[11px] ${isPremium ? 'text-gray-400' : 'text-gray-500'}`}>
              {campaign.brand?.role === 'brand' ? 'Marka' : 'Twórca'} · {campaign.createdAt ? timeAgo(campaign.createdAt) : ""}
            </p>
          </div>
        </button>
      </div>

      {/* Tabs for owner */}
      {isOwner && (
        <div className="flex border-b border-gray-200 bg-white">
          <button
            onClick={() => setActiveTab("details")}
            data-testid="tab-details"
            className={`flex-1 py-3 text-sm font-bold transition-colors relative ${activeTab === "details" ? "text-gray-900" : "text-gray-400"}`}
          >
            Szczegóły
            {activeTab === "details" && <motion.div layoutId="campaign-tab" className="absolute bottom-0 left-[15%] right-[15%] h-0.5 bg-primary rounded-t-full" />}
          </button>
          <button
            onClick={() => setActiveTab("applicants")}
            data-testid="tab-applicants"
            className={`flex-1 py-3 text-sm font-bold transition-colors relative flex items-center justify-center gap-1.5 ${activeTab === "applicants" ? "text-gray-900" : "text-gray-400"}`}
          >
            Zgłoszenia
            {applications.length > 0 && (
              <span className="bg-primary text-white text-xs font-bold rounded-full px-1.5 py-0.5 min-w-[20px] text-center">{applications.length}</span>
            )}
            {activeTab === "applicants" && <motion.div layoutId="campaign-tab" className="absolute bottom-0 left-[15%] right-[15%] h-0.5 bg-primary rounded-t-full" />}
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        {activeTab === "details" ? (
          <div className="px-5 py-5 space-y-4">
            {/* Description card */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <p className="text-[15px] text-gray-700 leading-relaxed whitespace-pre-wrap">{campaign.description}</p>
            </div>

            {/* Info cards grid */}
            <div className="grid grid-cols-2 gap-3">
              {/* Compensation */}
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center mb-2.5">
                  <Tag className="w-4.5 h-4.5 text-primary" />
                </div>
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Wynagrodzenie</p>
                <p className="text-sm font-bold text-gray-900">{campaign.compensationType === "paid" ? "Płatne" : "Barter"}</p>
                {campaign.compensationValue && (
                  <p className="text-xs text-gray-500 mt-0.5">{campaign.compensationValue}{campaign.compensationType === "paid" && !campaign.compensationValue.includes("zł") ? " zł" : ""}</p>
                )}
              </div>

              {/* Category */}
              {categoryConfig && (
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-2.5" style={{ background: `${categoryConfig.hex}15` }}>
                    <categoryConfig.icon className="w-4.5 h-4.5" style={{ color: categoryConfig.hex }} />
                  </div>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Kategoria</p>
                  <p className="text-sm font-bold text-gray-900">{campaign.categories[0]}</p>
                </div>
              )}

              {/* Min followers */}
              {campaign.minFollowers && (
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                  <div className="w-9 h-9 rounded-xl bg-purple-100 flex items-center justify-center mb-2.5">
                    <Users className="w-4.5 h-4.5 text-purple-600" />
                  </div>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Min. followersów</p>
                  <p className="text-sm font-bold text-gray-900">{campaign.minFollowers}</p>
                </div>
              )}

              {/* Duration */}
              {campaign.durationDays && (
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                  <div className="w-9 h-9 rounded-xl bg-orange-100 flex items-center justify-center mb-2.5">
                    <Clock className="w-4.5 h-4.5 text-orange-600" />
                  </div>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Czas trwania</p>
                  <p className="text-sm font-bold text-gray-900">{campaign.durationDays} {campaign.durationDays === 1 ? 'dzień' : 'dni'}</p>
                </div>
              )}
            </div>

            {/* Requirements */}
            {campaign.requirements && campaign.requirements.length > 0 && (
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-3">Wymagania</p>
                <ul className="space-y-2.5">
                  {campaign.requirements.map((req: string, i: number) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                      {req}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Author card */}
            <button
              onClick={() => setLocation(`/profile/${campaign.brandId}`)}
              className="w-full bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center gap-3"
            >
              <div className="w-11 h-11 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden shrink-0">
                {campaign.brand?.avatar ? (
                  <img src={campaign.brand.avatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-sm font-bold text-gray-500">{campaign.brand?.name?.[0] || "?"}</span>
                )}
              </div>
              <div className="flex-1 text-left">
                <p className="text-sm font-semibold text-gray-900">{campaign.brand?.name || "Użytkownik"}</p>
                <p className="text-xs text-gray-400">Zobacz profil autora</p>
              </div>
              <ChevronLeft className="w-4 h-4 text-gray-300 rotate-180" />
            </button>
          </div>
        ) : (
          <div className="p-5 space-y-4">
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {["all", "pending", "accepted", "rejected"].map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  data-testid={`filter-status-${s}`}
                  className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    statusFilter === s ? "bg-gray-900 text-white" : "bg-gray-50 text-gray-500 border border-gray-200"
                  }`}
                >
                  {s === "all" ? "Wszystkie" : STATUS_LABELS[s]?.label || s}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setSortBy(sortBy === "newest" ? "oldest" : sortBy === "oldest" ? "name" : "newest")}
                data-testid="sort-btn"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-50 text-xs font-semibold text-gray-600 border border-gray-200"
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
                {sortBy === "newest" ? "Najnowsze" : sortBy === "oldest" ? "Najstarsze" : "Wg nazwy"}
              </button>
              <span className="text-xs text-gray-400 ml-auto">{filteredApps.length} zgłoszeń</span>
            </div>

            {appsLoading ? (
              <div className="flex justify-center py-12">
                <div className="w-6 h-6 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
              </div>
            ) : filteredApps.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                <p className="text-gray-400 font-medium text-sm">Brak zgłoszeń</p>
              </div>
            ) : (
              filteredApps.map((app: any) => {
                const status = STATUS_LABELS[app.status] || STATUS_LABELS.pending;
                const StatusIcon = status.icon;
                return (
                  <div
                    key={app.id}
                    className="py-4 border-b border-gray-100 last:border-0"
                    data-testid={`applicant-card-${app.id}`}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <button
                        onClick={() => setLocation(`/profile/${app.influencer?.id || app.influencerId}`)}
                        className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-base shrink-0 overflow-hidden"
                        data-testid={`avatar-applicant-${app.id}`}
                      >
                        {app.influencer?.avatar ? (
                          <img src={app.influencer.avatar} alt="" className="w-full h-full rounded-full object-cover" />
                        ) : (
                          app.influencer?.name?.[0] || "?"
                        )}
                      </button>
                      <button onClick={() => setLocation(`/profile/${app.influencer?.id || app.influencerId}`)} className="flex-1 min-w-0 text-left">
                        <p className="font-semibold text-gray-900 text-sm truncate">{app.influencer?.name || "Użytkownik"}</p>
                        <p className="text-xs text-gray-500">@{app.influencer?.username || "user"}</p>
                      </button>
                      <span className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${status.color}`}>
                        <StatusIcon className="w-3.5 h-3.5" />
                        {status.label}
                      </span>
                    </div>

                    {app.influencer?.categories && app.influencer.categories.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-3 ml-14">
                        {app.influencer.categories.slice(0, 3).map((cat: string) => (
                          <span key={cat} className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-gray-100 text-gray-600">{cat}</span>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-2 text-xs text-gray-400 mb-3 ml-14">
                      <Clock className="w-3.5 h-3.5" />
                      {app.createdAt ? timeAgo(app.createdAt) : ""}
                    </div>

                    {isOwner && app.status === "pending" && (
                      <div className="flex gap-2 ml-14">
                        <button
                          onClick={() => statusMutation.mutate({ id: app.id, status: "accepted" })}
                          disabled={statusMutation.isPending}
                          data-testid={`accept-btn-${app.id}`}
                          className="flex-1 bg-green-500 text-white font-semibold py-2.5 rounded-xl text-sm flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Zaakceptuj
                        </button>
                        <button
                          onClick={() => statusMutation.mutate({ id: app.id, status: "rejected" })}
                          disabled={statusMutation.isPending}
                          data-testid={`reject-btn-${app.id}`}
                          className="flex-1 bg-red-50 text-red-600 font-semibold py-2.5 rounded-xl text-sm flex items-center justify-center gap-1.5 border border-red-200"
                        >
                          <XCircle className="w-4 h-4" />
                          Odrzuć
                        </button>
                      </div>
                    )}

                    <div className="flex gap-2 mt-2 ml-14">
                      <button
                        onClick={() => setLocation(`/chat/${app.influencer?.id || app.influencerId}`)}
                        data-testid={`chat-btn-${app.id}`}
                        className="flex-1 bg-gray-50 text-gray-700 font-semibold py-2.5 rounded-xl text-sm flex items-center justify-center gap-1.5 border border-gray-200"
                      >
                        <MessageSquare className="w-4 h-4" />
                        Napisz
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Premium activation modal */}
      {showPremiumModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[80] flex items-end justify-center px-4 pb-8" onClick={() => setShowPremiumModal(false)}>
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-br from-amber-400 to-orange-500 p-6 text-center">
              <Crown className="w-10 h-10 text-white mx-auto mb-2" />
              <h2 className="text-xl font-extrabold text-white">Fame4Help Premium</h2>
              <p className="text-white/80 text-sm mt-1">Wyróżnij swoje ogłoszenie i zdobądź więcej zgłoszeń</p>
            </div>

            <div className="p-6">
              {/* Benefits */}
              <div className="space-y-2 mb-5">
                {["Ogłoszenie na szczycie listy dla wszystkich", "Ciemna karta z kolorowym gradientem", "Złota korona PREMIUM", "30 dni wyróżnienia"].map(b => (
                  <div key={b} className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400 flex-shrink-0" />
                    <span className="text-sm text-gray-700">{b}</span>
                  </div>
                ))}
              </div>

              {/* Color picker */}
              <p className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">Kolor wyróżnienia</p>
              <div className="flex gap-2 mb-5">
                {["#FF1493","#FF8C00","#8B5CF6","#3B82F6","#10B981","#F43F5E","#FBBF24","#06B6D4"].map(c => (
                  <button
                    key={c}
                    onClick={() => setSelectedColor(c)}
                    className="w-8 h-8 rounded-full transition-transform flex-shrink-0"
                    style={{
                      backgroundColor: c,
                      transform: selectedColor === c ? "scale(1.25)" : "scale(1)",
                      boxShadow: selectedColor === c ? `0 0 0 3px white, 0 0 0 5px ${c}` : "none",
                    }}
                  />
                ))}
              </div>

              {/* Preview */}
              <div className="rounded-2xl p-4 mb-5 text-white" style={{
                background: `linear-gradient(135deg, #1a1a1a 0%, #1a1a1a 60%, ${selectedColor}40 100%)`
              }}>
                <div className="flex items-center gap-1.5 mb-1">
                  <Crown className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-amber-400 text-[10px] font-bold uppercase tracking-wider">PREMIUM</span>
                </div>
                <p className="font-bold text-sm truncate">{campaign?.title}</p>
                <p className="text-white/60 text-xs mt-0.5">Podgląd karty</p>
              </div>

              {/* Price + CTA */}
              <button
                disabled={premiumPending}
                onClick={async () => {
                  setPremiumPending(true);
                  try {
                    if (isNativeiOS()) {
                      // ── APPLE IAP (natywna appka iOS) ──
                      const ok = await purchasePremiumIAP(params.id!, selectedColor);
                      if (ok) {
                        toast({ title: "🎉 Premium aktywowane!", description: "Twoje ogłoszenie jest teraz wyróżnione." });
                        queryClient.invalidateQueries({ queryKey: ["campaign", params.id] });
                        setShowPremiumModal(false);
                      }
                    } else {
                      // ── STRIPE (web / PWA) ──
                      const res = await api.createPremiumCheckout({ campaignId: params.id!, premiumColor: selectedColor });
                      if (res.activated) {
                        toast({ title: "🎉 Premium aktywowane!", description: "Twoje ogłoszenie jest teraz wyróżnione." });
                        queryClient.invalidateQueries({ queryKey: ["campaign", params.id] });
                        setShowPremiumModal(false);
                      } else if (res.url) {
                        window.location.href = res.url;
                      }
                    }
                  } catch (err: any) {
                    toast({ title: "Błąd", description: err.message, variant: "destructive" });
                  } finally {
                    setPremiumPending(false);
                  }
                }}
                className="w-full py-4 rounded-2xl font-extrabold text-white text-lg flex items-center justify-center gap-2 disabled:opacity-60"
                style={{ background: `linear-gradient(135deg, #F59E0B, ${selectedColor})` }}
              >
                {premiumPending ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Crown className="w-5 h-5" />
                    Aktywuj Premium — {priceString}
                  </>
                )}
              </button>

              <p className="text-center text-xs text-gray-400 mt-3">Jednorazowa płatność · 30 dni · Bez subskrypcji</p>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}