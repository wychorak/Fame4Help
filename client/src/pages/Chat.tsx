import { useState, useRef, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, MoreVertical, Send, Image as ImageIcon, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";

export default function Chat() {
  const [, setLocation] = useLocation();
  const params = useParams<{ id: string }>();
  const otherUserId = params.id!;
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: otherUser } = useQuery({
    queryKey: ["user", otherUserId],
    queryFn: () => api.getUser(otherUserId),
  });

  const { data: messages = [] } = useQuery({
    queryKey: ["messages", otherUserId],
    queryFn: () => api.getMessages(otherUserId),
    refetchInterval: 3000,
  });

  const sendMutation = useMutation({
    mutationFn: (text: string) => api.sendMessage({ receiverId: otherUserId, text }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["messages", otherUserId] });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    sendMutation.mutate(inputValue);
    setInputValue("");
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#F8F9FA] relative">
      <div className="pt-4 pb-3 px-4 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-xl z-20 border-b border-gray-100 shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={() => setLocation("/messages")} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors -ml-2">
            <ChevronLeft className="w-6 h-6 text-gray-700" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
              {otherUser?.avatar ? <img src={otherUser.avatar} alt="" className="w-full h-full rounded-full object-cover" /> : (otherUser?.name?.[0] || "?")}
            </div>
            <div>
              <h2 className="font-bold text-gray-900 text-sm leading-tight">{otherUser?.name || "..."}</h2>
              <p className="text-[11px] font-medium text-gray-400">@{otherUser?.username || "..."}</p>
            </div>
          </div>
        </div>
        <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors">
          <MoreVertical className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6 flex flex-col gap-4">
        {messages.length === 0 && (
          <div className="text-center py-12"><p className="text-gray-400 text-sm">Rozpocznij konwersację...</p></div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((msg: any) => {
            const isMe = msg.senderId === user?.id;
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`flex flex-col max-w-[80%] ${isMe ? 'self-end items-end' : 'self-start items-start'}`}
              >
                <div className={`px-4 py-3 rounded-[20px] ${isMe ? 'bg-primary text-white rounded-br-sm shadow-sm shadow-primary/20' : 'bg-white text-gray-800 rounded-bl-sm shadow-sm border border-gray-100'}`}>
                  <p className="text-[15px] leading-relaxed">{msg.text}</p>
                </div>
                <div className={`flex items-center gap-1 mt-1 px-1 ${isMe ? 'flex-row-reverse' : ''}`}>
                  <span className="text-[10px] font-semibold text-gray-400">
                    {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ""}
                  </span>
                  {isMe && <CheckCircle2 className="w-3 h-3 text-primary" />}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      <div className="bg-white px-4 py-3 border-t border-gray-100 sticky bottom-0 z-20">
        <form onSubmit={handleSend} className="flex items-center gap-2">
          <button type="button" className="w-10 h-10 flex-shrink-0 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
            <ImageIcon className="w-5 h-5" />
          </button>
          <div className="flex-1 relative">
            <Input value={inputValue} onChange={(e) => setInputValue(e.target.value)} placeholder="Napisz wiadomość..." className="h-11 bg-gray-100/80 border-transparent focus-visible:bg-white focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary rounded-full text-sm pl-4 pr-4 w-full shadow-none" />
          </div>
          <button type="submit" disabled={!inputValue.trim()} className={`w-11 h-11 flex-shrink-0 flex items-center justify-center rounded-full transition-all ${inputValue.trim() ? 'bg-primary text-white shadow-md shadow-primary/30' : 'bg-gray-100 text-gray-400'}`}>
            <Send className="w-5 h-5 ml-0.5" />
          </button>
        </form>
      </div>
    </div>
  );
}