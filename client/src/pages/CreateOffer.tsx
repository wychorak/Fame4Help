import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ChevronLeft, CheckCircle2, ChevronRight, Users, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { FOLLOWERS_RANGES } from "@shared/schema";

const ALL_CATEGORIES = ["Moda", "Gaming", "Technologia", "Sport", "Uroda", "Lifestyle", "Podróże", "Muzyka"];
const DURATION_OPTIONS = [
  { value: 1, label: "1 dzień" },
  { value: 3, label: "3 dni" },
  { value: 7, label: "7 dni" },
  { value: 14, label: "14 dni" },
  { value: 21, label: "21 dni" },
  { value: 30, label: "30 dni" },
];

export default function CreateOffer() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(1);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [compensationType, setCompensationType] = useState("barter");
  const [compensationValue, setCompensationValue] = useState("");
  const [minFollowers, setMinFollowers] = useState("");
  const [durationDays, setDurationDays] = useState<number>(7);

  const createMutation = useMutation({
    mutationFn: () => api.createCampaign({
      title, description,
      categories: category ? [category] : [],
      compensationType,
      compensationValue,
      minFollowers: minFollowers || undefined,
      durationDays,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      toast({ title: "Opublikowano!", description: "Twoja oferta jest już widoczna." });
      setLocation("/home");
    },
    onError: (err: any) => toast({ title: "Błąd", description: err.message, variant: "destructive" }),
  });

  return (
    <div className="flex flex-col h-full w-full bg-[#F8F9FA] relative">
      <div className="pt-4 pb-3 px-4 flex items-center justify-between sticky top-0 bg-[#F8F9FA]/90 backdrop-blur-xl z-10 border-b border-gray-100/50">
        <button onClick={() => step > 1 ? setStep(step - 1) : setLocation("/home")} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors bg-white shadow-sm">
          <ChevronLeft className="w-6 h-6 text-gray-700" />
        </button>
        <div className="text-sm font-semibold tracking-wide text-gray-900">Nowa Współpraca</div>
        <div className="w-10 text-xs font-bold text-gray-400 text-right">{step}/3</div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-6 pb-24">
        {step === 1 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-1">Podstawowe informacje</h2>
              <p className="text-sm text-gray-500">Opisz, czego dotyczy projekt.</p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 ml-1">Tytuł współpracy</label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="np. Recenzja nowej kolekcji jesiennej" className="h-14 bg-white border-gray-200 focus-visible:ring-primary rounded-xl" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 ml-1">Opis (max 200 znaków)</label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value.slice(0, 200))} placeholder="Krótko opisz na czym polega zadanie..." className="min-h-[120px] bg-white border-gray-200 focus-visible:ring-primary rounded-xl resize-none p-4" />
              <p className="text-xs text-gray-400 text-right">{description.length}/200</p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 ml-1">Kategoria</label>
              <div className="flex flex-wrap gap-2">
                {ALL_CATEGORIES.map(cat => (
                  <button key={cat} onClick={() => setCategory(category === cat ? "" : cat)} className={`px-4 py-2 rounded-full text-sm font-medium transition-all border ${category === cat ? 'bg-primary/10 border-primary text-primary' : 'bg-white border-gray-200 text-gray-600 hover:border-primary hover:text-primary'}`}>
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <Button onClick={() => setStep(2)} disabled={!title || !description} className="w-full h-14 rounded-xl text-base font-bold bg-gray-900 text-white mt-8 disabled:opacity-50">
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
              <label className="text-sm font-semibold text-gray-700 ml-1 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-gray-400" />
                Minimalna ilość followersów
              </label>
              <select value={minFollowers} onChange={(e) => setMinFollowers(e.target.value)} className="w-full h-14 bg-white border border-gray-200 focus:ring-1 focus:ring-primary rounded-xl text-base px-4 font-medium outline-none appearance-none" data-testid="select-min-followers">
                <option value="">Bez wymagań</option>
                {FOLLOWERS_RANGES.map(r => (
                  <option key={r} value={r}>Min. {r}</option>
                ))}
              </select>
            </div>
            <div className="space-y-4 mt-6">
              <label className="text-sm font-semibold text-gray-700 ml-1">Wynagrodzenie <span className="text-gray-400 font-normal">(opcjonalne)</span></label>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => setCompensationType("barter")} className={`h-14 rounded-xl font-bold flex items-center justify-center transition-all ${compensationType === "barter" ? 'border-2 border-primary bg-primary/5 text-primary' : 'border border-gray-200 bg-white text-gray-600'}`}>Barter</button>
                <button onClick={() => setCompensationType("paid")} className={`h-14 rounded-xl font-bold flex items-center justify-center transition-all ${compensationType === "paid" ? 'border-2 border-primary bg-primary/5 text-primary' : 'border border-gray-200 bg-white text-gray-600'}`}>Płatne</button>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 ml-1">{compensationType === "paid" ? "Kwota (PLN)" : "Co oferujesz?"} <span className="text-gray-400 font-normal">(opcjonalne)</span></label>
              <Input
                value={compensationValue}
                onChange={(e) => {
                  if (compensationType === "paid") {
                    const val = e.target.value.replace(/[^0-9.,\-–+\s\/zł$€£PLN]/gi, "");
                    setCompensationValue(val);
                  } else {
                    setCompensationValue(e.target.value);
                  }
                }}
                placeholder={compensationType === "paid" ? "np. 1000-1500" : "np. Produkty o wartości 500 zł"}
                inputMode={compensationType === "paid" ? "numeric" : "text"}
                className="h-14 bg-white border-gray-200 focus-visible:ring-primary rounded-xl"
              />
            </div>
            <div className="space-y-2 mt-6">
              <label className="text-sm font-semibold text-gray-700 ml-1 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-gray-400" />
                Czas trwania ogłoszenia
              </label>
              <div className="grid grid-cols-3 gap-2">
                {DURATION_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setDurationDays(opt.value)}
                    data-testid={`duration-${opt.value}`}
                    className={`py-3 rounded-xl text-sm font-bold transition-all ${
                      durationDays === opt.value
                        ? 'bg-primary/10 border-2 border-primary text-primary'
                        : 'bg-white border border-gray-200 text-gray-600 hover:border-primary hover:text-primary'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <Button onClick={() => setStep(3)} className="w-full h-14 rounded-xl text-base font-bold bg-gray-900 text-white mt-8">
              Dalej <ChevronRight className="w-5 h-5 ml-2" />
            </Button>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-1">Podgląd oferty</h2>
              <p className="text-sm text-gray-500">Sprawdź czy wszystko się zgadza.</p>
            </div>

            <div className="bg-white rounded-3xl p-5 shadow-ios border border-gray-50 space-y-4">
              <h3 className="text-xl font-bold text-gray-900">{title}</h3>
              <p className="text-sm text-gray-600">{description}</p>
              {category && (
                <div className="flex flex-wrap gap-2">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-primary/10 text-primary">{category}</span>
                </div>
              )}
              {(compensationValue || compensationType) && (
                <div className="bg-gray-50 rounded-2xl p-3.5 border border-gray-100">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Wynagrodzenie</p>
                  <p className="text-sm font-bold text-gray-900 capitalize">{compensationType === "paid" ? "Płatne" : "Barter"}</p>
                  {compensationValue && <p className="text-xs text-gray-600">{compensationValue}</p>}
                </div>
              )}
              {minFollowers && (
                <div className="bg-purple-50 rounded-2xl p-3.5 border border-purple-100 flex items-center gap-2">
                  <Users className="w-4 h-4 text-purple-500" />
                  <div>
                    <p className="text-xs font-semibold text-purple-500 uppercase tracking-wider">Min. followersów</p>
                    <p className="text-sm font-bold text-purple-900">{minFollowers}</p>
                  </div>
                </div>
              )}
              <div className="bg-orange-50 rounded-2xl p-3.5 border border-orange-100 flex items-center gap-2">
                <Clock className="w-4 h-4 text-orange-500" />
                <div>
                  <p className="text-xs font-semibold text-orange-500 uppercase tracking-wider">Czas trwania</p>
                  <p className="text-sm font-bold text-orange-900">{durationDays} {durationDays === 1 ? 'dzień' : 'dni'}</p>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex gap-3">
              <CheckCircle2 className="w-6 h-6 text-blue-500 shrink-0" />
              <div>
                <p className="text-sm font-bold text-blue-900 mb-1">Gotowe do publikacji!</p>
                <p className="text-xs text-blue-700 leading-relaxed">Twoja oferta trafi na tablicę i twórcy będą mogli na nią aplikować.</p>
              </div>
            </div>

            <Button onClick={() => createMutation.mutate()} disabled={createMutation.isPending} className="w-full h-14 rounded-xl text-base font-bold bg-primary text-white mt-8 shadow-lg shadow-primary/30">
              {createMutation.isPending ? "Publikowanie..." : "Publikuj Ofertę"}
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}