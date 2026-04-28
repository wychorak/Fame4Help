import { useLocation } from "wouter";
import { Home as HomeIcon, Search, PlusSquare, MessageCircle, User } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";

export function BottomNav() {
  const [location, setLocation] = useLocation();
  const { user } = useAuth();

  const { data: requestCount } = useQuery({
    queryKey: ["pending-requests-count"],
    queryFn: api.getPendingRequestsCount,
    enabled: !!user,
    refetchInterval: 15000,
  });

  const { data: conversations = [] } = useQuery({
    queryKey: ["conversations"],
    queryFn: api.getConversations,
    enabled: !!user,
    refetchInterval: 15000,
  });

  const unreadMessages = (conversations as any[]).reduce((sum: number, c: any) => sum + (c.unreadCount || 0), 0);
  const totalBadge = (requestCount?.count || 0) + unreadMessages;

  const navItems = [
    { id: "home", path: "/home", icon: HomeIcon, label: "Główna" },
    { id: "search", path: "/search", icon: Search, label: "Szukaj" },
    { id: "create", path: "/create", icon: PlusSquare, label: "Dodaj" },
    { id: "messages", path: "/messages", icon: MessageCircle, label: "Czaty", badge: totalBadge },
    { id: "profile", path: "/profile", icon: User, label: "Profil" },
  ];

  const getIsActive = (path: string) => {
    if (path === "/home") return location === "/home" || location === "/";
    if (path === "/profile") return location === "/profile" || location.startsWith("/profile/");
    if (path === "/messages") return location === "/messages" || location.startsWith("/chat/");
    return location === path;
  };

  return (
    <div className="bg-white border-t border-gray-100 z-50 shrink-0">
      <div className="flex justify-around items-center pt-2 pb-6 px-2">
        {navItems.map((item) => {
          const isActive = getIsActive(item.path);
          return (
            <button
              key={item.id}
              onClick={() => setLocation(item.path)}
              aria-label={item.label}
              data-testid={`button-nav-${item.id}`}
              className="flex flex-col items-center justify-center w-16 h-12 gap-1 transition-colors relative"
            >
              <div className="relative">
                <item.icon
                  className={`w-6 h-6 ${isActive ? 'text-primary stroke-[2.5]' : 'text-gray-400 stroke-2'}`}
                />
                {!!item.badge && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center px-1">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </div>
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
