import { useState } from "react";
import { BottomNav } from "@/components/BottomNav";
import { Search as SearchIcon, CircleUser, ChevronRight } from "lucide-react";

// Mock Data
const MOCK_MESSAGES = [
  {
    id: 1,
    name: "GamerGear PL",
    avatar: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=150&h=150&fit=crop",
    lastMessage: "Świetnie, czekamy na materiały! 🎮",
    time: "10:42",
    unread: 2,
    online: true,
  },
  {
    id: 2,
    name: "FitLife Supplements",
    avatar: "https://images.unsplash.com/photo-1593013820725-ca0b606fa70f?w=150&h=150&fit=crop",
    lastMessage: "Przesłaliśmy paczkę na podany adres.",
    time: "Wczoraj",
    unread: 0,
    online: false,
  },
  {
    id: 3,
    name: "Urban Style Boutique",
    avatar: "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=150&h=150&fit=crop",
    lastMessage: "Czy mogłabyś podesłać statystyki z zeszłego miesiąca?",
    time: "Wtorek",
    unread: 0,
    online: true,
  }
];

export default function Messages() {
  const [activeFolder, setActiveFolder] = useState("Główny");

  return (
    <div className="flex flex-col h-full w-full bg-white relative">
      {/* Header */}
      <div className="pt-4 pb-2 px-5 bg-white z-10">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 mb-4">Wiadomości</h1>
        
        {/* Search */}
        <div className="relative mb-4">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <SearchIcon className="h-4 w-4 text-gray-400" />
          </div>
          <input 
            type="text" 
            placeholder="Szukaj konwersacji..." 
            className="w-full h-10 bg-gray-100/80 border-transparent focus:bg-white focus:ring-1 focus:ring-primary focus:border-primary rounded-xl text-sm pl-10 pr-4"
          />
        </div>

        {/* Folders */}
        <div className="flex gap-2">
          <button 
            onClick={() => setActiveFolder("Główny")}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
              activeFolder === "Główny" ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600"
            }`}
          >
            Główny
          </button>
          <button 
            onClick={() => setActiveFolder("Spam")}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
              activeFolder === "Spam" ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600"
            }`}
          >
            Spam
          </button>
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto px-2 pt-2 pb-24">
        {activeFolder === "Główny" ? (
          MOCK_MESSAGES.map((chat) => (
            <button key={chat.id} className="w-full p-3 flex items-center gap-3 hover:bg-gray-50 rounded-2xl transition-colors text-left">
              <div className="relative">
                <img src={chat.avatar} alt={chat.name} className="w-14 h-14 rounded-full object-cover bg-gray-100" />
                {chat.online && (
                  <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="font-semibold text-gray-900 truncate">{chat.name}</h3>
                  <span className={`text-xs whitespace-nowrap ml-2 ${chat.unread > 0 ? 'text-primary font-bold' : 'text-gray-400 font-medium'}`}>
                    {chat.time}
                  </span>
                </div>
                <p className={`text-sm truncate ${chat.unread > 0 ? 'text-gray-900 font-semibold' : 'text-gray-500'}`}>
                  {chat.lastMessage}
                </p>
              </div>
              {chat.unread > 0 && (
                <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center text-[10px] font-bold text-white ml-1">
                  {chat.unread}
                </div>
              )}
            </button>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center h-40 text-center px-6">
            <p className="text-gray-500 text-sm font-medium">Brak wiadomości w spamie</p>
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}