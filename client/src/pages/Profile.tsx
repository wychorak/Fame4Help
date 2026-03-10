import { useState, useRef } from "react";
import { useLocation, useParams } from "wouter";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { BottomNav } from "@/components/BottomNav";
import { Settings, Edit3, Heart, ChevronLeft, MessageSquare, Tag, Camera } from "lucide-react";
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
  const params = useParams<{ id: string }>();
  const viewingId = params.id;
  const isOwnProfile = !viewingId || viewingId === authUser?.id;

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

  const tabs = [
    { key: "portfolio", label: "Portfolio" },
    { key: "campaigns", label: "Ogłoszenia" },
    ...(isOwnProfile ? [{ key: "favorites", label: "Polubione" }] : []),
  ];

  return (
    <div className="flex flex-col h-full w-full bg-white relative pb-20 overflow-y-auto">
      <div className="relative h-56 bg-gray-100">
        <div className="w-full h-full bg-gradient-to-br from-primary/20 to-blue-500/10" />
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
              <MessageSquare className="w-5 h-5 text-primary" />
            </button>
          )}
        </div>
      </div>

      <div className="px-6 -mt-20 relative z-10">
        <div className="flex justify-between items-end mb-4">
          <div className="relative">
            <div className="w-32 h-32 rounded-full border-4 border-white overflow-hidden shadow-lg bg-primary/10 flex items-center justify-center">
              {profileUser.avatar ? (
                <img src={profileUser.avatar} alt={profileUser.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-4xl font-bold text-primary">{profileUser.name[0]}</span>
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
                  className="absolute -bottom-1 -right-1 w-9 h-9 bg-primary rounded-full flex items-center justify-center shadow-md border-2 border-white z-10"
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
          <p className="text-primary font-semibold text-sm mb-3" data-testid="profile-username">@{profileUser.username}</p>
          {profileUser.bio && <p className="text-[15px] text-gray-600 leading-relaxed max-w-[95%]">{profileUser.bio}</p>}
          {!isOwnProfile && profileUser.role && (
            <span className={`inline-block mt-2 text-xs font-semibold px-3 py-1 rounded-full ${profileUser.role === 'brand' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
              {profileUser.role === 'brand' ? 'Marka' : 'Twórca'}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {profileUser.platforms && profileUser.platforms.length > 0 && profileUser.platforms.map((p: any, i: number) => {
            const url = p.url ? (p.url.startsWith('http') ? p.url : `https://${p.url}`) : null;
            return url ? (
              <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 bg-[#F8F9FA] px-3 py-1.5 rounded-full border border-gray-100/50 hover:bg-gray-100 transition-colors">
                <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                <span className="text-xs font-bold text-gray-500 uppercase">{p.name}</span>
              </a>
            ) : (
              <div key={i} className="flex items-center gap-1.5 bg-[#F8F9FA] px-3 py-1.5 rounded-full border border-gray-100/50">
                <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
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
              {activeTab === tab.key && <motion.div layoutId="profile-tab" className="absolute bottom-0 left-[10%] right-[10%] h-1 bg-primary rounded-t-full" />}
            </button>
          ))}
        </div>

        <motion.div key={activeTab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
          {activeTab === 'portfolio' ? (
            profileUser.photos && profileUser.photos.length > 0 ? (
              <div className="grid grid-cols-3 gap-2">
                {profileUser.photos.map((photo: string, i: number) => (
                  <div key={i} className="aspect-square bg-gray-100 rounded-xl overflow-hidden shadow-sm">
                    <img src={photo} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12"><p className="text-gray-400 font-medium">Brak zdjęć w portfolio</p></div>
            )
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

      <BottomNav />
    </div>
  );
}