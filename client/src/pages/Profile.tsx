import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { BottomNav } from "@/components/BottomNav";
import { Settings, Image as ImageIcon, MapPin, Link as LinkIcon, Edit3, Grid, List, Heart, MessageSquare } from "lucide-react";

export default function Profile() {
  const [activeTab, setActiveTab] = useState("portfolio");
  const [, setLocation] = useLocation();
  
  // Mock data for influencer
  const user = {
    name: "Anna Kowalska",
    username: "@annakowalska",
    bio: "Lifestyle, Moda & Podróże. Tworzę estetyczny content i pokazuję piękno codzienności ✨ Współprace -> DM",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop",
    followers: "125K",
    platforms: [
      { name: "Instagram", value: "85K" },
      { name: "TikTok", value: "40K" }
    ],
    categories: ["Moda", "Lifestyle", "Podróże"],
    rateRange: "500-2000 PLN",
    photos: [
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=300&h=300&fit=crop",
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=300&h=300&fit=crop",
      "https://images.unsplash.com/photo-1509305717900-84f40e786d82?w=300&h=300&fit=crop",
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=300&h=300&fit=crop",
      "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=300&h=300&fit=crop",
      "https://images.unsplash.com/photo-1550614000-4b95d4ed89fa?w=300&h=300&fit=crop",
    ],
    achievements: [
      { title: "Ambasadorka Zara", year: "2023" },
      { title: "Kampania Sephora", year: "2022" }
    ]
  };

  return (
    <div className="flex flex-col h-full w-full bg-white relative pb-20 overflow-y-auto">
      {/* Header Image & Actions */}
      <div className="relative h-56 bg-gray-100">
        <img 
          src={user.photos[0]} 
          alt="Cover" 
          className="w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-black/20" />
        
        <div className="absolute top-4 right-4 flex gap-2">
           <button 
            onClick={() => setLocation('/support')}
            className="w-10 h-10 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-sm relative group overflow-hidden"
          >
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute inset-0 bg-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity"
            />
            <Heart className="w-5 h-5 text-red-500 fill-red-500" />
          </button>
          <button 
            onClick={() => setLocation('/settings')}
            className="w-10 h-10 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-sm"
          >
            <Settings className="w-5 h-5 text-gray-700" />
          </button>
        </div>
      </div>

      <div className="px-6 -mt-20 relative z-10">
        <div className="flex justify-between items-end mb-4">
          {/* Avatar */}
          <div className="w-36 h-36 rounded-full border-[6px] border-white overflow-hidden shadow-sm bg-white relative">
            <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            <button className="absolute bottom-1 right-1 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md">
                <Edit3 className="w-4 h-4 text-gray-700" />
            </button>
          </div>
          
          <div className="flex gap-2 pb-2">
            <button 
              onClick={() => setLocation('/chat/1')}
              className="px-4 h-10 bg-gray-100 text-gray-900 rounded-full font-semibold text-sm flex items-center gap-2 hover:bg-gray-200 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              Wiadomość
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="mb-6">
          <h1 className="text-[26px] font-extrabold text-gray-900 leading-tight">{user.name}</h1>
          <p className="text-primary font-semibold text-sm mb-3">{user.username}</p>
          <p className="text-[15px] text-gray-600 leading-relaxed max-w-[95%]">{user.bio}</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-[#F8F9FA] p-4 rounded-2xl border border-gray-100/50">
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-primary"></span>
              <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Zasięg</p>
            </div>
            <p className="text-xl font-black text-gray-900">{user.followers}</p>
          </div>
          <div className="bg-[#F8F9FA] p-4 rounded-2xl border border-gray-100/50">
            <div className="flex items-center gap-2 mb-1">
               <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Stawka</p>
            </div>
            <p className="text-xl font-black text-gray-900">{user.rateRange}</p>
          </div>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-2 mb-8">
          {user.categories.map(cat => (
            <span key={cat} className="text-sm font-semibold px-4 py-2 rounded-full bg-gray-100 text-gray-700">
              {cat}
            </span>
          ))}
        </div>

        {/* Tabs - Designed like the screenshot */}
        <div className="flex border-b border-gray-100 mb-6">
          <button 
            onClick={() => setActiveTab('portfolio')}
            className={`flex-1 pb-4 text-base font-bold transition-colors relative ${activeTab === 'portfolio' ? 'text-gray-900' : 'text-gray-400'}`}
          >
            Portfolio
            {activeTab === 'portfolio' && (
              <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-[10%] right-[10%] h-1 bg-primary rounded-t-full" />
            )}
          </button>
          <button 
            onClick={() => setActiveTab('achievements')}
            className={`flex-1 pb-4 text-base font-bold transition-colors relative ${activeTab === 'achievements' ? 'text-gray-900' : 'text-gray-400'}`}
          >
            Osiągnięcia
            {activeTab === 'achievements' && (
              <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-[10%] right-[10%] h-1 bg-primary rounded-t-full" />
            )}
          </button>
        </div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'portfolio' ? (
            <div className="grid grid-cols-3 gap-2">
              {user.photos.map((photo, i) => (
                <div key={i} className="aspect-square bg-gray-100 rounded-xl overflow-hidden shadow-sm">
                  <img src={photo} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {user.achievements.map((ach, i) => (
                <div key={i} className="bg-white p-5 rounded-2xl shadow-ios border border-gray-50 flex items-center justify-between">
                  <span className="font-bold text-gray-900 text-lg">{ach.title}</span>
                  <span className="text-sm text-primary font-bold bg-primary/10 px-3 py-1.5 rounded-lg">{ach.year}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      <BottomNav />
    </div>
  );
}