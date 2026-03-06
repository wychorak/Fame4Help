import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ChevronLeft, Bell, Lock, User, Palette, HelpCircle, LogOut, ChevronRight, Moon, Shield } from "lucide-react";
import { Switch } from "@/components/ui/switch";

export default function Settings() {
  const [, setLocation] = useLocation();

  const settingsGroups = [
    {
      title: "KONTO",
      items: [
        { icon: User, label: "Edytuj profil", href: "/profile", color: "bg-blue-100 text-blue-600" },
        { icon: Lock, label: "Prywatność i bezpieczeństwo", href: "#", color: "bg-green-100 text-green-600" },
      ]
    },
    {
      title: "PREFERENCJE",
      items: [
        { icon: Bell, label: "Powiadomienia push", type: "toggle", color: "bg-purple-100 text-purple-600", state: true },
        { icon: Moon, label: "Tryb ciemny", type: "toggle", color: "bg-gray-800 text-white", state: false },
        { icon: Palette, label: "Wygląd aplikacji", href: "#", color: "bg-pink-100 text-pink-600" },
      ]
    },
    {
      title: "POMOC & INFORMACJE",
      items: [
        { icon: HelpCircle, label: "Centrum pomocy", href: "#", color: "bg-orange-100 text-orange-600" },
        { icon: Shield, label: "Zgłoś użytkownika", href: "#", color: "bg-red-100 text-red-600" },
        { icon: Shield, label: "Regulamin i Prywatność", href: "#", color: "bg-gray-100 text-gray-600" },
      ]
    }
  ];

  return (
    <div className="flex flex-col h-full w-full bg-[#F8F9FA] relative">
      {/* Header */}
      <div className="pt-4 pb-3 px-4 flex items-center justify-between sticky top-0 bg-[#F8F9FA]/90 backdrop-blur-xl z-10 border-b border-gray-100/50">
        <button 
          onClick={() => setLocation("/profile")}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors bg-white shadow-sm"
        >
          <ChevronLeft className="w-6 h-6 text-gray-700" />
        </button>
        <div className="text-[15px] font-bold tracking-wide text-gray-900">
          Ustawienia
        </div>
        <div className="w-10" />
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6 pb-12">
        {settingsGroups.map((group, i) => (
          <div key={i} className="mb-8">
            <h3 className="text-xs font-bold text-gray-400 mb-3 px-2 tracking-wider">{group.title}</h3>
            <div className="bg-white rounded-[24px] shadow-ios overflow-hidden border border-gray-100/50">
              {group.items.map((item, j) => (
                <div key={j} className="relative">
                  <div className="flex items-center justify-between p-4 bg-white hover:bg-gray-50/50 transition-colors cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${item.color}`}>
                        <item.icon className="w-5 h-5" />
                      </div>
                      <span className="font-semibold text-gray-800 text-[15px]">{item.label}</span>
                    </div>
                    
                    {item.type === "toggle" ? (
                      <Switch defaultChecked={item.state} />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-gray-300" />
                    )}
                  </div>
                  {j < group.items.length - 1 && (
                    <div className="absolute bottom-0 right-0 left-[60px] h-[1px] bg-gray-100/80" />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        <button 
          onClick={() => setLocation("/role")}
          className="w-full mt-4 p-4 bg-white rounded-[24px] shadow-ios border border-red-100 flex items-center justify-center gap-2 hover:bg-red-50/50 transition-colors group"
        >
          <LogOut className="w-5 h-5 text-red-500" />
          <span className="font-bold text-red-500">Wyloguj się</span>
        </button>
        
        <p className="text-center text-xs text-gray-400 font-medium mt-6">
          Wersja 1.0.0 (Build 42)
        </p>
      </div>
    </div>
  );
}