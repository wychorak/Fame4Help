import { useState } from "react";
import { BottomNav } from "@/components/BottomNav";
import { Search as SearchIcon, SlidersHorizontal, Star } from "lucide-react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useLocation } from "wouter";

export default function Search() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("tworcy");
  const [, setLocation] = useLocation();

  const { data: results = [], isLoading } = useQuery({
    queryKey: ["search", searchQuery, activeTab],
    queryFn: () => api.searchUsers(searchQuery, activeTab === "tworcy" ? "influencer" : "brand"),
    enabled: true,
  });

  return (
    <div className="flex flex-col h-full w-full bg-[#F8F9FA] relative">
      <div className="pt-4 pb-2 px-5 bg-white z-10 sticky top-0 border-b border-gray-100">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 mb-4">Szukaj</h1>
        
        <div className="flex gap-3 mb-4">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <SearchIcon className="h-4 w-4 text-gray-400" />
            </div>
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={activeTab === 'tworcy' ? "Szukaj twórców..." : "Szukaj marek..."} 
              className="w-full h-11 bg-gray-100/80 border-transparent focus:bg-white focus:ring-1 focus:ring-primary focus:border-primary rounded-xl text-sm pl-10 pr-4 transition-all"
            />
          </div>
          <button className="w-11 h-11 bg-gray-100/80 rounded-xl flex items-center justify-center text-gray-700 hover:bg-gray-200 transition-colors">
            <SlidersHorizontal className="w-5 h-5" />
          </button>
        </div>

        <div className="flex bg-gray-100/50 p-1 rounded-xl mb-2">
          <button onClick={() => setActiveTab('tworcy')} className={`flex-1 py-1.5 text-sm font-semibold rounded-lg transition-all ${activeTab === 'tworcy' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}>
            Twórcy
          </button>
          <button onClick={() => setActiveTab('marki')} className={`flex-1 py-1.5 text-sm font-semibold rounded-lg transition-all ${activeTab === 'marki' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}>
            Marki
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pt-4 pb-24">
        {isLoading ? (
          <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" /></div>
        ) : results.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-center px-6">
            <p className="text-gray-400 font-medium">{searchQuery ? "Brak wyników" : "Wpisz zapytanie"}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {results.map((u: any, index: number) => (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                key={u.id} 
                onClick={() => setLocation(`/chat/${u.id}`)}
                className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex gap-4 items-center cursor-pointer hover:bg-gray-50 transition-colors"
              >
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-2xl">
                  {u.avatar ? <img src={u.avatar} alt="" className="w-full h-full rounded-full object-cover" /> : u.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-900 truncate text-base">{u.name}</h3>
                  <p className="text-xs text-gray-500 font-medium mb-2">@{u.username}</p>
                  {u.categories && u.categories.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {u.categories.map((cat: string) => (
                        <span key={cat} className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-gray-100 text-gray-600">{cat}</span>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}