import { useState, useRef, useEffect, useMemo } from "react";
import { useLocation, useParams } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, MoreVertical, Send, Image as ImageIcon, Flag, Ban, CheckCheck, Briefcase, Lock, AlertTriangle, UserPlus, Clock, CheckCircle2, XCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format, isToday, isYesterday } from "date-fns";
import { pl } from "date-fns/locale";

export default function Chat() {
  const [, setLocation] = useLocation();
  const params = useParams<{ id: string }>();
  const otherUserId = params.id!;
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [inputValue, setInputValue] = useState("");
  const [requestMessage, setRequestMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showBlockConfirm, setShowBlockConfirm] = useState(false);

  const { data: otherUser } = useQuery({
    queryKey: ["user", otherUserId],
    queryFn: () => api.getUser(otherUserId),
  });

  const { data: campaignContext, isLoading: contextLoading } = useQuery({
    queryKey: ["campaign-context", otherUserId],
    queryFn: () => api.getCampaignContext(otherUserId),
    enabled: !!user,
  });

  const { data: messageRequestStatus, isLoading: requestLoading } = useQuery({
    queryKey: ["message-request-status", otherUserId],
    queryFn: () => api.getMessageRequestStatus(otherUserId),
    enabled: !!user,
  });

  const { data: blockStatus } = useQuery({
    queryKey: ["block-status", otherUserId],
    queryFn: () => api.checkBlocked(otherUserId),
    enabled: !!user,
  });

  const { data: messages = [] } = useQuery({
    queryKey: ["messages", otherUserId],
    queryFn: () => api.getMessages(otherUserId),
    refetchInterval: 3000,
  });

  const isBlockedChat = blockStatus?.blocked === true;
  const hasCollaboration = !!campaignContext;
  const hasAcceptedRequest = messageRequestStatus?.status === "accepted";
  const hasPendingRequest = messageRequestStatus?.status === "pending";
  const hasDeclinedRequest = messageRequestStatus?.status === "declined";
  const isSentByMe = messageRequestStatus?.senderId === user?.id;
  const canChat = (hasCollaboration || hasAcceptedRequest) && !isBlockedChat;

  const groupedMessages = useMemo(() => {
    const groups: { [key: string]: any[] } = {};
    messages.forEach((msg: any) => {
      const date = new Date(msg.createdAt);
      let dateStr = format(date, "d MMMM yyyy", { locale: pl });
      if (isToday(date)) dateStr = "Dzisiaj";
      else if (isYesterday(date)) dateStr = "Wczoraj";

      if (!groups[dateStr]) {
        groups[dateStr] = [];
      }
      groups[dateStr].push(msg);
    });
    return groups;
  }, [messages]);

  const sendMutation = useMutation({
    mutationFn: (text: string) => api.sendMessage({ receiverId: otherUserId, text }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["messages", otherUserId] });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
    onError: (err: any) => toast({ title: "Błąd", description: err.message, variant: "destructive" }),
  });

  const sendRequestMutation = useMutation({
    mutationFn: (message: string) => api.sendMessageRequest({ receiverId: otherUserId, message }),
    onSuccess: () => {
      toast({ title: "Wysłano!", description: "Prośba o wiadomość została wysłana. Czekaj na odpowiedź." });
      setRequestMessage("");
      queryClient.invalidateQueries({ queryKey: ["message-request-status", otherUserId] });
    },
    onError: (err: any) => toast({ title: "Błąd", description: err.message, variant: "destructive" }),
  });

  const respondMutation = useMutation({
    mutationFn: (status: "accepted" | "declined") => api.respondToRequest(messageRequestStatus?.id ?? "", status),
    onSuccess: (_, status) => {
      toast({
        title: status === "accepted" ? "Zaakceptowano!" : "Odrzucono",
        description: status === "accepted" ? "Możesz teraz rozmawiać!" : "Prośba została odrzucona.",
      });
      queryClient.invalidateQueries({ queryKey: ["message-request-status", otherUserId] });
      queryClient.invalidateQueries({ queryKey: ["messages", otherUserId] });
      queryClient.invalidateQueries({ queryKey: ["pending-requests"] });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
    onError: (err: any) => toast({ title: "Błąd", description: err.message, variant: "destructive" }),
  });

  const blockMutation = useMutation({
    mutationFn: () => api.blockUser(otherUserId),
    onSuccess: () => {
      toast({ title: "Zablokowano", description: `${otherUser?.name || "Użytkownik"} został zablokowany.` });
      setShowBlockConfirm(false);
      queryClient.invalidateQueries({ queryKey: ["messages", otherUserId] });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      queryClient.invalidateQueries({ queryKey: ["block-status", otherUserId] });
      setLocation("/messages");
    },
    onError: (err: any) => toast({ title: "Błąd", description: err.message, variant: "destructive" }),
  });

  const scrollToBottom = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const update = () => {
      const vv = window.visualViewport;
      const h = vv ? vv.height : window.innerHeight;
      document.documentElement.style.setProperty('--chat-vh', String(Math.floor(h)));
      setTimeout(scrollToBottom, 50);
    };
    update();
    const vv = window.visualViewport;
    if (vv) {
      vv.addEventListener("resize", update);
      vv.addEventListener("scroll", update);
    }
    window.addEventListener("resize", update);
    return () => {
      if (vv) {
        vv.removeEventListener("resize", update);
        vv.removeEventListener("scroll", update);
      }
      window.removeEventListener("resize", update);
      document.documentElement.style.removeProperty('--chat-vh');
    };
  }, []);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || !canChat) return;
    sendMutation.mutate(inputValue);
    setInputValue("");
    inputRef.current?.focus();
  };

  const handleSendRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestMessage.trim()) return;
    sendRequestMutation.mutate(requestMessage);
  };

  const handleReport = () => {
    const name = otherUser?.name || "Użytkownik";
    setLocation(`/report?type=user&userId=${otherUserId}&userName=${encodeURIComponent(name)}`);
  };

  const isSystemMessage = (text: string) => {
    const lowerText = text.toLowerCase();
    return text.includes("🎉") ||
           (lowerText.includes("zgłoszenie") && lowerText.includes("kampanii"));
  };

  // Determine what to show in the bottom area
  const renderBottomBar = () => {
    if (isBlockedChat) {
      return (
        <div className="flex items-center justify-center gap-2 py-2 text-red-400">
          <Ban className="w-4 h-4" />
          <span className="text-sm font-medium">Użytkownik zablokowany</span>
        </div>
      );
    }

    if (canChat) {
      return (
        <form onSubmit={handleSend} className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              toast({
                title: "Wkrótce",
                description: "Wysyłanie zdjęć w czacie dodamy w kolejnej aktualizacji.",
              })
            }
            className="w-10 h-10 flex-shrink-0 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ImageIcon className="w-5 h-5" />
          </button>
          <div className="flex-1 relative">
            <Input
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onFocus={() => setTimeout(scrollToBottom, 300)}
              placeholder="Napisz wiadomość..."
              className="h-11 bg-gray-100/80 border-transparent focus-visible:bg-white focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary rounded-full text-sm pl-4 pr-4 w-full shadow-none"
            />
          </div>
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className={`w-11 h-11 flex-shrink-0 flex items-center justify-center rounded-full transition-all ${inputValue.trim() ? 'bg-primary text-white shadow-md shadow-primary/30' : 'bg-gray-100 text-gray-400'}`}
          >
            <Send className="w-5 h-5 ml-0.5" />
          </button>
        </form>
      );
    }

    // Pending request sent by me
    if (hasPendingRequest && isSentByMe) {
      return (
        <div className="flex items-center justify-center gap-2 py-2 text-amber-500">
          <Clock className="w-4 h-4" />
          <span className="text-sm font-medium">Oczekiwanie na akceptację prośby...</span>
        </div>
      );
    }

    // Pending request received — show accept/decline
    if (hasPendingRequest && !isSentByMe) {
      return (
        <div className="flex flex-col gap-2">
          <div className="bg-amber-50 rounded-xl p-3 border border-amber-100">
            <p className="text-xs text-amber-700 font-medium mb-1">Wiadomość od {otherUser?.name}:</p>
            <p className="text-sm text-gray-700">{messageRequestStatus?.message}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => respondMutation.mutate("declined")}
              disabled={respondMutation.isPending}
              className="flex-1 py-2.5 rounded-xl bg-gray-100 text-gray-600 font-semibold text-sm hover:bg-gray-200 transition-colors flex items-center justify-center gap-1.5"
            >
              <XCircle className="w-4 h-4" />
              Odrzuć
            </button>
            <button
              onClick={() => respondMutation.mutate("accepted")}
              disabled={respondMutation.isPending}
              className="flex-1 py-2.5 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary/90 transition-colors flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              Akceptuj
            </button>
          </div>
        </div>
      );
    }

    // Declined
    if (hasDeclinedRequest) {
      return (
        <div className="flex items-center justify-center gap-2 py-2 text-gray-400">
          <XCircle className="w-4 h-4" />
          <span className="text-sm font-medium">Prośba o wiadomość została odrzucona</span>
        </div>
      );
    }

    // No relationship — show request form
    return (
      <form onSubmit={handleSendRequest} className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-gray-500 mb-1">
          <UserPlus className="w-4 h-4" />
          <span className="text-xs font-medium">Wyślij prośbę o wiadomość</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex-1 relative">
            <Input
              value={requestMessage}
              onChange={(e) => setRequestMessage(e.target.value)}
              placeholder="Napisz wiadomość do prośby..."
              className="h-11 bg-gray-100/80 border-transparent focus-visible:bg-white focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary rounded-full text-sm pl-4 pr-4 w-full shadow-none"
            />
          </div>
          <button
            type="submit"
            disabled={!requestMessage.trim() || sendRequestMutation.isPending}
            className={`w-11 h-11 flex-shrink-0 flex items-center justify-center rounded-full transition-all ${requestMessage.trim() ? 'bg-amber-500 text-white shadow-md shadow-amber-500/30' : 'bg-gray-100 text-gray-400'}`}
          >
            <Send className="w-5 h-5 ml-0.5" />
          </button>
        </div>
      </form>
    );
  };

  // Center area content when no messages
  const renderEmptyState = () => {
    if (isBlockedChat) {
      return (
        <div className="text-center py-12 px-6">
          <Ban className="w-12 h-12 text-red-200 mx-auto mb-4" />
          <p className="text-gray-500 font-semibold mb-2">Użytkownik zablokowany</p>
          <p className="text-xs text-gray-400">Nie możesz wymieniać wiadomości z tym użytkownikiem.</p>
        </div>
      );
    }

    if (canChat) {
      return (
        <div className="text-center py-12"><p className="text-gray-400 text-sm">Rozpocznij konwersację...</p></div>
      );
    }

    if (hasPendingRequest && isSentByMe) {
      return (
        <div className="text-center py-12 px-6">
          <Clock className="w-12 h-12 text-amber-200 mx-auto mb-4" />
          <p className="text-gray-500 font-semibold mb-2">Prośba wysłana</p>
          <p className="text-xs text-gray-400">Czekaj na akceptację od {otherUser?.name || "użytkownika"}. Po zaakceptowaniu będziesz mógł/mogła rozmawiać.</p>
        </div>
      );
    }

    if (hasPendingRequest && !isSentByMe) {
      return (
        <div className="text-center py-12 px-6">
          <UserPlus className="w-12 h-12 text-primary/30 mx-auto mb-4" />
          <p className="text-gray-500 font-semibold mb-2">Prośba o wiadomość</p>
          <p className="text-xs text-gray-400">{otherUser?.name || "Użytkownik"} chce z Tobą porozmawiać. Zaakceptuj lub odrzuć prośbę poniżej.</p>
        </div>
      );
    }

    if (hasDeclinedRequest) {
      return (
        <div className="text-center py-12 px-6">
          <XCircle className="w-12 h-12 text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 font-semibold mb-2">Prośba odrzucona</p>
          <p className="text-xs text-gray-400">Prośba o wiadomość została odrzucona.</p>
        </div>
      );
    }

    // No relationship at all
    return (
      <div className="text-center py-12 px-6">
        <UserPlus className="w-12 h-12 text-gray-200 mx-auto mb-4" />
        <p className="text-gray-500 font-semibold mb-2">Wyślij prośbę o wiadomość</p>
        <p className="text-xs text-gray-400">Aby rozpocząć rozmowę, wyślij prośbę o wiadomość. Po zaakceptowaniu będziecie mogli swobodnie rozmawiać.</p>
      </div>
    );
  };

  return (
    <div className="chat-page-root">
      <div className="pt-2 pb-3 px-4 flex items-center justify-between bg-white/95 backdrop-blur-xl z-20 border-b border-gray-100 shadow-sm flex-shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={() => setLocation("/messages")} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors -ml-2">
            <ChevronLeft className="w-6 h-6 text-gray-700" />
          </button>
          <button onClick={() => setLocation(`/profile/${otherUserId}`)} className="flex items-center gap-3 text-left">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
              {otherUser?.avatar ? <img src={otherUser.avatar} alt="" className="w-full h-full rounded-full object-cover" /> : (otherUser?.name?.[0] || "?")}
            </div>
            <div>
              <h2 className="font-bold text-gray-900 text-sm leading-tight">{otherUser?.name || "..."}</h2>
              <p className="text-[11px] font-medium text-gray-400">@{otherUser?.username || "..."}</p>
            </div>
          </button>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors">
              <MoreVertical className="w-5 h-5 text-gray-600" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={handleReport}>
              <Flag className="mr-2 h-4 w-4" />
              <span>Zgłoś</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setShowBlockConfirm(true)} className="text-red-600">
              <Ban className="mr-2 h-4 w-4" />
              <span>Zablokuj</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {campaignContext?.campaign && (
        <div
          onClick={() => setLocation(`/campaign/${campaignContext.campaign.id}`)}
          className="mx-4 mt-3 mb-1 bg-white rounded-2xl p-3 border border-primary/20 shadow-sm flex items-center gap-3 cursor-pointer hover:bg-primary/5 transition-colors flex-shrink-0"
        >
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Briefcase className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold text-primary uppercase tracking-wider">Współpraca</p>
            <p className="text-sm font-semibold text-gray-900 truncate">{campaignContext.campaign.title}</p>
          </div>
        </div>
      )}

      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3 min-h-0">
        {messages.length === 0 && !contextLoading && !requestLoading && renderEmptyState()}

        <AnimatePresence initial={false}>
          {Object.entries(groupedMessages).map(([date, msgs]) => (
            <div key={date} className="flex flex-col gap-3">
              <div className="flex justify-center my-1.5">
                <span className="px-3 py-1 bg-gray-200/50 text-gray-500 text-[10px] font-bold rounded-full uppercase tracking-wider">
                  {date}
                </span>
              </div>
              {msgs.map((msg: any) => {
                const isMe = msg.senderId === user?.id;
                const system = isSystemMessage(msg.text);

                if (system) {
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="self-center w-full max-w-[90%] my-1.5"
                    >
                      <div className="bg-primary/5 border border-primary/10 rounded-2xl p-4 text-center shadow-sm">
                        <p className="text-sm text-gray-800 font-medium leading-relaxed">
                          {msg.text}
                        </p>
                        <span className="text-[10px] font-semibold text-gray-400 mt-2 block">
                          {msg.createdAt ? format(new Date(msg.createdAt), "HH:mm") : ""}
                        </span>
                      </div>
                    </motion.div>
                  );
                }

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className={`flex flex-col max-w-[80%] ${isMe ? 'self-end items-end' : 'self-start items-start'}`}
                  >
                    <div className={`px-4 py-3 rounded-[20px] ${isMe ? 'bg-primary text-white rounded-br-sm shadow-sm shadow-primary/20' : 'bg-white text-gray-800 rounded-bl-sm shadow-sm border border-gray-100'}`}>
                      <p className="text-[15px] leading-relaxed">{msg.text}</p>
                    </div>
                    <div className={`flex items-center gap-1 mt-1 px-1 ${isMe ? 'flex-row-reverse' : ''}`}>
                      <span className="text-[10px] font-semibold text-gray-400">
                        {msg.createdAt ? format(new Date(msg.createdAt), "HH:mm") : ""}
                      </span>
                      {isMe && <CheckCheck className="w-3.5 h-3.5 text-primary" />}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ))}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      <div className="bg-white px-4 py-2.5 border-t border-gray-100 flex-shrink-0">
        {renderBottomBar()}
      </div>

      <AnimatePresence>
        {showBlockConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[70] flex items-center justify-center px-6"
            onClick={() => setShowBlockConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl"
            >
              <div className="flex items-center justify-center mb-4">
                <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center">
                  <AlertTriangle className="w-7 h-7 text-red-500" />
                </div>
              </div>
              <h3 className="text-lg font-bold text-gray-900 text-center mb-2">Zablokować użytkownika?</h3>
              <p className="text-sm text-gray-500 text-center mb-6 leading-relaxed">
                Cała konwersacja z <span className="font-semibold text-gray-700">{otherUser?.name || "tym użytkownikiem"}</span> zostanie usunięta. Zablokowana osoba nie będzie mogła do Ciebie pisać.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowBlockConfirm(false)}
                  className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-700 font-semibold text-sm hover:bg-gray-200 transition-colors"
                >
                  Anuluj
                </button>
                <button
                  onClick={() => blockMutation.mutate()}
                  disabled={blockMutation.isPending}
                  className="flex-1 py-3 rounded-xl bg-red-500 text-white font-semibold text-sm hover:bg-red-600 transition-colors disabled:opacity-50"
                >
                  {blockMutation.isPending ? "Blokowanie..." : "Zablokuj"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
