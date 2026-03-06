import { useState, useRef, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, MoreVertical, Send, Image as ImageIcon, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";

// Mock Data
const INITIAL_MESSAGES = [
  { id: 1, text: "Cześć! Przejrzałem Twój profil i bardzo podoba mi się Twój styl montażu.", sender: "them", time: "10:30" },
  { id: 2, text: "Dziękuję bardzo! Cieszę się, że moje filmy wpadły Ci w oko. 😊", sender: "me", time: "10:32" },
  { id: 3, text: "Chcielibyśmy zaproponować Ci współpracę przy naszej nowej kampanii klawiatur mechanicznych. Czy byłbyś zainteresowany?", sender: "them", time: "10:33" },
  { id: 4, text: "Brzmi super! Zawsze chętnie testuję nowy sprzęt. Jakie są szczegóły?", sender: "me", time: "10:40" },
  { id: 5, text: "Świetnie, czekamy na materiały! 🎮 Prześlę umowę w następnej wiadomości.", sender: "them", time: "10:42" },
];

export default function Chat() {
  const [, setLocation] = useLocation();
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const newMessage = {
      id: Date.now(),
      text: inputValue,
      sender: "me",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages([...messages, newMessage]);
    setInputValue("");
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#F8F9FA] relative">
      {/* Header */}
      <div className="pt-4 pb-3 px-4 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-xl z-20 border-b border-gray-100 shadow-sm">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setLocation("/messages")}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors -ml-2"
          >
            <ChevronLeft className="w-6 h-6 text-gray-700" />
          </button>
          
          <div className="flex items-center gap-3">
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1542751371-adc38448a05e?w=150&h=150&fit=crop" 
                alt="Avatar" 
                className="w-10 h-10 rounded-full object-cover border border-gray-100"
              />
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
            </div>
            <div>
              <h2 className="font-bold text-gray-900 text-sm leading-tight">GamerGear PL</h2>
              <p className="text-[11px] font-medium text-green-500">Dostępny</p>
            </div>
          </div>
        </div>
        
        <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors">
          <MoreVertical className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 py-6 flex flex-col gap-4">
        <div className="text-center mb-4">
          <span className="text-[11px] font-bold text-gray-400 bg-gray-200/50 px-3 py-1 rounded-full">DZISIAJ</span>
        </div>

        <AnimatePresence initial={false}>
          {messages.map((msg, i) => {
            const isMe = msg.sender === "me";
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`flex flex-col max-w-[80%] ${isMe ? 'self-end items-end' : 'self-start items-start'}`}
              >
                <div 
                  className={`px-4 py-3 rounded-[20px] ${
                    isMe 
                      ? 'bg-primary text-white rounded-br-sm shadow-sm shadow-primary/20' 
                      : 'bg-white text-gray-800 rounded-bl-sm shadow-sm border border-gray-100'
                  }`}
                >
                  <p className="text-[15px] leading-relaxed">{msg.text}</p>
                </div>
                <div className={`flex items-center gap-1 mt-1 px-1 ${isMe ? 'flex-row-reverse' : ''}`}>
                  <span className="text-[10px] font-semibold text-gray-400">{msg.time}</span>
                  {isMe && <CheckCircle2 className="w-3 h-3 text-primary" />}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white px-4 py-3 pb-safe border-t border-gray-100 sticky bottom-0 z-20">
        <form onSubmit={handleSend} className="flex items-center gap-2">
          <button type="button" className="w-10 h-10 flex-shrink-0 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
            <ImageIcon className="w-5 h-5" />
          </button>
          
          <div className="flex-1 relative">
            <Input 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Napisz wiadomość..." 
              className="h-11 bg-gray-100/80 border-transparent focus-visible:bg-white focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary rounded-full text-sm pl-4 pr-4 w-full shadow-none"
            />
          </div>
          
          <button 
            type="submit" 
            disabled={!inputValue.trim()}
            className={`w-11 h-11 flex-shrink-0 flex items-center justify-center rounded-full transition-all ${
              inputValue.trim() 
                ? 'bg-primary text-white shadow-md shadow-primary/30 rotate-0' 
                : 'bg-gray-100 text-gray-400 -rotate-12'
            }`}
          >
            <Send className="w-5 h-5 ml-0.5" />
          </button>
        </form>
      </div>
    </div>
  );
}