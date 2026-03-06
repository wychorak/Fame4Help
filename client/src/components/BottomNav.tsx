import { useLocation } from "wouter";
import { Home as HomeIcon, Search, PlusSquare, MessageCircle, User, Heart } from "lucide-react";

export function BottomNav() {
  const [location, setLocation] = useLocation();

  const navItems = [
    { id: "home", path: "/home", icon: HomeIcon, label: "Główna" },
    { id: "search", path: "/search", icon: Search, label: "Szukaj" },
    { id: "create", path: "/create", icon: PlusSquare, label: "Dodaj" },
    { id: "messages", path: "/messages", icon: MessageCircle, label: "Czaty" },
    { id: "support", path: "/support", icon: Heart, label: "Wesprzyj" },
    { id: "profile", path: "/profile", icon: User, label: "Profil" },
  ];

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-white/98 backdrop-blur-2xl border-t border-gray-100 z-50">
      <div className="flex justify-evenly items-center pt-2 pb-6 px-1">
        {navItems.map((item) => {
          const isActive = location === item.path || (location.startsWith(item.path) && item.path !== "/");
          return (
            <button
              key={item.id}
              onClick={() => setLocation(item.path)}
              className="flex flex-col items-center justify-center w-[16%] h-12 gap-1 transition-colors"
            >
              <item.icon 
                className={`w-6 h-6 ${isActive ? 'text-primary stroke-[2.5]' : 'text-gray-400 stroke-2'} ${item.id === 'support' && isActive ? 'fill-primary' : ''}`} 
              />
              <span className={`text-[9px] font-semibold tracking-wide ${isActive ? 'text-primary' : 'text-gray-500'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}