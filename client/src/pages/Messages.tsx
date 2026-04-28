import { Search as SearchIcon, Briefcase, UserPlus, Check, X, MessageCircle } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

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
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: conversations = [], isLoading } = useQuery({
    queryKey: ["conversations"],
    queryFn: api.getConversations,
    enabled: !!user,
    refetchInterval: 8000,
  });

  const { data: pendingRequests = [] } = useQuery({
    queryKey: ["pending-requests"],
    queryFn: api.getPendingRequests,
    enabled: !!user,
    refetchInterval: 8000,
  });

  const respondMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "accepted" | "declined" }) =>
      api.respondToRequest(id, status),
    onSuccess: (_, vars) => {
      toast({
        title: vars.status === "accepted" ? "Zaakceptowano" : "Odrzucono",
        description: vars.status === "accepted"
          ? "Prośba zaakceptowana — możesz teraz rozmawiać!"
          : "Prośba o wiadomość została odrzucona.",
      });
      queryClient.invalidateQueries({ queryKey: ["pending-requests"] });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
    onError: (err: any) => toast({ title: "Błąd", description: err.message, variant: "destructive" }),
  });

  const pendingCount = pendingRequests.length;
  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredConversations = normalizedSearch
    ? conversations.filter((convo: any) => {
        const name = String(convo.user?.name || "").toLowerCase();
        const username = String(convo.user?.username || "").toLowerCase();
        const lastMessage = String(convo.lastMessage?.text || "").toLowerCase();
        const campaignTitle = String(convo.campaignTitle || "").toLowerCase();
        return (
          name.includes(normalizedSearch) ||
          username.includes(normalizedSearch) ||
          lastMessage.includes(normalizedSearch) ||
          campaignTitle.includes(normalizedSearch)
        );
      })
    : conversations;

  return (
    <div className="flex flex-col min-h-full w-full bg-white relative">
      <div className="pt-2 pb-2 px-5 bg-white z-10">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 mb-4">Wiadomości</h1>

        <div className="relative mb-4">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <SearchIcon className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Szukaj konwersacji..."
            className="w-full h-10 bg-gray-100/80 border-transparent focus:bg-white focus:ring-1 focus:ring-primary focus:border-primary rounded-xl text-sm pl-10 pr-4"
          />
        </div>

        <div className="flex gap-2">
          <button onClick={() => setActiveFolder("Główny")} className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${activeFolder === "Główny" ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600"}`}>
            Główny
          </button>
          <button onClick={() => setActiveFolder("Prośby")} className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors relative ${activeFolder === "Prośby" ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600"}`}>
            Prośby
            {pendingCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-[10px] font-bold text-white">
                {pendingCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="flex-1 px-2 pt-2 pb-4">
        {activeFolder === "Główny" ? (
          <>
            {isLoading ? (
              <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" /></div>
            ) : filteredConversations.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-center px-6">
                <MessageCircle className="w-10 h-10 text-gray-200 mb-3" />
                <p className="text-gray-400 font-medium">
                  {normalizedSearch ? "Brak wyników" : "Brak wiadomości"}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {normalizedSearch
                    ? "Spróbuj innej frazy wyszukiwania"
                    : "Rozpocznij konwersację z profilem twórcy lub marki"}
                </p>
              </div>
            ) : (
              filteredConversations.map((convo: any) => (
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
          </>
        ) : (
          /* Prośby tab */
          <>
            {pendingRequests.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-center px-6">
                <UserPlus className="w-10 h-10 text-gray-200 mb-3" />
                <p className="text-gray-400 font-medium">Brak próśb</p>
                <p className="text-xs text-gray-400 mt-1">Tutaj zobaczysz prośby o wiadomość od innych użytkowników</p>
              </div>
            ) : (
              <AnimatePresence>
                {pendingRequests.map((req: any) => (
                  <motion.div
                    key={req.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    className="bg-white border border-gray-100 rounded-2xl p-4 mb-3 mx-1 shadow-sm"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg flex-shrink-0">
                        {req.sender?.avatar ? <img src={req.sender.avatar} alt="" className="w-full h-full rounded-full object-cover" /> : (req.sender?.name?.[0] || "?")}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 text-sm">{req.sender?.name || "Użytkownik"}</h3>
                        <p className="text-[11px] text-gray-400 font-medium">@{req.sender?.username || "..."} · {req.sender?.role === "influencer" ? "Twórca" : "Marka"}</p>
                      </div>
                      <span className="text-[10px] text-gray-400 font-medium whitespace-nowrap">
                        {req.createdAt ? timeLabel(req.createdAt) : ""}
                      </span>
                    </div>

                    <div className="bg-gray-50 rounded-xl p-3 mb-3">
                      <p className="text-sm text-gray-700 leading-relaxed">{req.message}</p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => respondMutation.mutate({ id: req.id, status: "declined" })}
                        disabled={respondMutation.isPending}
                        className="flex-1 py-2.5 rounded-xl bg-gray-100 text-gray-600 font-semibold text-sm hover:bg-gray-200 transition-colors flex items-center justify-center gap-1.5"
                      >
                        <X className="w-4 h-4" />
                        Odrzuć
                      </button>
                      <button
                        onClick={() => respondMutation.mutate({ id: req.id, status: "accepted" })}
                        disabled={respondMutation.isPending}
                        className="flex-1 py-2.5 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary/90 transition-colors flex items-center justify-center gap-1.5"
                      >
                        <Check className="w-4 h-4" />
                        Akceptuj
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </>
        )}
      </div>
    </div>
  );
}
