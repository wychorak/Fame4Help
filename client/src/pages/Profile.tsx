import { useState, useRef } from "react";
import { useLocation, useParams } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { BottomNav } from "@/components/BottomNav";
import { Settings, Heart, ChevronLeft, MessageSquare, Camera, Plus, X, Image as ImageIcon } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api";
import { getCategoryConfig } from "@/lib/categoryConfig";
import { useToast } from "@/hooks/use-toast";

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

  const [showPostModal, setShowPostModal] = useState(false);
  const [postDescription, setPostDescription] = useState("");
  const [postFile, setPostFile] = useState<File | null>(null);
  const [postPreview, setPostPreview] = useState<string | null>(null);
  const [selectedPost, setSelectedPost] = useState<any | null>(null);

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

  const portfolioMutation = useMutation({
    mutationFn: async ({ file, description }: { file: File; description: string }) => {
      const formData = new FormData();
      formData.append("image", file);
      formData.append("description", description);
      const res = await fetch("/api/upload/portfolio", { method: "POST", body: formData });
      if (!res.ok) { const err = await res.json(); throw new Error(err.message); }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auth"] });
      setShowPostModal(false);
      setPostFile(null);
      setPostPreview(null);
      setPostDescription("");
      toast({ title: "Dodano post!" });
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

  if (!profileUser) {
    if (!authUser && isOwnProfile) {
      return (
        <div className="flex flex-col h-full w-full items-center justify-center bg-white">
          <p className="text-gray-500 mb-4">Zaloguj się, aby zobaczyć swój profil</p>
          <button onClick={() => setLocation("/role")} className="text-primary font-semibold" data-testid="login-link">Zaloguj się</button>
          <BottomNav />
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
    { key: "campaigns", label: "Ogłoszenia" },
    ...(isOwnProfile ? [{ key: "favorites", label: "Polubione" }] : []),
  ];

  const portfolioPosts = (profileUser.achievements as any[]) || [];

  const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="flex flex-col min-h-full w-full bg-white relative">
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
            <button
              onClick={() => setLocation(`/chat/${profileUser.id}`)}
              className="w-10 h-10 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-sm"
              data-testid="chat-btn"
            >
              <MessageSquare className="w-5 h-5" style={{ color: accentColor }} />
            </button>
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
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) avatarMutation.mutate(file);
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
          <h1 className="text-[26px] font-extrabold text-gray-900 leading-tight" data-testid="profile-name">{profileUser.name}</h1>
          <p className="font-semibold text-sm mb-3" style={{ color: accentColor }} data-testid="profile-username">@{profileUser.username}</p>
          {profileUser.bio && <p className="text-[15px] text-gray-600 leading-relaxed max-w-[95%]">{profileUser.bio}</p>}
          <span className={`inline-block mt-2 text-xs font-semibold px-3 py-1 rounded-full ${isBrand ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'}`}>
            {isBrand ? 'Marka' : 'Twórca'}
          </span>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {profileUser.platforms && profileUser.platforms.length > 0 && profileUser.platforms.map((p: any, i: number) => {
            const url = p.url ? (p.url.startsWith('http') ? p.url : `https://${p.url}`) : null;
            return url ? (
              <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 bg-[#F8F9FA] px-3 py-1.5 rounded-full border border-gray-100/50 hover:bg-gray-100 transition-colors">
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accentColor }}></span>
                <span className="text-xs font-bold text-gray-500 uppercase">{p.name}</span>
              </a>
            ) : (
              <div key={i} className="flex items-center gap-1.5 bg-[#F8F9FA] px-3 py-1.5 rounded-full border border-gray-100/50">
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accentColor }}></span>
                <span className="text-xs font-bold text-gray-500 uppercase">{p.name}</span>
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
              {isOwnProfile && portfolioPosts.length < 3 && (
                <button
                  onClick={() => setShowPostModal(true)}
                  className="w-full border-2 border-dashed rounded-2xl p-6 flex flex-col items-center gap-2 transition-colors hover:bg-gray-50"
                  style={{ borderColor: `${accentColor}40` }}
                  data-testid="btn-add-portfolio"
                >
                  <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: `${accentColor}15` }}>
                    <Plus className="w-6 h-6" style={{ color: accentColor }} />
                  </div>
                  <span className="text-sm font-semibold text-gray-500">Dodaj post ({portfolioPosts.length}/3)</span>
                </button>
              )}
              {portfolioPosts.length > 0 ? (
                <div className="space-y-3">
                  {portfolioPosts.map((post: any, i: number) => (
                    <div key={i} className="bg-white rounded-2xl shadow-ios border border-gray-100 overflow-hidden group cursor-pointer hover:shadow-lg transition-shadow" data-testid={`portfolio-post-${i}`}>
                      <div className="relative aspect-[4/3] bg-gray-100" onClick={() => setSelectedPost({ ...post, index: i })}>
                        <img 
                          src={post.image} 
                          alt="" 
                          className="w-full h-full object-cover group-hover:opacity-90 transition-opacity" 
                        />
                        {isOwnProfile && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deletePostMutation.mutate(i);
                            }}
                            disabled={deletePostMutation.isPending}
                            className="absolute top-2 right-2 w-8 h-8 bg-black/60 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-black/80 transition-colors opacity-0 group-hover:opacity-100"
                            data-testid={`btn-delete-post-${i}`}
                          >
                            <X className="w-4 h-4 text-white" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : !isOwnProfile ? (
                <div className="text-center py-12"><p className="text-gray-400 font-medium">Brak postów w portfolio</p></div>
              ) : null}
            </div>
          ) : activeTab === 'campaigns' ? (
            userCampaigns && userCampaigns.length > 0 ? (
              <div className="space-y-3">
                {userCampaigns.map((camp: any) => (
                  <div 
                    key={camp.id} 
                    onClick={() => setLocation(`/campaign/${camp.id}`)}
                    className="bg-white p-4 rounded-2xl shadow-ios border border-gray-100 flex items-center gap-4 cursor-pointer hover:bg-gray-50 transition-colors"
                  >
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                      {camp.image ? (
                        <img src={camp.image} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-primary font-bold">F4H</div>
                      )}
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
            favoritedCampaigns && favoritedCampaigns.length > 0 ? (
              <div className="space-y-3">
                {favoritedCampaigns.map((camp: any) => (
                  <div 
                    key={camp.id} 
                    onClick={() => setLocation(`/campaign/${camp.id}`)}
                    className="bg-white p-4 rounded-2xl shadow-ios border border-gray-100 flex items-center gap-4 cursor-pointer hover:bg-gray-50 transition-colors"
                    data-testid={`fav-campaign-${camp.id}`}
                  >
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-red-50 flex-shrink-0 flex items-center justify-center">
                      {camp.image ? (
                        <img src={camp.image} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <Heart className="w-6 h-6 text-red-400" />
                      )}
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

      <AnimatePresence>
        {selectedPost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-end justify-center"
            onClick={() => setSelectedPost(null)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full max-w-lg rounded-t-3xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="relative aspect-[4/3] bg-gray-100 flex-shrink-0">
                <img src={selectedPost.image} alt="" className="w-full h-full object-cover" />
                <button
                  onClick={() => setSelectedPost(null)}
                  className="absolute top-4 right-4 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center hover:bg-black/70 transition-colors"
                  data-testid="btn-close-post"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {selectedPost.description && (
                  <div>
                    <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{selectedPost.description}</p>
                  </div>
                )}
                {isOwnProfile && (
                  <button
                    onClick={() => {
                      deletePostMutation.mutate(selectedPost.index);
                      setSelectedPost(null);
                    }}
                    disabled={deletePostMutation.isPending}
                    className="w-full bg-red-50 text-red-600 font-semibold py-3 rounded-xl hover:bg-red-100 transition-colors"
                    data-testid="btn-delete-from-modal"
                  >
                    Usuń post
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showPostModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] flex items-end justify-center"
            onClick={() => setShowPostModal(false)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full max-w-lg rounded-t-3xl p-6 space-y-4"
            >
              <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto" />
              <h3 className="text-lg font-bold text-gray-900">Nowy post</h3>

              <input
                ref={portfolioFileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setPostFile(file);
                    setPostPreview(URL.createObjectURL(file));
                  }
                }}
              />

              {postPreview ? (
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-gray-100">
                  <img src={postPreview} alt="" className="w-full h-full object-cover" />
                  <button onClick={() => { setPostFile(null); setPostPreview(null); }} className="absolute top-2 right-2 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center">
                    <X className="w-4 h-4 text-white" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => portfolioFileRef.current?.click()}
                  className="w-full aspect-[4/3] border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-gray-50 transition-colors"
                  data-testid="btn-select-image"
                >
                  <ImageIcon className="w-10 h-10 text-gray-300" />
                  <span className="text-sm font-medium text-gray-400">Wybierz zdjęcie</span>
                </button>
              )}

              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-700">Opis (max 100 słów)</label>
                <textarea
                  value={postDescription}
                  onChange={(e) => {
                    const words = e.target.value.trim().split(/\s+/).filter(Boolean);
                    if (words.length <= 100) setPostDescription(e.target.value);
                  }}
                  placeholder="Opisz ten post..."
                  className="w-full h-24 border border-gray-200 rounded-xl p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
                  data-testid="input-post-description"
                />
                <p className="text-xs text-gray-400 text-right">{wordCount(postDescription)}/100 słów</p>
              </div>

              <button
                onClick={() => { if (postFile) portfolioMutation.mutate({ file: postFile, description: postDescription }); }}
                disabled={!postFile || portfolioMutation.isPending}
                className="w-full h-14 rounded-xl text-base font-bold text-white disabled:opacity-50 transition-colors"
                style={{ backgroundColor: accentColor }}
                data-testid="btn-submit-post"
              >
                {portfolioMutation.isPending ? "Przesyłanie..." : "Dodaj post"}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <BottomNav />
    </div>
  );
}