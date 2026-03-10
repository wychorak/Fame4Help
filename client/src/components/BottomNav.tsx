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

  const getIsActive = (path: string) => {
    if (path === "/home") return location === "/home" || location === "/";
    if (path === "/profile") return location === "/profile" || location.startsWith("/profile/");
    if (path === "/messages") return location === "/messages" || location.startsWith("/chat/");
    return location === path;
  };

  return (
    <div className="sticky bottom-0 left-0 right-0 bg-white/98 backdrop-blur-2xl border-t border-gray-100 z-50 mt-auto shrink-0">
      <div className="flex justify-around items-center pt-2 pb-6 px-2">
        {navItems.map((item) => {
          const isActive = getIsActive(item.path);
          return (
            <button
              key={item.id}
              onClick={() => setLocation(item.path)}
              aria-label={item.label}
              data-testid={`button-nav-${item.id}`}
              className="flex flex-col items-center justify-center w-16 h-12 gap-1 transition-colors"
            >
              <item.icon 
                className={`w-6 h-6 ${isActive ? 'text-primary stroke-[2.5]' : 'text-gray-400 stroke-2'}`} 
              />
              <span className={`text-[10px] font-semibold tracking-wide ${isActive ? 'text-primary' : 'text-gray-500'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}