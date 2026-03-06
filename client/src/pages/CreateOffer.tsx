import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ChevronLeft, Image as ImageIcon, CheckCircle2, ChevronRight, Tags } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function CreateOffer() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState(1);

  return (
    <div className="flex flex-col h-full w-full bg-[#F8F9FA] relative">
      {/* Header */}
      <div className="pt-4 pb-3 px-4 flex items-center justify-between sticky top-0 bg-[#F8F9FA]/90 backdrop-blur-xl z-10 border-b border-gray-100/50">
        <button 
          onClick={() => step > 1 ? setStep(step - 1) : setLocation("/home")}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors bg-white shadow-sm"
        >
          <ChevronLeft className="w-6 h-6 text-gray-700" />
        </button>
        <div className="text-sm font-semibold tracking-wide text-gray-900">
          Nowa Współpraca
        </div>
        <div className="w-10 text-xs font-bold text-gray-400 text-right">
          {step}/3
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-6 pb-24">
        {step === 1 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-1">Podstawowe informacje</h2>
              <p className="text-sm text-gray-500">Opisz, czego dotyczy projekt i kogo szukasz.</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 ml-1">Tytuł współpracy</label>
              <Input 
                placeholder="np. Recenzja nowej kolekcji jesiennej" 
                className="h-14 bg-white border-gray-200 focus-visible:ring-primary rounded-xl"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 ml-1">Opis (max 200 znaków)</label>
              <Textarea 
                placeholder="Krótko opisz na czym polega zadanie twórcy..." 
                className="min-h-[120px] bg-white border-gray-200 focus-visible:ring-primary rounded-xl resize-none p-4"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 ml-1">Wybierz kategorie (max 3)</label>
              <div className="flex flex-wrap gap-2">
                {["Moda", "Gaming", "Tech", "Sport", "Uroda", "Lifestyle", "Podróże", "Muzyka"].map(cat => (
                  <button key={cat} className="px-4 py-2 bg-white border border-gray-200 rounded-full text-sm font-medium text-gray-600 hover:border-primary hover:text-primary transition-colors">
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            
            <Button 
              onClick={() => setStep(2)}
              className="w-full h-14 rounded-xl text-base font-bold bg-gray-900 text-white mt-8"
            >
              Dalej <ChevronRight className="w-5 h-5 ml-2" />
            </Button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
             <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-1">Warunki i Wymagania</h2>
              <p className="text-sm text-gray-500">Jakie masz oczekiwania wobec twórcy?</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 ml-1">Wymagania (checklist)</label>
              <Input 
                placeholder="np. Min. 10k obserwujących na IG" 
                className="h-14 bg-white border-gray-200 focus-visible:ring-primary rounded-xl mb-2"
              />
              <Input 
                placeholder="np. Profil lifestylowy / modowy" 
                className="h-14 bg-white border-gray-200 focus-visible:ring-primary rounded-xl"
              />
            </div>

            <div className="space-y-4 mt-6">
              <label className="text-sm font-semibold text-gray-700 ml-1">Rodzaj wynagrodzenia</label>
              <div className="grid grid-cols-2 gap-3">
                <button className="h-14 rounded-xl border-2 border-primary bg-primary/5 font-bold text-primary flex items-center justify-center">
                  Barter
                </button>
                <button className="h-14 rounded-xl border border-gray-200 bg-white font-semibold text-gray-600 flex items-center justify-center">
                  Płatne
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 ml-1">Co oferujesz w ramach barteru?</label>
              <Textarea 
                placeholder="np. Produkty z nowej kolekcji o wartości 500 zł" 
                className="h-[80px] bg-white border-gray-200 focus-visible:ring-primary rounded-xl resize-none p-4"
              />
            </div>

            <Button 
              onClick={() => setStep(3)}
              className="w-full h-14 rounded-xl text-base font-bold bg-gray-900 text-white mt-8"
            >
              Dalej <ChevronRight className="w-5 h-5 ml-2" />
            </Button>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-1">Materiały</h2>
              <p className="text-sm text-gray-500">Dodaj zdjęcie podglądowe dla oferty.</p>
            </div>

            <div className="h-48 rounded-2xl border-2 border-dashed border-gray-300 bg-white flex flex-col items-center justify-center gap-3 hover:bg-gray-50 transition-colors cursor-pointer">
              <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center">
                <ImageIcon className="w-6 h-6 text-gray-400" />
              </div>
              <div className="text-center">
                <p className="text-sm font-bold text-gray-700">Dodaj zdjęcie</p>
                <p className="text-xs text-gray-400 mt-1">Opcjonalnie (max 5MB)</p>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mt-8 flex gap-3">
              <CheckCircle2 className="w-6 h-6 text-blue-500 shrink-0" />
              <div>
                <p className="text-sm font-bold text-blue-900 mb-1">Gotowe do publikacji!</p>
                <p className="text-xs text-blue-700 leading-relaxed">
                  Twoja oferta trafi na tablicę i twórcy będą mogli na nią aplikować. Powiadomimy Cię o każdym zgłoszeniu.
                </p>
              </div>
            </div>

            <Button 
              onClick={() => setLocation("/home")}
              className="w-full h-14 rounded-xl text-base font-bold bg-primary text-white mt-8 shadow-md shadow-primary/30"
            >
              Publikuj Ofertę
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}