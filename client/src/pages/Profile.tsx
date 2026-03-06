import { useState } from "react";
import { motion } from "framer-motion";
import { BottomNav } from "@/components/BottomNav";
import { Settings, Image as ImageIcon, MapPin, Link as LinkIcon, Edit3, Grid, List } from "lucide-react";

export default function Profile() {
  const [activeTab, setActiveTab] = useState("portfolio");
  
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
    <div className="flex flex-col h-full w-full bg-white relative pb-20">
      {/* Header Image & Actions */}
      <div className="relative h-48 bg-gray-100">
        <img 
          src={user.photos[0]} 
          alt="Cover" 
          className="w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-white to-transparent" />
        
        <div className="absolute top-4 right-4 flex gap-2">
          <button className="w-10 h-10 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center shadow-sm">
            <Edit3 className="w-5 h-5 text-gray-700" />
          </button>
          <button className="w-10 h-10 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center shadow-sm">
            <Settings className="w-5 h-5 text-gray-700" />
          </button>
        </div>
      </div>

      <div className="px-5 -mt-16 relative z-10">
        {/* Avatar */}
        <div className="w-32 h-32 rounded-full border-4 border-white overflow-hidden shadow-lg mb-4 bg-white">
          <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
        </div>

        {/* Info */}
        <div className="mb-5">
          <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
          <p className="text-primary font-medium">{user.username}</p>
          <p className="text-sm text-gray-600 mt-2 leading-relaxed">{user.bio}</p>
        </div>

        {/* Stats & Categories */}
        <div className="flex flex-wrap gap-2 mb-6">
          <div className="bg-gray-50 px-4 py-2 rounded-xl border border-gray-100">
            <p className="text-xs text-gray-500 uppercase font-semibold">Zasięg</p>
            <p className="font-bold text-gray-900">{user.followers}</p>
          </div>
          <div className="bg-gray-50 px-4 py-2 rounded-xl border border-gray-100">
            <p className="text-xs text-gray-500 uppercase font-semibold">Stawka</p>
            <p className="font-bold text-gray-900">{user.rateRange}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {user.categories.map(cat => (
            <span key={cat} className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-primary/10 text-primary">
              {cat}
            </span>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100 mb-4">
          <button 
            onClick={() => setActiveTab('portfolio')}
            className={`flex-1 pb-3 text-sm font-semibold transition-colors relative ${activeTab === 'portfolio' ? 'text-gray-900' : 'text-gray-400'}`}
          >
            Portfolio
            {activeTab === 'portfolio' && (
              <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>
          <button 
            onClick={() => setActiveTab('achievements')}
            className={`flex-1 pb-3 text-sm font-semibold transition-colors relative ${activeTab === 'achievements' ? 'text-gray-900' : 'text-gray-400'}`}
          >
            Osiągnięcia
            {activeTab === 'achievements' && (
              <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>
        </div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'portfolio' ? (
            <div className="grid grid-cols-3 gap-1">
              {user.photos.map((photo, i) => (
                <div key={i} className="aspect-square bg-gray-100 rounded-sm overflow-hidden">
                  <img src={photo} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {user.achievements.map((ach, i) => (
                <div key={i} className="bg-gray-50 p-4 rounded-2xl border border-gray-100 flex items-center justify-between">
                  <span className="font-semibold text-gray-900">{ach.title}</span>
                  <span className="text-xs text-primary font-bold bg-primary/10 px-2 py-1 rounded-md">{ach.year}</span>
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