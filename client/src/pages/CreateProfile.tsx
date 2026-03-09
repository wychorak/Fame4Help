import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, Camera, User, Link as LinkIcon, ChevronRight, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { FOLLOWERS_RANGES } from "@shared/schema";

const availableCategories = ["Gaming", "Moda", "Uroda", "Lifestyle", "Podróże", "Technologia", "Sport", "Jedzenie", "Rozrywka", "Edukacja"];

export default function CreateProfile() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [categories, setCategories] = useState<string[]>([]);
  const [rateRange, setRateRange] = useState("0-100");
  const [followersRange, setFollowersRange] = useState("");
  const [instagram, setInstagram] = useState("");
  const [tiktok, setTiktok] = useState("");
  const [youtube, setYoutube] = useState("");

  const toggleCategory = (cat: string) => {
    if (categories.includes(cat)) setCategories(categories.filter(c => c !== cat));
    else if (categories.length < 3) setCategories([...categories, cat]);
  };

  const updateMutation = useMutation({
    mutationFn: () => {
      const platforms = [];
      if (instagram) platforms.push({ name: "Instagram", url: instagram, followers: "" });
      if (tiktok) platforms.push({ name: "TikTok", url: tiktok, followers: "" });
      if (youtube) platforms.push({ name: "YouTube", url: youtube, followers: "" });
      return api.updateProfile({ username: username || undefined, bio, categories, rateRange, followersRange: followersRange || undefined, platforms, socialLinks: { instagram, tiktok, youtube } });
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["auth"], data);
      toast({ title: "Profil zaktualizowany!" });
      setLocation("/home");
    },
    onError: (err: any) => toast({ title: "Błąd", description: err.message, variant: "destructive" }),
  });

  return (
    <div className="flex flex-col h-full w-full bg-white relative">
      <div className="pt-4 pb-2 px-4 flex items-center justify-between sticky top-0 bg-white/90 backdrop-blur-md z-10 border-b border-gray-50">
        <button onClick={() => step > 1 ? setStep(step - 1) : setLocation("/role")} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors">
          <ChevronLeft className="w-6 h-6 text-gray-700" />
        </button>
        <div className="text-sm font-bold tracking-wide text-gray-900">Uzupełnij profil</div>
        <div className="w-10 text-xs font-bold text-gray-400 text-right">{step}/3</div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6 pb-20">
        <div className="w-full h-1.5 bg-gray-100 rounded-full mb-8 overflow-hidden">
          <motion.div className="h-full bg-primary" initial={{ width: `${((step - 1) / 3) * 100}%` }} animate={{ width: `${(step / 3) * 100}%` }} transition={{ duration: 0.3 }} />
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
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
                  <label className="text-xs font-bold text-gray-700 ml-1 uppercase tracking-wider">Nazwa użytkownika</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 font-bold">@</div>
                    <Input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="jankowalski" className="pl-9 h-14 bg-gray-50 border-transparent focus-visible:bg-white focus-visible:ring-1 focus-visible:ring-primary rounded-xl text-base shadow-none font-medium" />
                  </div>
                </div>
              </div>
              <Button onClick={() => setStep(2)} className="w-full h-14 rounded-xl text-base font-bold bg-gray-900 text-white mt-8 shadow-md">
                Dalej <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Twoja nisza</h2>
                <p className="text-sm text-gray-500">Wybierz do 3 kategorii.</p>
              </div>
              <div className="flex flex-wrap gap-2.5 justify-center py-4">
                {availableCategories.map(cat => {
                  const isSelected = categories.includes(cat);
                  return (
                    <button key={cat} onClick={() => toggleCategory(cat)} className={`px-4 py-2.5 rounded-full text-sm font-bold border-2 transition-all ${isSelected ? 'border-primary bg-primary/10 text-primary scale-105' : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200'}`}>
                      {cat}
                    </button>
                  );
                })}
              </div>
              <div className="space-y-1.5 mt-4">
                <label className="text-xs font-bold text-gray-700 ml-1 uppercase tracking-wider">Bio (max 150 znaków)</label>
                <Textarea value={bio} onChange={(e) => setBio(e.target.value.slice(0, 150))} placeholder="Krótko o Tobie..." className="min-h-[120px] bg-gray-50 border-transparent focus-visible:bg-white focus-visible:ring-1 focus-visible:ring-primary rounded-xl resize-none p-4 shadow-none font-medium text-base" />
              </div>
              <Button onClick={() => setStep(3)} disabled={categories.length === 0} className="w-full h-14 rounded-xl text-base font-bold bg-gray-900 text-white mt-8 shadow-md disabled:opacity-50">
                Dalej <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Twoje platformy</h2>
                <p className="text-sm text-gray-500">Dodaj linki do swoich kanałów.</p>
              </div>
              <div className="space-y-4">
                {[{ label: "Instagram", val: instagram, set: setInstagram }, { label: "TikTok", val: tiktok, set: setTiktok }, { label: "YouTube", val: youtube, set: setYoutube }].map(({ label, val, set }) => (
                  <div key={label} className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700 ml-1 uppercase tracking-wider">{label}</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none"><LinkIcon className="h-4 w-4 text-gray-400" /></div>
                      <Input value={val} onChange={(e) => set(e.target.value)} placeholder={`Link do ${label}`} className="pl-11 h-14 bg-gray-50 border-transparent focus-visible:bg-white focus-visible:ring-1 focus-visible:ring-primary rounded-xl text-base shadow-none font-medium" />
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-1.5 mt-6">
                <label className="text-xs font-bold text-gray-700 ml-1 uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-gray-400" />
                  Ilość Followersów (na ten moment)
                </label>
                <select value={followersRange} onChange={(e) => setFollowersRange(e.target.value)} className="w-full h-14 bg-gray-50 border-transparent focus:bg-white focus:ring-1 focus:ring-primary rounded-xl text-base px-4 font-medium outline-none appearance-none" data-testid="select-followers-range">
                  <option value="">Wybierz zakres...</option>
                  {FOLLOWERS_RANGES.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5 mt-6">
                <label className="text-xs font-bold text-gray-700 ml-1 uppercase tracking-wider">Zakres stawek (PLN)</label>
                <select value={rateRange} onChange={(e) => setRateRange(e.target.value)} className="w-full h-14 bg-gray-50 border-transparent focus:bg-white focus:ring-1 focus:ring-primary rounded-xl text-base px-4 font-medium outline-none appearance-none">
                  <option value="0-100">Barter / 0-100</option>
                  <option value="100-500">100-500</option>
                  <option value="500-2000">500-2000</option>
                  <option value="2000+">2000+</option>
                </select>
              </div>
              <Button onClick={() => updateMutation.mutate()} disabled={updateMutation.isPending} className="w-full h-14 rounded-xl text-base font-bold bg-primary text-white mt-8 shadow-lg shadow-primary/30">
                {updateMutation.isPending ? "Zapisywanie..." : "Zakończ i przejdź do aplikacji"}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}