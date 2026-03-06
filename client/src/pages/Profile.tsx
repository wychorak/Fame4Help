import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { BottomNav } from "@/components/BottomNav";
import { Settings, Edit3, Heart, Megaphone, Tag, ChevronLeft, MessageSquare } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api";

function timeAgo(date: string | Date) {
  const d = new Date(date);
  const now = new Date();
  const diff = Math.floor((now.getTime() - d.getTime()) / 1000);
  if (diff < 3600) return `${Math.floor(diff / 60)} min temu`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} godz. temu`;
  return `${Math.floor(diff / 86400)} dni temu`;
}

export default function Profile() {
  const [activeTab, setActiveTab] = useState("portfolio");
  const [, setLocation] = useLocation();
  const { user: authUser } = useAuth();
  const params = useParams<{ id: string }>();
  const viewingId = params.id;
  const isOwnProfile = !viewingId || viewingId === authUser?.id;

  const { data: viewedUser } = useQuery({
    queryKey: ["user", viewingId],
    queryFn: () => api.getUser(viewingId!),
    enabled: !!viewingId && !isOwnProfile,
  });

  const profileUser = isOwnProfile ? authUser : viewedUser;

  const { data: userCampaigns = [] } = useQuery({
    queryKey: ["user-campaigns", profileUser?.id],
    queryFn: () => api.getUserCampaigns(profileUser!.id),
    enabled: !!profileUser,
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

  const tabs = profileUser.role === "brand"
    ? [
        { key: "campaigns", label: "Ogłoszenia" },
        { key: "portfolio", label: "Portfolio" },
        { key: "achievements", label: "Osiągnięcia" },
      ]
    : [
        { key: "portfolio", label: "Portfolio" },
        { key: "campaigns", label: "Ogłoszenia" },
        { key: "achievements", label: "Osiągnięcia" },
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
              <button onClick={() => setLocation('/support')} className="w-10 h-10 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-sm relative group overflow-hidden">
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
          <div className="w-36 h-36 rounded-full border-[6px] border-white overflow-hidden shadow-sm bg-primary/10 relative flex items-center justify-center">
            {profileUser.avatar ? (
              <img src={profileUser.avatar} alt={profileUser.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-4xl font-bold text-primary">{profileUser.name[0]}</span>
            )}
            {isOwnProfile && (
              <button className="absolute bottom-1 right-1 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md">
                <Edit3 className="w-4 h-4 text-gray-700" />
              </button>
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

        {profileUser.platforms && profileUser.platforms.length > 0 && (
          <div className="grid grid-cols-2 gap-3 mb-6">
            {profileUser.platforms.map((p: any, i: number) => (
              <div key={i} className="bg-[#F8F9FA] p-4 rounded-2xl border border-gray-100/50">
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2 h-2 rounded-full bg-primary"></span>
                  <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">{p.name}</p>
                </div>
                <p className="text-xl font-black text-gray-900">{p.followers}</p>
              </div>
            ))}
          </div>
        )}

        {profileUser.rateRange && (
          <div className="bg-[#F8F9FA] p-4 rounded-2xl border border-gray-100/50 mb-6">
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Stawka</p>
            </div>
            <p className="text-xl font-black text-gray-900">{profileUser.rateRange}</p>
          </div>
        )}

        {profileUser.categories && profileUser.categories.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            {profileUser.categories.map((cat: string) => (
              <span key={cat} className="text-sm font-semibold px-4 py-2 rounded-full bg-gray-100 text-gray-700">{cat}</span>
            ))}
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
            userCampaigns.length > 0 ? (
              <div className="space-y-3">
                {userCampaigns.map((campaign: any) => (
                  <div
                    key={campaign.id}
                    onClick={() => setLocation(`/campaign/${campaign.id}`)}
                    className="bg-white p-4 rounded-2xl shadow-ios border border-gray-50 cursor-pointer hover:shadow-md transition-shadow"
                    data-testid={`campaign-card-${campaign.id}`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-bold text-gray-900 text-base leading-snug flex-1 mr-2">{campaign.title}</h3>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                        campaign.compensationType === "paid" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
                      }`}>
                        {campaign.compensationType === "paid" ? "Płatne" : "Barter"}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 line-clamp-2 mb-3">{campaign.description}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs text-gray-400">
                        <Tag className="w-3.5 h-3.5" />
                        {campaign.compensationValue || (campaign.compensationType === "paid" ? "Płatne" : "Barter")}
                      </div>
                      {campaign.createdAt && (
                        <span className="text-xs text-gray-400">{timeAgo(campaign.createdAt)}</span>
                      )}
                    </div>
                    {campaign.categories && campaign.categories.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {campaign.categories.slice(0, 3).map((cat: string) => (
                          <span key={cat} className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-gray-100 text-gray-600">{cat}</span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Megaphone className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-400 font-medium">Brak ogłoszeń</p>
                {isOwnProfile && profileUser.role === "brand" && (
                  <button onClick={() => setLocation("/create")} className="text-primary font-semibold text-sm mt-2" data-testid="create-campaign-link">
                    Dodaj pierwsze ogłoszenie
                  </button>
                )}
              </div>
            )
          ) : (
            profileUser.achievements && profileUser.achievements.length > 0 ? (
              <div className="space-y-3">
                {profileUser.achievements.map((ach: any, i: number) => (
                  <div key={i} className="bg-white p-5 rounded-2xl shadow-ios border border-gray-50 flex items-center justify-between">
                    <span className="font-bold text-gray-900 text-lg">{ach.title}</span>
                    <span className="text-sm text-primary font-bold bg-primary/10 px-3 py-1.5 rounded-lg">{ach.year}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12"><p className="text-gray-400 font-medium">Brak osiągnięć</p></div>
            )
          )}
        </motion.div>
      </div>

      <BottomNav />
    </div>
  );
}