import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, Tag, Users, Clock, CheckCircle, XCircle, ArrowUpDown, MessageSquare, ShieldAlert, Pencil, Crown, Heart } from "lucide-react";
import { useLocation, useParams } from "wouter";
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
            <button
              onClick={() => setLocation(`/edit/${params.id}`)}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${isPremium ? 'bg-white/10 hover:bg-white/20' : 'bg-primary/10 hover:bg-primary/20'}`}
              data-testid="edit-campaign-btn"
            >
              <Pencil className={`w-4 h-4 ${isPremium ? 'text-white' : 'text-primary'}`} />
            </button>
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
    </div>
  );
}