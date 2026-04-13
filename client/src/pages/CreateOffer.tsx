import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { motion } from "framer-motion";
import { ChevronLeft, CheckCircle2, ChevronRight, Users, Clock, UserPlus, Monitor, Lock, Crown, Sparkles } from "lucide-react";
import { CATEGORY_CONFIG } from "@/lib/categoryConfig";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { FOLLOWERS_RANGES } from "@shared/schema";

const ALL_CATEGORIES = Object.keys(CATEGORY_CONFIG);
const DURATION_OPTIONS = [
  { value: 1, label: "1 dzień" },
  { value: 3, label: "3 dni" },
  { value: 7, label: "7 dni" },
  { value: 14, label: "14 dni" },
  { value: 21, label: "21 dni" },
  { value: 30, label: "30 dni" },
];
const PLATFORM_OPTIONS = [
  { id: "youtube", label: "YouTube", color: "bg-red-100 text-red-700 border-red-200" },
  { id: "instagram", label: "Instagram", color: "bg-pink-100 text-pink-700 border-pink-200" },
  { id: "tiktok", label: "TikTok", color: "bg-gray-900 text-white border-gray-700" },
  { id: "kick", label: "Kick", color: "bg-green-100 text-green-700 border-green-200" },
  { id: "twitch", label: "Twitch", color: "bg-purple-100 text-purple-700 border-purple-200" },
];

export default function CreateOffer() {
  const [, setLocation] = useLocation();
  const params = useParams<{ id?: string }>();
  const editId = params?.id;
  const isEditMode = !!editId;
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
  const [personCount, setPersonCount] = useState("");
  const [preferredPlatforms, setPreferredPlatforms] = useState<string[]>([]);
  const [platformOnly, setPlatformOnly] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const [premiumColor, setPremiumColor] = useState("#F59E0B");
  const [loaded, setLoaded] = useState(false);

  // Pobierz dane kampanii w trybie edycji
  const { data: existingCampaign } = useQuery({
    queryKey: ["campaign", editId],
    queryFn: () => api.getCampaign(editId!),
    enabled: isEditMode,
  });

  // Wypełnij formularz danymi kampanii
  useEffect(() => {
    if (existingCampaign && !loaded) {
      setTitle(existingCampaign.title || "");
      setDescription(existingCampaign.description || "");
      setCategory(existingCampaign.categories?.[0] || "");
      setCompensationType(existingCampaign.compensationType || "barter");
      setCompensationValue(existingCampaign.compensationValue || "");
      setMinFollowers(existingCampaign.minFollowers || existingCampaign.compensationDescription || "");
      setDurationDays(existingCampaign.durationDays || 7);
      setIsPremium(existingCampaign.isPremium || false);
      setPremiumColor(existingCampaign.premiumColor || "#F59E0B");

      // Parsuj meta z requirements
      const meta = existingCampaign.campaignMeta || {};
      if (meta.personCount) setPersonCount(meta.personCount);
      if (meta.platforms) {
        const plats = typeof meta.platforms === 'string' ? meta.platforms.split(",") : meta.platforms;
        setPreferredPlatforms(plats || []);
      }
      if (meta.platformOnly === "true") setPlatformOnly(true);

      setLoaded(true);
    }
  }, [existingCampaign, loaded]);

  const togglePlatform = (id: string) => {
    if (preferredPlatforms.includes(id)) {
      const newList = preferredPlatforms.filter(p => p !== id);
      setPreferredPlatforms(newList);
      if (newList.length === 0) setPlatformOnly(false);
    } else {
      setPreferredPlatforms([...preferredPlatforms, id]);
    }
  };

  const saveMutation = useMutation({
    mutationFn: () => {
      const requirements: string[] = [];
      if (personCount) requirements.push(`__personCount:${personCount}`);
      if (preferredPlatforms.length > 0) requirements.push(`__platforms:${preferredPlatforms.join(",")}`);
      if (platformOnly && preferredPlatforms.length > 0) requirements.push(`__platformOnly:true`);

      const payload = {
        title, description,
        categories: category ? [category] : [],
        requirements,
        compensationType,
        compensationValue,
        minFollowers: minFollowers || undefined,
        durationDays,
        isPremium,
        premiumColor: isPremium ? premiumColor : undefined,
      };

      return isEditMode
        ? api.updateCampaign(editId!, payload)
        : api.createCampaign(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      if (isEditMode) queryClient.invalidateQueries({ queryKey: ["campaign", editId] });
      toast({
        title: isEditMode ? "Zaktualizowano!" : "Opublikowano!",
        description: isEditMode ? "Zmiany zostały zapisane." : "Twoja oferta jest już widoczna.",
      });
      setLocation(isEditMode ? `/campaign/${editId}` : "/home");
    },
    onError: (err: any) => toast({ title: "Błąd", description: err.message, variant: "destructive" }),
  });

  const parsedPlatformLabels = preferredPlatforms.map(id => PLATFORM_OPTIONS.find(p => p.id === id)?.label || id);

  return (
    <div className="flex flex-col h-full w-full bg-[#F8F9FA] relative">
      <div className="pt-4 pb-3 px-4 flex items-center justify-between sticky top-0 bg-[#F8F9FA]/90 backdrop-blur-xl z-10 border-b border-gray-100/50">
        <button onClick={() => step > 1 ? setStep(step - 1) : setLocation("/home")} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors bg-white shadow-sm">
          <ChevronLeft className="w-6 h-6 text-gray-700" />
        </button>
        <div className="text-sm font-semibold tracking-wide text-gray-900">{isEditMode ? "Edytuj Ogłoszenie" : "Nowa Współpraca"}</div>
        <div className="w-10 text-xs font-bold text-gray-400 text-right">{step}/3</div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-6 pb-8">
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
                <UserPlus className="w-4 h-4 text-gray-400" />
                Ilość osób
              </label>
              <Input
                value={personCount}
                onChange={(e) => setPersonCount(e.target.value.replace(/[^0-9]/g, ""))}
                placeholder="np. 3"
                inputMode="numeric"
                className="h-14 bg-white border-gray-200 focus-visible:ring-primary rounded-xl"
                data-testid="input-person-count"
              />
              <p className="text-[11px] text-gray-400 ml-1">Ile osób szukasz do tej współpracy (informacyjnie)</p>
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

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 ml-1 flex items-center gap-1.5">
                <Monitor className="w-4 h-4 text-gray-400" />
                Preferowana platforma <span className="text-gray-400 font-normal text-xs">(opcjonalnie)</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {PLATFORM_OPTIONS.map(p => (
                  <button
                    key={p.id}
                    onClick={() => togglePlatform(p.id)}
                    data-testid={`pref-platform-${p.id}`}
                    className={`px-4 py-2.5 rounded-xl text-sm font-bold border-2 transition-all ${
                      preferredPlatforms.includes(p.id)
                        ? `${p.color} shadow-sm`
                        : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              {preferredPlatforms.length > 0 && (
                <button
                  onClick={() => setPlatformOnly(!platformOnly)}
                  data-testid="toggle-platform-only"
                  className={`mt-2 flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold border-2 transition-all w-full ${
                    platformOnly
                      ? 'border-red-200 bg-red-50 text-red-700'
                      : 'border-gray-100 bg-white text-gray-500'
                  }`}
                >
                  <Lock className={`w-4 h-4 ${platformOnly ? 'text-red-500' : 'text-gray-400'}`} />
                  <span className="flex-1 text-left">Przyjmuj tylko z wybranych platform</span>
                  <div className={`w-10 h-6 rounded-full transition-all relative ${platformOnly ? 'bg-red-500' : 'bg-gray-200'}`}>
                    <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all shadow-sm ${platformOnly ? 'left-5' : 'left-1'}`} />
                  </div>
                </button>
              )}
            </div>

            <div className="space-y-4 mt-4">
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
            <div className="space-y-2 mt-4">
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

            {/* PREMIUM */}
            <div className="mt-6">
              <div className={`relative overflow-hidden rounded-2xl border-2 transition-all ${isPremium ? 'border-amber-400 shadow-lg shadow-amber-200/50' : 'border-gray-200'}`}>
                {isPremium && (
                  <div className="absolute inset-0 bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 pointer-events-none" />
                )}
                <div className="relative p-4">
                  <button
                    onClick={() => setIsPremium(!isPremium)}
                    className="w-full flex items-center gap-3"
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${isPremium ? 'bg-gradient-to-br from-amber-400 to-orange-500 shadow-md' : 'bg-gray-100'}`}>
                      <Crown className={`w-6 h-6 ${isPremium ? 'text-white' : 'text-gray-400'}`} />
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-base font-bold text-gray-900">Premium</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white whitespace-nowrap">49 zł</span>
                      </div>
                      <p className="text-[11px] text-gray-500 mt-0.5 leading-snug">Czarna karta z koroną na szczycie tablicy</p>
                    </div>
                    <div className={`w-12 h-7 rounded-full transition-all relative ${isPremium ? 'bg-gradient-to-r from-amber-400 to-orange-500' : 'bg-gray-200'}`}>
                      <div className={`w-5 h-5 bg-white rounded-full absolute top-1 transition-all shadow-md ${isPremium ? 'left-6' : 'left-1'}`} />
                    </div>
                  </button>

                  {isPremium && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      transition={{ duration: 0.3 }}
                      className="mt-4 space-y-3"
                    >
                      <div className="flex items-center gap-2 text-xs text-amber-700 font-semibold">
                        <Sparkles className="w-3.5 h-3.5" />
                        Wybierz kolor wyróżnienia
                      </div>
                      <div className="flex gap-2.5 flex-wrap">
                        {[
                          { color: "#F59E0B", name: "Złoty" },
                          { color: "#EF4444", name: "Czerwony" },
                          { color: "#8B5CF6", name: "Fioletowy" },
                          { color: "#3B82F6", name: "Niebieski" },
                          { color: "#10B981", name: "Zielony" },
                          { color: "#EC4899", name: "Różowy" },
                          { color: "#F97316", name: "Pomarańczowy" },
                          { color: "#06B6D4", name: "Turkusowy" },
                        ].map(c => (
                          <button
                            key={c.color}
                            onClick={() => setPremiumColor(c.color)}
                            className={`group relative w-10 h-10 rounded-xl transition-all ${premiumColor === c.color ? 'ring-2 ring-offset-2 scale-110' : 'hover:scale-105'}`}
                            style={{
                              background: `linear-gradient(135deg, ${c.color}, ${c.color}dd)`,
                              boxShadow: premiumColor === c.color ? `0 0 0 2px ${c.color}` : undefined,
                            }}
                          >
                            {premiumColor === c.color && (
                              <CheckCircle2 className="w-4 h-4 text-white absolute inset-0 m-auto drop-shadow" />
                            )}
                          </button>
                        ))}
                      </div>
                      <div className="bg-white/80 rounded-xl p-3 border border-amber-200/50 mt-2">
                        <p className="text-[11px] text-amber-800 font-medium flex items-start gap-1.5">
                          <Crown className="w-3.5 h-3.5 mt-0.5 text-amber-500 shrink-0" />
                          Twoje ogłoszenie będzie wyświetlane na szczycie tablicy ze złotą koroną i wybranym kolorem gradientu.
                        </p>
                      </div>
                    </motion.div>
                  )}
                </div>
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

            <div
              className={`rounded-3xl p-5 shadow-ios border space-y-4 ${isPremium ? 'border-amber-200/70' : 'border-gray-50'}`}
              style={isPremium ? {
                background: `linear-gradient(145deg, white 40%, ${premiumColor}18 70%, ${premiumColor}30 100%)`
              } : { background: 'white' }}
            >
              {isPremium && (
                <div className="flex items-center gap-1.5 mb-1">
                  <div className="bg-gradient-to-r from-amber-400 to-orange-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                    <Crown className="w-3 h-3" /> PREMIUM
                  </div>
                </div>
              )}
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
              {personCount && (
                <div className="bg-blue-50 rounded-2xl p-3.5 border border-blue-100 flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-blue-500" />
                  <div>
                    <p className="text-xs font-semibold text-blue-500 uppercase tracking-wider">Ilość osób</p>
                    <p className="text-sm font-bold text-blue-900">{personCount}</p>
                  </div>
                </div>
              )}
              {preferredPlatforms.length > 0 && (
                <div className={`rounded-2xl p-3.5 border flex items-start gap-2 ${platformOnly ? 'bg-red-50 border-red-100' : 'bg-indigo-50 border-indigo-100'}`}>
                  <Monitor className={`w-4 h-4 mt-0.5 ${platformOnly ? 'text-red-500' : 'text-indigo-500'}`} />
                  <div>
                    <p className={`text-xs font-semibold uppercase tracking-wider ${platformOnly ? 'text-red-500' : 'text-indigo-500'}`}>
                      {platformOnly ? 'Tylko z platform' : 'Preferowane platformy'}
                    </p>
                    <p className={`text-sm font-bold ${platformOnly ? 'text-red-900' : 'text-indigo-900'}`}>{parsedPlatformLabels.join(", ")}</p>
                  </div>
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

            <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} className="w-full h-14 rounded-xl text-base font-bold bg-primary text-white mt-4 shadow-lg shadow-primary/30">
              {saveMutation.isPending
                ? (isEditMode ? "Zapisywanie..." : "Publikowanie...")
                : (isEditMode ? "Zapisz zmiany" : "Publikuj Ofertę")}
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
