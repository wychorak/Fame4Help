import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, Camera, User, Tag, Link as LinkIcon, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function CreateProfile() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState(1);
  const [categories, setCategories] = useState<string[]>([]);
  
  const availableCategories = [
    "Gaming", "Moda", "Uroda", "Lifestyle", "Podróże", 
    "Technologia", "Sport", "Jedzenie", "Rozrywka", "Edukacja"
  ];

  const toggleCategory = (cat: string) => {
    if (categories.includes(cat)) {
      setCategories(categories.filter(c => c !== cat));
    } else if (categories.length < 3) {
      setCategories([...categories, cat]);
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-white relative">
      {/* Header */}
      <div className="pt-4 pb-2 px-4 flex items-center justify-between sticky top-0 bg-white/90 backdrop-blur-md z-10 border-b border-gray-50">
        <button 
          onClick={() => step > 1 ? setStep(step - 1) : setLocation("/role")}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
        >
          <ChevronLeft className="w-6 h-6 text-gray-700" />
        </button>
        <div className="text-sm font-bold tracking-wide text-gray-900">
          Uzupełnij profil
        </div>
        <div className="w-10 text-xs font-bold text-gray-400 text-right">
          {step}/3
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6 pb-20">
        {/* Progress Bar */}
        <div className="w-full h-1.5 bg-gray-100 rounded-full mb-8 overflow-hidden">
          <motion.div 
            className="h-full bg-primary"
            initial={{ width: `${((step - 1) / 3) * 100}%` }}
            animate={{ width: `${(step / 3) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, x: 20 }} 
              animate={{ opacity: 1, x: 0 }} 
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Twoje zdjęcie</h2>
                <p className="text-sm text-gray-500">Dodaj profilowe, aby marki mogły Cię poznać.</p>
              </div>

              <div className="flex justify-center mb-8">
                <div className="w-32 h-32 rounded-full border-2 border-dashed border-primary/50 bg-primary/5 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-primary/10 transition-colors">
                  <Camera className="w-8 h-8 text-primary" />
                  <span className="text-xs font-bold text-primary">Dodaj</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 ml-1 uppercase tracking-wider">Imię i nazwisko / Nick</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-gray-400" />
                    </div>
                    <Input placeholder="Jan Kowalski" className="pl-11 h-14 bg-gray-50 border-transparent focus-visible:bg-white focus-visible:ring-1 focus-visible:ring-primary rounded-xl text-base shadow-none font-medium" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 ml-1 uppercase tracking-wider">Nazwa użytkownika</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 font-bold">@</div>
                    <Input placeholder="jankowalski" className="pl-9 h-14 bg-gray-50 border-transparent focus-visible:bg-white focus-visible:ring-1 focus-visible:ring-primary rounded-xl text-base shadow-none font-medium" />
                  </div>
                </div>
              </div>

              <Button onClick={() => setStep(2)} className="w-full h-14 rounded-xl text-base font-bold bg-gray-900 text-white mt-8 shadow-md">
                Dalej <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 20 }} 
              animate={{ opacity: 1, x: 0 }} 
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Twoja nisza</h2>
                <p className="text-sm text-gray-500">Wybierz do 3 kategorii, w których tworzysz.</p>
              </div>

              <div className="flex flex-wrap gap-2.5 justify-center py-4">
                {availableCategories.map(cat => {
                  const isSelected = categories.includes(cat);
                  return (
                    <button 
                      key={cat}
                      onClick={() => toggleCategory(cat)}
                      className={`px-4 py-2.5 rounded-full text-sm font-bold border-2 transition-all ${
                        isSelected 
                          ? 'border-primary bg-primary/10 text-primary scale-105' 
                          : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1.5 mt-4">
                <label className="text-xs font-bold text-gray-700 ml-1 uppercase tracking-wider">Bio (max 150 znaków)</label>
                <Textarea 
                  placeholder="Krótko o Tobie i Twoim contencie..." 
                  className="min-h-[120px] bg-gray-50 border-transparent focus-visible:bg-white focus-visible:ring-1 focus-visible:ring-primary rounded-xl resize-none p-4 shadow-none font-medium text-base"
                />
              </div>

              <Button 
                onClick={() => setStep(3)} 
                disabled={categories.length === 0}
                className="w-full h-14 rounded-xl text-base font-bold bg-gray-900 text-white mt-8 shadow-md disabled:opacity-50"
              >
                Dalej <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, x: 20 }} 
              animate={{ opacity: 1, x: 0 }} 
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Twoje platformy</h2>
                <p className="text-sm text-gray-500">Dodaj linki do swoich głównych kanałów.</p>
              </div>

              <div className="space-y-4">
                {['Instagram', 'TikTok', 'YouTube'].map((platform, i) => (
                  <div key={platform} className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700 ml-1 uppercase tracking-wider">{platform}</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <LinkIcon className="h-4 w-4 text-gray-400" />
                      </div>
                      <Input 
                        placeholder={`Link do ${platform}`} 
                        className="pl-11 h-14 bg-gray-50 border-transparent focus-visible:bg-white focus-visible:ring-1 focus-visible:ring-primary rounded-xl text-base shadow-none font-medium" 
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 mt-6">
                <label className="text-xs font-bold text-gray-700 ml-1 uppercase tracking-wider">Zakres stawek (PLN)</label>
                <select className="w-full h-14 bg-gray-50 border-transparent focus:bg-white focus:ring-1 focus:ring-primary rounded-xl text-base px-4 font-medium outline-none appearance-none">
                  <option>Barter / 0-100</option>
                  <option>100-500</option>
                  <option>500-2000</option>
                  <option>2000+</option>
                </select>
              </div>

              <Button 
                onClick={() => setLocation("/home")}
                className="w-full h-14 rounded-xl text-base font-bold bg-primary text-white mt-8 shadow-lg shadow-primary/30"
              >
                Zakończ i przejdź do aplikacji
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}