import { useLocation } from "wouter";
import { ChevronLeft, Bell, User, HelpCircle, LogOut, ChevronRight, Shield, FileText, MessageSquare, Star } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const [, setLocation] = useLocation();
  const { logout, user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [notifications, setNotifications] = useState(
    typeof Notification !== "undefined" && Notification.permission === "granted"
  );

  const handleNotificationToggle = async () => {
    if (notifications) {
      // Can't programmatically revoke — tell user to do it manually
      toast({ title: "Powiadomienia", description: "Wyłącz je ręcznie w ustawieniach przeglądarki." });
      setNotifications(false);
      return;
    }
    if (typeof Notification === "undefined") {
      toast({ title: "Niedostępne", description: "Twoja przeglądarka nie wspiera powiadomień.", variant: "destructive" });
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      setNotifications(true);
      new Notification("Fame4Help", { body: "Powiadomienia włączone! 🎉", icon: "/favicon.ico" });
      toast({ title: "Włączono powiadomienia!" });
    } else {
      toast({ title: "Odmowa", description: "Zezwól na powiadomienia w ustawieniach przeglądarki.", variant: "destructive" });
    }
  };
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const deleteAccountMutation = useMutation({
    mutationFn: api.deleteAccount,
    onSuccess: () => {
      queryClient.clear();
      setLocation("/role");
      toast({ title: "Konto usunięte", description: "Twoje konto zostało trwale usunięte." });
    },
    onError: (err: any) => toast({ title: "Błąd", description: err.message, variant: "destructive" }),
  });

  const settingsGroups = [
    {
      title: "KONTO",
      items: [
        {
          icon: User,
          label: "Edytuj profil",
          description: "Zmień zdjęcie, bio i dane",
          href: "/create-profile",
          type: "link" as const,
          color: "bg-blue-100 text-blue-600"
        },
      ]
    },
    {
      title: "PREFERENCJE",
      items: [
        {
          icon: Bell,
          label: "Powiadomienia",
          description: notifications ? "Włączone" : "Wyłączone",
          type: "toggle" as const,
          color: "bg-purple-100 text-purple-600",
          value: notifications,
          onToggle: handleNotificationToggle,
        },
      ]
    },
    {
      title: "POMOC & INFORMACJE",
      items: [
        {
          icon: HelpCircle,
          label: "Centrum pomocy",
          description: "Napisz do nas",
          href: "/support",
          type: "link" as const,
          color: "bg-orange-100 text-orange-600"
        },
        {
          icon: Shield,
          label: "Zgłoś użytkownika",
          description: "Zgłoś naruszenie regulaminu",
          href: "/report?type=user",
          type: "link" as const,
          color: "bg-red-100 text-red-600"
        },
        {
          icon: MessageSquare,
          label: "Prośby o wiadomość",
          description: "Zarządzaj prośbami",
          href: "/messages",
          type: "link" as const,
          color: "bg-green-100 text-green-600"
        },
      ]
    },
    {
      title: "PRAWNE",
      items: [
        {
          icon: FileText,
          label: "Regulamin",
          href: "/terms",
          type: "link" as const,
          color: "bg-gray-100 text-gray-600"
        },
        {
          icon: Shield,
          label: "Polityka Prywatności",
          href: "/privacy",
          type: "link" as const,
          color: "bg-blue-50 text-blue-500"
        },
        {
          icon: Star,
          label: "Wersja aplikacji",
          description: "1.0.0 (Build 42)",
          type: "info" as const,
          color: "bg-yellow-50 text-yellow-600"
        },
      ]
    },
  ];

  return (
    <div className="flex flex-col h-full w-full bg-[#F8F9FA] relative">
      <div className="pt-2 pb-3 px-4 flex items-center justify-between sticky top-0 bg-[#F8F9FA]/90 backdrop-blur-xl z-10 border-b border-gray-100/50">
        <button onClick={() => setLocation("/profile")} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors bg-white shadow-sm">
          <ChevronLeft className="w-6 h-6 text-gray-700" />
        </button>
        <div className="text-[15px] font-bold tracking-wide text-gray-900">Ustawienia</div>
        <div className="w-10" />
      </div>

      {/* User info card */}
      {user && (
        <div className="mx-4 mt-4 mb-2 bg-white rounded-[20px] p-4 border border-gray-100 shadow-sm flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg flex-shrink-0 overflow-hidden">
            {user.avatar
              ? <img src={user.avatar} alt="" className="w-full h-full object-cover" />
              : user.name[0]
            }
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-gray-900 truncate">{user.name}</p>
            <p className="text-xs text-gray-400 font-medium">@{user.username} · {user.role === "brand" ? "Marka" : "Twórca"}</p>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-4 py-3.5 pb-10">
        {settingsGroups.map((group, i) => (
          <div key={i} className="mb-5">
            <h3 className="text-xs font-bold text-gray-400 mb-2.5 px-2 tracking-wider">{group.title}</h3>
            <div className="bg-white rounded-[24px] shadow-ios overflow-hidden border border-gray-100/50">
              {group.items.map((item, j) => (
                <div key={j} className="relative">
                  <div
                    onClick={() => {
                      if ('href' in item && item.href) setLocation(item.href);
                      if ('onToggle' in item && item.onToggle) item.onToggle();
                    }}
                    className="flex items-center justify-between p-3.5 bg-white hover:bg-gray-50/50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${item.color}`}>
                        <item.icon className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="font-semibold text-gray-800 text-[15px] block">{item.label}</span>
                        {'description' in item && item.description && (
                          <span className="text-xs text-gray-400">{item.description}</span>
                        )}
                      </div>
                    </div>
                    {item.type === "toggle" ? (
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          if ('onToggle' in item && typeof item.onToggle === 'function') item.onToggle();
                        }}
                        className={`w-12 h-6 rounded-full transition-colors flex items-center px-1 ${('value' in item && item.value) ? 'bg-primary' : 'bg-gray-200'}`}
                      >
                        <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${('value' in item && item.value) ? 'translate-x-6' : 'translate-x-0'}`} />
                      </div>
                    ) : item.type === "info" ? (
                      <span className="text-xs text-gray-400 font-medium">
                        {'description' in item ? item.description : ''}
                      </span>
                    ) : (
                      <ChevronRight className="w-5 h-5 text-gray-300" />
                    )}
                  </div>
                  {j < group.items.length - 1 && <div className="absolute bottom-0 right-0 left-[60px] h-[1px] bg-gray-100/80" />}
                </div>
              ))}
            </div>
          </div>
        ))}

        <button
          onClick={() => logout.mutate()}
          className="w-full mt-1.5 p-3.5 bg-white rounded-[24px] shadow-ios border border-red-100 flex items-center justify-center gap-2 hover:bg-red-50/50 transition-colors"
        >
          <LogOut className="w-5 h-5 text-red-500" />
          <span className="font-bold text-red-500">Wyloguj się</span>
        </button>

        <button
          onClick={() => setShowDeleteConfirm(true)}
          className="w-full mt-3 p-3 flex items-center justify-center"
        >
          <span className="text-xs text-gray-400 underline">Usuń konto</span>
        </button>
      </div>

      {/* Delete account confirm */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[70] flex items-end justify-center px-4 pb-8"
            onClick={() => setShowDeleteConfirm(false)}
          >
            <motion.div
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl"
            >
              <h3 className="text-lg font-bold text-gray-900 text-center mb-2">Usunąć konto?</h3>
              <p className="text-sm text-gray-500 text-center mb-6 leading-relaxed">
                Ta operacja jest nieodwracalna. Wszystkie Twoje dane, ogłoszenia i wiadomości zostaną trwale usunięte.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-700 font-semibold text-sm"
                >
                  Anuluj
                </button>
                <button
                  onClick={() => deleteAccountMutation.mutate()}
                  disabled={deleteAccountMutation.isPending}
                  className="flex-1 py-3 rounded-xl bg-red-500 text-white font-semibold text-sm disabled:opacity-50"
                >
                  {deleteAccountMutation.isPending ? "Usuwanie..." : "Usuń konto"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
