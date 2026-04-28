import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, Megaphone, Users, Star } from "lucide-react";
import { api } from "@/lib/api";
import { APP_LOGO_URL } from "@/lib/branding";

const slides = [
  {
    logo: true,
    color: "#8ACE00",
    bg: "from-[#8ACE00]/10 to-[#8ACE00]/5",
    title: "Witaj w Fame4Help!",
    desc: "Platforma łącząca twórców treści z markami szukającymi autentycznej współpracy.",
  },
  {
    icon: Megaphone,
    color: "#A855F7",
    bg: "from-purple-100 to-purple-50",
    title: "Dla marek",
    desc: "Twórz ogłoszenia, znajdź idealnych twórców do swoich kampanii i zarządzaj współpracą w jednym miejscu.",
  },
  {
    icon: Users,
    color: "#3B82F6",
    bg: "from-blue-100 to-blue-50",
    title: "Dla twórców",
    desc: "Przeglądaj płatne i barterowe oferty, aplikuj jednym kliknięciem i buduj swoje portfolio współprac.",
  },
  {
    icon: Star,
    color: "#F59E0B",
    bg: "from-amber-100 to-amber-50",
    title: "Gotowy na start?",
    desc: "Uzupełnij profil, dodaj swoje platformy i zacznij budować relacje z markami lub twórcami.",
  },
];

export default function Onboarding() {
  const [current, setCurrent] = useState(0);
  const [, setLocation] = useLocation();
  const touchStartX = useRef<number | null>(null);

  const finish = async () => {
    try {
      await api.completeOnboarding();
    } catch {
      // sesja / sieć — i tak idziemy dalej; Splash zsynchronuje przy kolejnym wejściu
    }
    setLocation("/role");
  };

  const next = () => {
    if (current < slides.length - 1) setCurrent(c => c + 1);
    else finish();
  };

  const prev = () => {
    if (current > 0) setCurrent(c => c - 1);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) diff > 0 ? next() : prev();
    touchStartX.current = null;
  };

  const slide = slides[current];
  const Icon = (slide as any).icon;

  return (
    <div
      className="flex flex-col h-full w-full bg-white relative overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Skip */}
      <button
        onClick={finish}
        className="absolute top-5 right-5 z-10 text-sm font-semibold text-gray-400 px-3 py-1"
      >
        Pomiń
      </button>

      {/* Slide */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col items-center justify-center flex-1 px-8 pt-16 pb-8"
        >
          {/* Logo lub ikona */}
          <div className={`w-32 h-32 rounded-[40px] bg-gradient-to-br ${slide.bg} flex items-center justify-center mb-10 shadow-sm overflow-hidden`}>
            {(slide as any).logo ? (
              <img src={APP_LOGO_URL} alt="Fame4Help" className="w-24 h-24 object-contain" />
            ) : (
              <Icon className="w-14 h-14" style={{ color: slide.color }} />
            )}
          </div>

          <h1 className="text-[28px] font-extrabold text-gray-900 text-center leading-tight mb-4">
            {slide.title}
          </h1>
          <p className="text-[15px] text-gray-500 text-center leading-relaxed max-w-xs">
            {slide.desc}
          </p>
        </motion.div>
      </AnimatePresence>

      {/* Bottom controls */}
      <div className="px-8 pb-12">
        {/* Dots */}
        <div className="flex justify-center gap-2 mb-8">
          {slides.map((_, i) => (
            <div
              key={i}
              onClick={() => setCurrent(i)}
              className="h-2 rounded-full transition-all cursor-pointer"
              style={{
                width: i === current ? 24 : 8,
                backgroundColor: i === current ? "#8ACE00" : "#E5E7EB",
              }}
            />
          ))}
        </div>

        {/* Next / Finish button */}
        <button
          onClick={next}
          className="w-full h-14 rounded-2xl text-white font-bold text-[16px] flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition-transform"
          style={{ backgroundColor: slide.color }}
        >
          {current < slides.length - 1 ? (
            <>Dalej <ChevronRight className="w-5 h-5" /></>
          ) : (
            "Zaczynajmy!"
          )}
        </button>
      </div>
    </div>
  );
}
