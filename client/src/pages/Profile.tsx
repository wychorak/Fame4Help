import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { BottomNav } from "@/components/BottomNav";
import { Settings, Edit3, Heart, MessageSquare } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function Profile() {
  const [activeTab, setActiveTab] = useState("portfolio");
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="flex flex-col h-full w-full items-center justify-center bg-white">
        <p className="text-gray-500 mb-4">Zaloguj się, aby zobaczyć swój profil</p>
        <button onClick={() => setLocation("/role")} className="text-primary font-semibold">Zaloguj się</button>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full bg-white relative pb-20 overflow-y-auto">
      <div className="relative h-56 bg-gray-100">
        <div className="w-full h-full bg-gradient-to-br from-primary/20 to-blue-500/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-black/20" />
        
        <div className="absolute top-4 right-4 flex gap-2">
          <button onClick={() => setLocation('/support')} className="w-10 h-10 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-sm relative group overflow-hidden">
            <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 2 }} className="absolute inset-0 bg-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            <Heart className="w-5 h-5 text-red-500 fill-red-500" />
          </button>
          <button onClick={() => setLocation('/settings')} className="w-10 h-10 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-sm">
            <Settings className="w-5 h-5 text-gray-700" />
          </button>
        </div>
      </div>

      <div className="px-6 -mt-20 relative z-10">
        <div className="flex justify-between items-end mb-4">
          <div className="w-36 h-36 rounded-full border-[6px] border-white overflow-hidden shadow-sm bg-primary/10 relative flex items-center justify-center">
            {user.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-4xl font-bold text-primary">{user.name[0]}</span>
            )}
            <button className="absolute bottom-1 right-1 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md">
              <Edit3 className="w-4 h-4 text-gray-700" />
            </button>
          </div>
        </div>

        <div className="mb-6">
          <h1 className="text-[26px] font-extrabold text-gray-900 leading-tight">{user.name}</h1>
          <p className="text-primary font-semibold text-sm mb-3">@{user.username}</p>
          {user.bio && <p className="text-[15px] text-gray-600 leading-relaxed max-w-[95%]">{user.bio}</p>}
        </div>

        {user.platforms && user.platforms.length > 0 && (
          <div className="grid grid-cols-2 gap-3 mb-6">
            {user.platforms.map((p: any, i: number) => (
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

        {user.rateRange && (
          <div className="bg-[#F8F9FA] p-4 rounded-2xl border border-gray-100/50 mb-6">
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Stawka</p>
            </div>
            <p className="text-xl font-black text-gray-900">{user.rateRange}</p>
          </div>
        )}

        {user.categories && user.categories.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            {user.categories.map((cat: string) => (
              <span key={cat} className="text-sm font-semibold px-4 py-2 rounded-full bg-gray-100 text-gray-700">{cat}</span>
            ))}
          </div>
        )}

        <div className="flex border-b border-gray-100 mb-6">
          <button onClick={() => setActiveTab('portfolio')} className={`flex-1 pb-4 text-base font-bold transition-colors relative ${activeTab === 'portfolio' ? 'text-gray-900' : 'text-gray-400'}`}>
            Portfolio
            {activeTab === 'portfolio' && <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-[10%] right-[10%] h-1 bg-primary rounded-t-full" />}
          </button>
          <button onClick={() => setActiveTab('achievements')} className={`flex-1 pb-4 text-base font-bold transition-colors relative ${activeTab === 'achievements' ? 'text-gray-900' : 'text-gray-400'}`}>
            Osiągnięcia
            {activeTab === 'achievements' && <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-[10%] right-[10%] h-1 bg-primary rounded-t-full" />}
          </button>
        </div>

        <motion.div key={activeTab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
          {activeTab === 'portfolio' ? (
            user.photos && user.photos.length > 0 ? (
              <div className="grid grid-cols-3 gap-2">
                {user.photos.map((photo: string, i: number) => (
                  <div key={i} className="aspect-square bg-gray-100 rounded-xl overflow-hidden shadow-sm">
                    <img src={photo} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12"><p className="text-gray-400 font-medium">Brak zdjęć w portfolio</p></div>
            )
          ) : (
            user.achievements && user.achievements.length > 0 ? (
              <div className="space-y-3">
                {user.achievements.map((ach: any, i: number) => (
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