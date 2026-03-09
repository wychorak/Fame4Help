import { BottomNav } from "@/components/BottomNav";
import { Search as SearchIcon, Briefcase } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { useState } from "react";

function timeLabel(date: string | Date) {
  const d = new Date(date);
  const now = new Date();
  const diff = Math.floor((now.getTime() - d.getTime()) / 1000);
  if (diff < 60) return "teraz";
  if (diff < 3600) return `${Math.floor(diff / 60)} min`;
  if (diff < 86400) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return d.toLocaleDateString("pl-PL", { weekday: 'short' });
}

export default function Messages() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [activeFolder, setActiveFolder] = useState("Główny");

  const { data: conversations = [], isLoading } = useQuery({
    queryKey: ["conversations"],
    queryFn: api.getConversations,
    enabled: !!user,
    refetchInterval: 5000,
  });

  return (
    <div className="flex flex-col h-full w-full bg-white relative">
      <div className="pt-4 pb-2 px-5 bg-white z-10">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 mb-4">Wiadomości</h1>
        
        <div className="relative mb-4">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <SearchIcon className="h-4 w-4 text-gray-400" />
          </div>
          <input type="text" placeholder="Szukaj konwersacji..." className="w-full h-10 bg-gray-100/80 border-transparent focus:bg-white focus:ring-1 focus:ring-primary focus:border-primary rounded-xl text-sm pl-10 pr-4" />
        </div>

        <div className="flex gap-2">
          <button onClick={() => setActiveFolder("Główny")} className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${activeFolder === "Główny" ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600"}`}>
            Główny
          </button>
          <button onClick={() => setActiveFolder("Spam")} className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${activeFolder === "Spam" ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600"}`}>
            Spam
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pt-2 pb-24">
        {isLoading ? (
          <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" /></div>
        ) : conversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-center px-6">
            <p className="text-gray-400 font-medium">Brak wiadomości</p>
            <p className="text-xs text-gray-400 mt-1">Rozpocznij konwersację z profilem twórcy lub marki</p>
          </div>
        ) : (
          conversations.map((convo: any) => (
            <button key={convo.user.id} onClick={() => setLocation(`/chat/${convo.user.id}`)} className="w-full p-3 flex items-center gap-3 hover:bg-gray-50 rounded-2xl transition-colors text-left">
              <div className="relative">
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xl">
                  {convo.user.avatar ? <img src={convo.user.avatar} alt="" className="w-full h-full rounded-full object-cover" /> : convo.user.name[0]}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-baseline mb-0.5">
                  <h3 className="font-semibold text-gray-900 truncate">{convo.user.name}</h3>
                  <span className={`text-xs whitespace-nowrap ml-2 ${convo.unreadCount > 0 ? 'text-primary font-bold' : 'text-gray-400 font-medium'}`}>
                    {convo.lastMessage?.createdAt ? timeLabel(convo.lastMessage.createdAt) : ""}
                  </span>
                </div>
                {convo.campaignTitle && (
                  <div className="flex items-center gap-1 mb-0.5">
                    <Briefcase className="w-3 h-3 text-primary" />
                    <span className="text-[11px] font-semibold text-primary truncate">{convo.campaignTitle}</span>
                  </div>
                )}
                <p className={`text-sm truncate ${convo.unreadCount > 0 ? 'text-gray-900 font-semibold' : 'text-gray-500'}`}>
                  {convo.lastMessage?.text || ""}
                </p>
              </div>
              {convo.unreadCount > 0 && (
                <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center text-[10px] font-bold text-white ml-1">
                  {convo.unreadCount}
                </div>
              )}
            </button>
          ))
        )}
      </div>

      <BottomNav />
    </div>
  );
}