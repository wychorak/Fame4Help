import { useState } from "react";
import { BottomNav } from "@/components/BottomNav";
import { Search as SearchIcon, SlidersHorizontal, User, Star } from "lucide-react";
import { motion } from "framer-motion";

// Mock Data
const MOCK_CREATORS = [
  {
    id: 1,
    name: "Kuba 'GamerX' Wiśniewski",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop",
    categories: ["Gaming", "Tech"],
    platforms: ["YouTube", "Twitch"],
    followers: "450K",
    rating: 4.9
  },
  {
    id: 2,
    name: "Maja Style",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop",
    categories: ["Moda", "Uroda", "Lifestyle"],
    platforms: ["Instagram", "TikTok"],
    followers: "1.2M",
    rating: 4.8
  },
  {
    id: 3,
    name: "Fit & Zdrowo - Tomek",
    avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&h=150&fit=crop",
    categories: ["Sport", "Zdrowie"],
    platforms: ["Instagram", "YouTube"],
    followers: "85K",
    rating: 5.0
  }
];

export default function Search() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("tworcy");

  return (
    <div className="flex flex-col h-full w-full bg-[#F8F9FA] relative">
      {/* Header & Search */}
      <div className="pt-4 pb-2 px-5 bg-white z-10 sticky top-0 border-b border-gray-100">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 mb-4">Szukaj</h1>
        
        <div className="flex gap-3 mb-4">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <SearchIcon className="h-4 w-4 text-gray-400" />
            </div>
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={activeTab === 'tworcy' ? "Szukaj twórców..." : "Szukaj ofert..."} 
              className="w-full h-11 bg-gray-100/80 border-transparent focus:bg-white focus:ring-1 focus:ring-primary focus:border-primary rounded-xl text-sm pl-10 pr-4 transition-all"
            />
          </div>
          <button className="w-11 h-11 bg-gray-100/80 rounded-xl flex items-center justify-center text-gray-700 hover:bg-gray-200 transition-colors">
            <SlidersHorizontal className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex bg-gray-100/50 p-1 rounded-xl mb-2">
          <button 
            onClick={() => setActiveTab('tworcy')}
            className={`flex-1 py-1.5 text-sm font-semibold rounded-lg transition-all ${
              activeTab === 'tworcy' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
            }`}
          >
            Twórcy
          </button>
          <button 
            onClick={() => setActiveTab('oferty')}
            className={`flex-1 py-1.5 text-sm font-semibold rounded-lg transition-all ${
              activeTab === 'oferty' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
            }`}
          >
            Oferty
          </button>
        </div>
      </div>

      {/* Results List */}
      <div className="flex-1 overflow-y-auto px-5 pt-4 pb-24">
        {activeTab === 'tworcy' && (
          <div className="space-y-4">
            {MOCK_CREATORS.map((creator, index) => (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                key={creator.id} 
                className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex gap-4 items-center"
              >
                <img src={creator.avatar} alt={creator.name} className="w-16 h-16 rounded-full object-cover bg-gray-100" />
                
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-900 truncate text-base">{creator.name}</h3>
                  
                  <div className="flex items-center gap-2 mt-1 mb-2">
                    <span className="text-xs font-semibold text-gray-500">{creator.followers} obsw.</span>
                    <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                    <div className="flex items-center gap-1">
                      <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                      <span className="text-xs font-bold text-gray-700">{creator.rating}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {creator.categories.map((cat) => (
                      <span key={cat} className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-gray-100 text-gray-600">
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {activeTab === 'oferty' && (
           <div className="flex flex-col items-center justify-center h-40 text-center px-6">
              <p className="text-gray-500 text-sm font-medium">Przejdź na stronę główną, aby przeglądać oferty.</p>
           </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}