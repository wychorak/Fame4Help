import { useLocation } from "wouter";
import { Home as HomeIcon, Search, PlusSquare, MessageCircle, User } from "lucide-react";

export function BottomNav() {
  const [location, setLocation] = useLocation();

  const navItems = [
    { id: "home", path: "/home", icon: HomeIcon, label: "Główna" },
    { id: "search", path: "/search", icon: Search, label: "Szukaj" },
    { id: "create", path: "/create", icon: PlusSquare, label: "Dodaj" },
    { id: "messages", path: "/messages", icon: MessageCircle, label: "Czaty" },
    { id: "profile", path: "/profile", icon: User, label: "Profil" },
  ];

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-gray-100 pb-safe z-50">
      <div className="flex justify-around items-center h-16 px-2 sm:px-6">
        {navItems.map((item) => {
          const isActive = location === item.path || (location.startsWith(item.path) && item.path !== "/");
          return (
            <button
              key={item.id}
              onClick={() => setLocation(item.path)}
              className="flex flex-col items-center justify-center w-16 h-full gap-1 transition-colors"
            >
              <item.icon 
                className={`w-6 h-6 ${isActive ? 'text-primary stroke-[2.5]' : 'text-gray-400 stroke-2'}`} 
              />
              <span className={`text-[10px] font-medium ${isActive ? 'text-primary' : 'text-gray-500'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}