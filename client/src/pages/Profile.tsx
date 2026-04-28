import { useState, useRef } from "react";
import { useLocation, useParams } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Settings, Heart, ChevronLeft, MessageSquare, Camera, Plus, X, Image as ImageIcon, Star } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api";
import { getCategoryConfig } from "@/lib/categoryConfig";
import { useToast } from "@/hooks/use-toast";
import { ReviewModal, StarRating } from "@/components/ReviewModal";

export default function Profile() {
  const [activeTab, setActiveTab] = useState("portfolio");
  const [, setLocation] = useLocation();
  const { user: authUser } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const portfolioFileRef = useRef<HTMLInputElement>(null);
  const params = useParams<{ id: string }>();
  const viewingId = params.id;
  const isOwnProfile = !viewingId || viewingId === authUser?.id;

  const [selectedPost, setSelectedPost] = useState<any | null>(null);
  const [showReviewModal, setShowReviewModal] = useState(false);

  const avatarMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("avatar", file);
      const res = await fetch("/api/upload/avatar", { method: "POST", body: formData });
      if (!res.ok) { const err = await res.json(); throw new Error(err.message); }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auth"] });
      toast({ title: "Zaktualizowano!", description: "Zdjęcie profilowe zostało zmienione." });
    },
    onError: (err: any) => toast({ title: "Błąd", description: err.message, variant: "destructive" }),
  });

  const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  const MAX_SIZE = 5 * 1024 * 1024;

  const validateFile = (file: File): string | null => {
    if (!ALLOWED_TYPES.includes(file.type)) return "Dozwolone formaty: JPEG, PNG, WebP, GIF";
    if (file.size > MAX_SIZE) return "Maksymalny rozmiar pliku to 5 MB";
    return null;
  };

  const portfolioMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch("/api/upload/portfolio", { method: "POST", body: formData });
      if (!res.ok) { const err = await res.json(); throw new Error(err.message); }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auth"] });
      toast({ title: "Dodano zdjęcie!" });
    },
    onError: (err: any) => toast({ title: "Błąd", description: err.message, variant: "destructive" }),
  });

  const deletePostMutation = useMutation({
    mutationFn: async (index: number) => {
      const res = await fetch(`/api/portfolio/${index}`, { method: "DELETE" });
      if (!res.ok) { const err = await res.json(); throw new Error(err.message); }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auth"] });
      toast({ title: "Usunięto post" });
    },
    onError: (err: any) => toast({ title: "Błąd", description: err.message, variant: "destructive" }),
  });

  const { data: viewedUser } = useQuery({
    queryKey: ["user", viewingId],
    queryFn: () => api.getUser(viewingId!),
    enabled: !!viewingId && !isOwnProfile,
  });

  const profileUser = isOwnProfile ? authUser : viewedUser;

  const { data: userCampaigns } = useQuery({
    queryKey: ["user-campaigns", profileUser?.id],
    queryFn: () => api.getCampaigns(),
    select: (data) => data.filter((c: any) => c.brandId === profileUser?.id),
    enabled: !!profileUser?.id,
  });

  const { data: favoritedCampaigns } = useQuery({
    queryKey: ["favoritedCampaigns"],
    queryFn: api.getFavoritedCampaigns,
    enabled: isOwnProfile && !!profileUser?.id,
  });

  const { data: myApplications } = useQuery({
    queryKey: ["myApplications"],
    queryFn: api.getMyApplications,
    enabled: isOwnProfile && profileUser?.role !== "brand" && !!profileUser?.id,
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ["reviews", profileUser?.id],
    queryFn: () => api.getUserReviews(profileUser!.id),
    enabled: !!profileUser?.id,
  });

  const avgRating = reviews.length > 0
    ? reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviews.length
    : 0;

  if (!profileUser) {
    if (!authUser && isOwnProfile) {
      return (
        <div className="flex flex-col h-full w-full items-center justify-center bg-white">
          <p className="text-gray-500 mb-4">Zaloguj się, aby zobaczyć swój profil</p>
          <button onClick={() => setLocation("/role")} className="text-primary font-semibold" data-testid="login-link">Zaloguj się</button>
        </div>
      );
    }
    return (
      <div className="flex flex-col h-full w-full items-center justify-center bg-white">
        <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const isBrand = profileUser.role === "brand";
  const accentColor = isBrand ? "#8B5CF6" : "#8ACE00";

  const tabs = [
    { key: "portfolio", label: "Portfolio" },
    { key: "campaigns", label: isBrand ? "Ogłoszenia" : "Zgłoszenia" },
    { key: "reviews", label: `Opinie${reviews.length > 0 ? ` (${reviews.length})` : ""}` },
    ...(isOwnProfile ? [{ key: "favorites", label: "Polubione" }] : []),
  ];

  const legacyPortfolioPosts = Array.isArray(profileUser.achievements)
    ? (profileUser.achievements as any[])
        .map((item: any) => (typeof item?.image === "string" ? item.image : null))
        .filter(Boolean)
    : [];
  const portfolioPosts: string[] = Array.isArray(profileUser.photos) && profileUser.photos.length > 0
    ? profileUser.photos
    : legacyPortfolioPosts;

  return (
    <div className="flex flex-col min-h-full w-full bg-white relative -mt-10">
      <div className="relative h-56 bg-gray-100">
        <div className="w-full h-full" style={{
          background: isBrand
            ? 'linear-gradient(135deg, rgba(139,92,246,0.25) 0%, rgba(168,85,247,0.15) 50%, rgba(139,92,246,0.05) 100%)'
            : 'linear-gradient(135deg, rgba(138,206,0,0.2) 0%, rgba(59,130,246,0.1) 100%)'
        }} />
        <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-black/20" />

        {!isOwnProfile && (
          <button
            onClick={() => window.history.back()}
            className="absolute top-4 left-4 w-10 h-10 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-sm"
            data-testid="back-btn"
          >
            <ChevronLeft className="w-5 h-5 text-gray-700" />
          </button>
        )}

        <div className="absolute top-4 right-4 flex gap-2">
          {isOwnProfile ? (
            <>
              <button onClick={() => setLocation('/support')} className="w-10 h-10 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-sm relative group overflow-hidden" data-testid="button-support">
                <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 2 }} className="absolute inset-0 bg-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                <Heart className="w-5 h-5 text-red-500 fill-red-500" />
              </button>
              <button onClick={() => setLocation('/settings')} className="w-10 h-10 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-sm" data-testid="settings-btn">
                <Settings className="w-5 h-5 text-gray-700" />
              </button>
            </>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={() => setShowReviewModal(true)}
                className="w-10 h-10 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-sm"
                data-testid="review-btn"
              >
                <Star className="w-5 h-5 text-amber-400" />
              </button>
              <button
                onClick={() => setLocation(`/chat/${profileUser.id}`)}
                className="w-10 h-10 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-sm"
                data-testid="chat-btn"
              >
                <MessageSquare className="w-5 h-5" style={{ color: accentColor }} />
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="px-6 -mt-20 relative z-10">
        <div className="flex justify-between items-end mb-4">
          <div className="relative">
            <div className="w-32 h-32 rounded-full border-4 border-white overflow-hidden shadow-lg flex items-center justify-center" style={{ backgroundColor: `${accentColor}15` }}>
              {profileUser.avatar ? (
                <img src={profileUser.avatar} alt={profileUser.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-4xl font-bold" style={{ color: accentColor }}>{profileUser.name[0]}</span>
              )}
            </div>
            {isOwnProfile && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const err = validateFile(file);
                    if (err) { toast({ title: "Błąd", description: err, variant: "destructive" }); return; }
                    avatarMutation.mutate(file);
                  }}
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={avatarMutation.isPending}
                  className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full flex items-center justify-center shadow-md border-2 border-white z-10"
                  style={{ backgroundColor: accentColor }}
                  data-testid="btn-change-avatar"
                >
                  {avatarMutation.isPending ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Camera className="w-4 h-4 text-white" />
                  )}
                </button>
              </>
            )}
          </div>
        </div>

        <div className="mb-6">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-[26px] font-extrabold text-gray-900 leading-tight" data-testid="profile-name">{profileUser.name}</h1>
            {reviews.length > 0 && <StarRating rating={avgRating} count={reviews.length} />}
          </div>
          <p className="font-semibold text-sm mb-3" style={{ color: accentColor }} data-testid="profile-username">@{profileUser.username}</p>
          {profileUser.bio && <p className="text-[15px] text-gray-600 leading-relaxed max-w-[95%]">{profileUser.bio}</p>}
          <span className={`inline-block mt-2 text-xs font-semibold px-3 py-1 rounded-full ${isBrand ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'}`}>
            {isBrand ? 'Marka' : 'Twórca'}
          </span>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {profileUser.platforms && profileUser.platforms.length > 0 && profileUser.platforms.map((p: any, i: number) => {
            const url = p.url ? (p.url.startsWith('http') ? p.url : `https://${p.url}`) : null;
            const isMain = profileUser.socialLinks?.mainPlatform && p.name.toLowerCase() === profileUser.socialLinks.mainPlatform.toLowerCase();
            const mainClass = isMain ? 'ring-2 ring-yellow-400 bg-yellow-50 border-yellow-200' : 'bg-[#F8F9FA] border-gray-100/50';
            return url ? (
              <a key={i} href={url} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border hover:opacity-80 transition-colors ${mainClass}`}>
                {isMain && <svg className="w-3 h-3 text-yellow-500 fill-yellow-500" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>}
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accentColor }}></span>
                <span className={`text-xs font-bold uppercase ${isMain ? 'text-yellow-700' : 'text-gray-500'}`}>{p.name}</span>
              </a>
            ) : (
              <div key={i} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${mainClass}`}>
                {isMain && <svg className="w-3 h-3 text-yellow-500 fill-yellow-500" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>}
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accentColor }}></span>
                <span className={`text-xs font-bold uppercase ${isMain ? 'text-yellow-700' : 'text-gray-500'}`}>{p.name}</span>
              </div>
            );
          })}
          {profileUser.socialLinks?.followersRange && (
            <div className="flex items-center gap-1.5 bg-[#F8F9FA] px-3 py-1.5 rounded-full border border-gray-100/50">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
              <span className="text-xs font-bold text-gray-500 uppercase">Followers</span>
              <span className="text-xs font-black text-gray-900">{profileUser.socialLinks.followersRange}</span>
            </div>
          )}
        </div>

        {profileUser.categories && profileUser.categories.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            {profileUser.categories.map((cat: string) => {
              const config = getCategoryConfig(cat);
              return (
                <span key={cat} className={`text-sm font-semibold px-4 py-2 rounded-full ${config.badge}`}>{cat}</span>
              );
            })}
          </div>
        )}

        <div className="flex border-b border-gray-100 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              data-testid={`tab-${tab.key}`}
              className={`flex-1 pb-4 text-sm font-bold transition-colors relative ${activeTab === tab.key ? 'text-gray-900' : 'text-gray-400'}`}
            >
              {tab.label}
              {activeTab === tab.key && <motion.div layoutId="profile-tab" className="absolute bottom-0 left-[10%] right-[10%] h-1 rounded-t-full" style={{ backgroundColor: accentColor }} />}
            </button>
          ))}
        </div>

        <motion.div key={activeTab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
          {activeTab === 'portfolio' ? (
            <div className="space-y-4">
              <p className="text-xs text-gray-400 text-center px-4 leading-relaxed">
                Dodaj maks. 3 zdjęcia, które bez słów pokażą Twoje osiągnięcia
              </p>

              {portfolioPosts.length > 0 ? (
                <div className={`grid gap-2 ${portfolioPosts.length === 1 ? 'grid-cols-1' : portfolioPosts.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
                  {portfolioPosts.map((postUrl: string, i: number) => (
                    <div key={i} className="relative aspect-square rounded-2xl overflow-hidden bg-gray-100 cursor-pointer" data-testid={`portfolio-post-${i}`}>
                      <img 
                        src={postUrl} 
                        alt="" 
                        onClick={() => setSelectedPost({ image: postUrl, index: i })}
                        className="w-full h-full object-cover" 
                      />
                      {isOwnProfile && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deletePostMutation.mutate(i);
                          }}
                          disabled={deletePostMutation.isPending}
                          className="absolute top-2 right-2 w-7 h-7 bg-black/60 backdrop-blur-sm rounded-full flex items-center justify-center"
                          data-testid={`btn-delete-post-${i}`}
                        >
                          <X className="w-3.5 h-3.5 text-white" />
                        </button>
                      )}
                    </div>
                  ))}
                  {isOwnProfile && portfolioPosts.length < 3 && (
                    <div
                      onClick={() => portfolioFileRef.current?.click()}
                      className="aspect-square rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-1 cursor-pointer"
                      style={{ borderColor: `${accentColor}40` }}
                      data-testid="btn-add-portfolio"
                    >
                      <Plus className="w-6 h-6" style={{ color: accentColor }} />
                      <span className="text-[10px] font-semibold text-gray-400">{portfolioPosts.length}/3</span>
                    </div>
                  )}
                </div>
              ) : isOwnProfile ? (
                <div
                  onClick={() => portfolioFileRef.current?.click()}
                  className="w-full border-2 border-dashed rounded-2xl p-8 flex flex-col items-center gap-2 cursor-pointer"
                  style={{ borderColor: `${accentColor}40` }}
                  data-testid="btn-add-portfolio"
                >
                  <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: `${accentColor}15` }}>
                    <ImageIcon className="w-6 h-6" style={{ color: accentColor }} />
                  </div>
                  <span className="text-sm font-semibold text-gray-500">Dodaj zdjęcie (0/3)</span>
                  <span className="text-[10px] text-gray-400">JPEG, PNG, WebP, GIF · maks. 5 MB</span>
                </div>
              ) : (
                <div className="text-center py-12"><p className="text-gray-400 font-medium">Brak zdjęć w portfolio</p></div>
              )}

              <input
                ref={portfolioFileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const err = validateFile(file);
                  if (err) { toast({ title: "Błąd", description: err, variant: "destructive" }); return; }
                  portfolioMutation.mutate(file);
                  e.target.value = "";
                }}
              />
            </div>
          ) : activeTab === 'campaigns' ? (
            isBrand ? (
              userCampaigns && userCampaigns.length > 0 ? (
                <div className="space-y-3">
                  {userCampaigns.map((camp: any) => (
                    <div
                      key={camp.id}
                      onClick={() => setLocation(`/campaign/${camp.id}`)}
                      className="bg-white p-4 rounded-2xl shadow-ios border border-gray-100 flex items-center gap-4 cursor-pointer hover:bg-gray-50 transition-colors"
                    >
                      <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center"
                        style={{ backgroundColor: `${getCategoryConfig(camp.categories?.[0])?.hex}18` }}>
                        {camp.image ? (
                          <img src={camp.image} alt="" className="w-full h-full object-cover" />
                        ) : (() => {
                          const cfg = getCategoryConfig(camp.categories?.[0]);
                          const Icon = cfg.icon;
                          return <Icon className="w-7 h-7" style={{ color: cfg.hex }} />;
                        })()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-gray-900 truncate">{camp.title}</h4>
                        <p className="text-xs text-gray-500 line-clamp-2 mt-1">{camp.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12"><p className="text-gray-400 font-medium">Brak aktywnych ogłoszeń</p></div>
              )
            ) : (
              myApplications && myApplications.length > 0 ? (
                <div className="space-y-3">
                  {myApplications.map((app: any) => {
                    const statusMap: Record<string, { label: string; color: string }> = {
                      pending:  { label: "Oczekujące",    color: "bg-amber-100 text-amber-700" },
                      accepted: { label: "Zaakceptowane", color: "bg-green-100 text-green-700" },
                      rejected: { label: "Odrzucone",     color: "bg-red-100 text-red-700" },
                    };
                    const st = statusMap[app.status] || statusMap.pending;
                    const cfg = getCategoryConfig(app.campaign?.categories?.[0]);
                    const Icon = cfg.icon;
                    return (
                      <div
                        key={app.id}
                        onClick={() => setLocation(`/campaign/${app.campaignId}`)}
                        className="bg-white p-4 rounded-2xl shadow-ios border border-gray-100 flex items-center gap-4 cursor-pointer hover:bg-gray-50 transition-colors"
                      >
                        <div className="w-14 h-14 rounded-xl flex-shrink-0 flex items-center justify-center"
                          style={{ backgroundColor: `${cfg.hex}18` }}>
                          {app.campaign?.image
                            ? <img src={app.campaign.image} alt="" className="w-full h-full object-cover rounded-xl" />
                            : <Icon className="w-6 h-6" style={{ color: cfg.hex }} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-gray-900 truncate text-sm">{app.campaign?.title || "Ogłoszenie"}</h4>
                          <p className="text-xs text-gray-400 mt-0.5">{app.campaign?.brand?.name || ""}</p>
                          <span className={`inline-block mt-1.5 text-[10px] font-semibold px-2 py-0.5 rounded-full ${st.color}`}>
                            {st.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-400 font-medium">Brak zgłoszeń</p>
                  <p className="text-xs text-gray-300 mt-1">Aplikuj na ogłoszenia, aby je tutaj zobaczyć</p>
                </div>
              )
            )
          ) : activeTab === 'reviews' ? (
            reviews.length > 0 ? (
              <div className="space-y-3">
                {reviews.map((rev: any) => (
                  <div key={rev.id} className="bg-white p-4 rounded-2xl shadow-ios border border-gray-100">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary text-sm overflow-hidden flex-shrink-0">
                        {rev.reviewer?.avatar
                          ? <img src={rev.reviewer.avatar} alt="" className="w-full h-full object-cover" />
                          : rev.reviewer?.name?.[0] || "?"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-gray-900 text-sm">{rev.reviewer?.name || "Anonimowy"}</p>
                        <div className="flex gap-0.5 mt-0.5">
                          {[1,2,3,4,5].map(s => (
                            <Star key={s} className="w-3 h-3" fill={rev.rating >= s ? "#F59E0B" : "none"} stroke={rev.rating >= s ? "#F59E0B" : "#D1D5DB"} />
                          ))}
                        </div>
                      </div>
                      <span className="text-[10px] text-gray-400">{new Date(rev.createdAt).toLocaleDateString("pl-PL")}</span>
                    </div>
                    {rev.comment && <p className="text-sm text-gray-600 leading-relaxed">{rev.comment}</p>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Star className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                <p className="text-gray-400 font-medium">Brak opinii</p>
                <p className="text-xs text-gray-300 mt-1">Opinie pojawią się po zakończonych współpracach</p>
              </div>
            )
          ) : (
            favoritedCampaigns && favoritedCampaigns.length > 0 ? (
              <div className="space-y-3">
                {favoritedCampaigns.map((camp: any) => (
                  <div 
                    key={camp.id} 
                    onClick={() => setLocation(`/campaign/${camp.id}`)}
                    className="bg-white p-4 rounded-2xl shadow-ios border border-gray-100 flex items-center gap-4 cursor-pointer hover:bg-gray-50 transition-colors"
                    data-testid={`fav-campaign-${camp.id}`}
                  >
                    <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center"
                      style={{ backgroundColor: `${getCategoryConfig(camp.categories?.[0])?.hex}18` }}>
                      {camp.image ? (
                        <img src={camp.image} alt="" className="w-full h-full object-cover" />
                      ) : (() => {
                        const cfg = getCategoryConfig(camp.categories?.[0]);
                        const Icon = cfg.icon;
                        return <Icon className="w-7 h-7" style={{ color: cfg.hex }} />;
                      })()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-gray-900 truncate">{camp.title}</h4>
                      <p className="text-xs text-gray-500 mt-0.5">{camp.brand?.name || ""}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${camp.compensationType === "paid" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"}`}>
                          {camp.compensationType === "paid" ? "Płatne" : "Barter"}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Heart className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                <p className="text-gray-400 font-medium">Brak polubionych ogłoszeń</p>
                <p className="text-xs text-gray-300 mt-1">Polub ogłoszenia, aby je tutaj zobaczyć</p>
              </div>
            )
          )}
        </motion.div>
      </div>

      {!isOwnProfile && profileUser && (
        <ReviewModal
          open={showReviewModal}
          onClose={() => setShowReviewModal(false)}
          reviewedId={profileUser.id}
          reviewedName={profileUser.name}
        />
      )}

      <AnimatePresence>
        {selectedPost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black z-[60] flex flex-col items-center justify-center"
            onClick={() => setSelectedPost(null)}
          >
            <button
              onClick={() => setSelectedPost(null)}
              className="absolute top-6 right-6 w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center z-10"
              data-testid="btn-close-post"
            >
              <X className="w-5 h-5 text-white" />
            </button>

            <img 
              src={selectedPost.image} 
              alt="" 
              className="max-w-full max-h-[80vh] object-contain" 
              onClick={(e) => e.stopPropagation()}
            />

            {isOwnProfile && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deletePostMutation.mutate(selectedPost.index);
                  setSelectedPost(null);
                }}
                disabled={deletePostMutation.isPending}
                className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-red-500/90 text-white font-semibold px-6 py-3 rounded-full"
                data-testid="btn-delete-from-modal"
              >
                Usuń zdjęcie
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}