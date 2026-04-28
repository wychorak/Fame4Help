import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, Camera, User, Link as LinkIcon, ChevronRight, Users, Check, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { FOLLOWERS_RANGES } from "@shared/schema";

const availableCategories = ["Gaming", "Moda", "Uroda", "Lifestyle", "Podróże", "Technologia", "Sport", "Jedzenie", "Rozrywka", "Edukacja"];

const MAIN_PLATFORMS = [
  { id: "youtube", label: "YouTube", color: "bg-red-100 text-red-700 border-red-200" },
  { id: "instagram", label: "Instagram", color: "bg-pink-100 text-pink-700 border-pink-200" },
  { id: "tiktok", label: "TikTok", color: "bg-gray-900 text-white border-gray-700" },
  { id: "kick", label: "Kick", color: "bg-green-100 text-green-700 border-green-200" },
  { id: "twitch", label: "Twitch", color: "bg-purple-100 text-purple-700 border-purple-200" },
];

export default function CreateProfile() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const isEditMode = !!(user?.username || user?.bio || (user?.categories && user.categories.length > 0));

  const [step, setStep] = useState(1);
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [categories, setCategories] = useState<string[]>([]);
  const [followersRange, setFollowersRange] = useState("");
  const [mainPlatform, setMainPlatform] = useState("");
  const [instagram, setInstagram] = useState("");
  const [tiktok, setTiktok] = useState("");
  const [youtube, setYoutube] = useState("");
  const [kick, setKick] = useState("");
  const [twitch, setTwitch] = useState("");
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  const MAX_SIZE = 5 * 1024 * 1024;

  const validateAvatarFile = (file: File): string | null => {
    if (!ALLOWED_TYPES.includes(file.type)) return "Dozwolone formaty: JPEG, PNG, WebP, GIF";
    if (file.size > MAX_SIZE) return "Maksymalny rozmiar pliku to 5 MB";
    return null;
  };

  useEffect(() => {
    if (user) {
      setUsername(user.username || "");
      setBio(user.bio || "");
      setCategories(user.categories || []);
      const sl = user.socialLinks || {};
      setFollowersRange(sl.followersRange || "");
      setMainPlatform(sl.mainPlatform || "");
      setInstagram(sl.instagram || "");
      setTiktok(sl.tiktok || "");
      setYoutube(sl.youtube || "");
      setKick(sl.kick || "");
      setTwitch(sl.twitch || "");
    }
  }, [user]);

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
      if (kick) platforms.push({ name: "Kick", url: kick, followers: "" });
      if (twitch) platforms.push({ name: "Twitch", url: twitch, followers: "" });
      return api.updateProfile({
        username: username || undefined,
        bio,
        categories,
        platforms,
        socialLinks: {
          instagram, tiktok, youtube, kick, twitch,
          followersRange: followersRange || "",
          mainPlatform: mainPlatform || "",
        },
      });
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["auth"], data);
      toast({ title: isEditMode ? "Profil zaktualizowany!" : "Profil utworzony!" });
      setLocation(isEditMode ? "/profile" : "/home");
    },
    onError: (err: any) => toast({ title: "Błąd", description: err.message, variant: "destructive" }),
  });

  const avatarMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("avatar", file);
      const res = await fetch("/api/upload/avatar", { method: "POST", body: formData });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Nie udało się wysłać zdjęcia");
      }
      return res.json();
    },
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(["auth"], updatedUser);
      toast({ title: "Zdjęcie zaktualizowane!" });
    },
    onError: (err: any) => toast({ title: "Błąd", description: err.message, variant: "destructive" }),
  });

  const handleAvatarPick = (file?: File) => {
    if (!file) return;
    const validationError = validateAvatarFile(file);
    if (validationError) {
      toast({ title: "Błąd", description: validationError, variant: "destructive" });
      return;
    }
    avatarMutation.mutate(file);
  };

  const platformFields = [
    { id: "instagram", label: "Instagram", val: instagram, set: setInstagram },
    { id: "tiktok", label: "TikTok", val: tiktok, set: setTiktok },
    { id: "youtube", label: "YouTube", val: youtube, set: setYoutube },
    { id: "kick", label: "Kick", val: kick, set: setKick },
    { id: "twitch", label: "Twitch", val: twitch, set: setTwitch },
  ];

  const MainPlatformSelector = () => (
    <div className="space-y-1.5">
      <label className="text-xs font-bold text-gray-700 ml-1 uppercase tracking-wider flex items-center gap-1.5">
        <Star className="w-4 h-4 text-yellow-500" />
        Główna platforma
      </label>
      <div className="flex gap-2 flex-wrap">
        {MAIN_PLATFORMS.map(p => (
          <button
            key={p.id}
            onClick={() => setMainPlatform(mainPlatform === p.id ? "" : p.id)}
            data-testid={`main-platform-${p.id}`}
            className={`px-4 py-2.5 rounded-xl text-sm font-bold border-2 transition-all ${
              mainPlatform === p.id
                ? `${p.color} scale-105 shadow-sm`
                : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200'
            }`}
          >
            {mainPlatform === p.id && <Star className="w-3.5 h-3.5 inline mr-1 fill-current" />}
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );

  if (isEditMode) {
    return (
      <div className="flex flex-col h-full w-full bg-white relative">
        <input
          ref={avatarInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(e) => {
            handleAvatarPick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <div className="pt-2 pb-2 px-4 flex items-center justify-between sticky top-0 bg-white/90 backdrop-blur-md z-10 border-b border-gray-50">
          <button onClick={() => setLocation("/profile")} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors" data-testid="back-btn">
            <ChevronLeft className="w-6 h-6 text-gray-700" />
          </button>
          <div className="text-sm font-bold tracking-wide text-gray-900">Edytuj profil</div>
          <div className="w-10" />
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 pb-6 space-y-5">
          <div className="flex justify-center mb-2">
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              disabled={avatarMutation.isPending}
              className="w-24 h-24 rounded-full border-2 border-dashed border-primary/50 bg-primary/5 flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-primary/10 transition-colors disabled:opacity-70"
            >
              {user?.avatar ? (
                <img src={user.avatar} alt="" className="w-full h-full rounded-full object-cover" />
              ) : (
                <>
                  <Camera className="w-6 h-6 text-primary" />
                  <span className="text-[10px] font-bold text-primary">{avatarMutation.isPending ? "Wysyłanie..." : "Zmień"}</span>
                </>
              )}
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700 ml-1 uppercase tracking-wider">Nazwa użytkownika</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 font-bold">@</div>
              <Input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="jankowalski" className="pl-9 h-14 bg-gray-50 border-transparent focus-visible:bg-white focus-visible:ring-1 focus-visible:ring-primary rounded-xl text-base shadow-none font-medium" data-testid="input-username" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700 ml-1 uppercase tracking-wider">Bio (max 150 znaków)</label>
            <Textarea value={bio} onChange={(e) => setBio(e.target.value.slice(0, 150))} placeholder="Krótko o Tobie..." className="min-h-[100px] bg-gray-50 border-transparent focus-visible:bg-white focus-visible:ring-1 focus-visible:ring-primary rounded-xl resize-none p-4 shadow-none font-medium text-base" data-testid="input-bio" />
            <p className="text-xs text-gray-400 text-right">{bio.length}/150</p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700 ml-1 uppercase tracking-wider">Kategorie (max 3)</label>
            <div className="flex flex-wrap gap-2 py-2">
              {availableCategories.map(cat => {
                const isSelected = categories.includes(cat);
                return (
                  <button key={cat} onClick={() => toggleCategory(cat)} data-testid={`cat-${cat}`} className={`px-3.5 py-2 rounded-full text-sm font-bold border-2 transition-all ${isSelected ? 'border-primary bg-primary/10 text-primary' : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200'}`}>
                    {isSelected && <Check className="w-3.5 h-3.5 inline mr-1" />}{cat}
                  </button>
                );
              })}
            </div>
          </div>

          <MainPlatformSelector />

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700 ml-1 uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-4 h-4 text-gray-400" />
              Ilość Followersów <span className="text-gray-400 font-normal">(opcjonalnie)</span>
            </label>
            <select value={followersRange} onChange={(e) => setFollowersRange(e.target.value)} className="w-full h-14 bg-gray-50 border-transparent focus:bg-white focus:ring-1 focus:ring-primary rounded-xl text-base px-4 font-medium outline-none appearance-none" data-testid="select-followers-range">
              <option value="">Nie ujawniam</option>
              {FOLLOWERS_RANGES.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          <div className="space-y-4">
            <label className="text-xs font-bold text-gray-700 ml-1 uppercase tracking-wider">Platformy</label>
            {platformFields.map(({ id, label, val, set }) => (
              <div key={id} className="space-y-1">
                <label className="text-xs font-semibold text-gray-500 ml-1 flex items-center gap-1.5">
                  {label}
                  {mainPlatform === id && <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none"><LinkIcon className="h-4 w-4 text-gray-400" /></div>
                  <Input value={val} onChange={(e) => set(e.target.value)} placeholder={`Link do ${label}`} className="pl-11 h-14 bg-gray-50 border-transparent focus-visible:bg-white focus-visible:ring-1 focus-visible:ring-primary rounded-xl text-base shadow-none font-medium" data-testid={`input-${id}`} />
                </div>
              </div>
            ))}
          </div>

          <Button onClick={() => updateMutation.mutate()} disabled={updateMutation.isPending} className="w-full h-14 rounded-xl text-base font-bold bg-primary text-white mt-3 shadow-lg shadow-primary/30" data-testid="save-profile-btn">
            {updateMutation.isPending ? "Zapisywanie..." : "Zapisz zmiany"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full bg-white relative">
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(e) => {
          handleAvatarPick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <div className="pt-2 pb-2 px-4 flex items-center justify-between sticky top-0 bg-white/90 backdrop-blur-md z-10 border-b border-gray-50">
        <button onClick={() => step > 1 ? setStep(step - 1) : setLocation("/role")} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors">
          <ChevronLeft className="w-6 h-6 text-gray-700" />
        </button>
        <div className="text-sm font-bold tracking-wide text-gray-900">Uzupełnij profil</div>
        <div className="w-10 text-xs font-bold text-gray-400 text-right">{step}/3</div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-5 pb-6">
        <div className="w-full h-1.5 bg-gray-100 rounded-full mb-6 overflow-hidden">
          <motion.div className="h-full bg-primary" initial={{ width: `${((step - 1) / 3) * 100}%` }} animate={{ width: `${(step / 3) * 100}%` }} transition={{ duration: 0.3 }} />
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Twoje zdjęcie</h2>
                <p className="text-sm text-gray-500">Dodaj profilowe, aby marki mogły Cię poznać.</p>
              </div>
              <div className="flex justify-center mb-6">
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  disabled={avatarMutation.isPending}
                  className="w-32 h-32 rounded-full border-2 border-dashed border-primary/50 bg-primary/5 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-primary/10 transition-colors overflow-hidden disabled:opacity-70"
                >
                  {user?.avatar ? (
                    <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <>
                      <Camera className="w-8 h-8 text-primary" />
                      <span className="text-xs font-bold text-primary">{avatarMutation.isPending ? "Wysyłanie..." : "Dodaj"}</span>
                    </>
                  )}
                </button>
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
              <Button onClick={() => setStep(2)} className="w-full h-14 rounded-xl text-base font-bold bg-gray-900 text-white mt-6 shadow-md">
                Dalej <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Twoja nisza</h2>
                <p className="text-sm text-gray-500">Wybierz do 3 kategorii.</p>
              </div>
              <div className="flex flex-wrap gap-2.5 justify-center py-3">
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
              <Button onClick={() => setStep(3)} disabled={categories.length === 0} className="w-full h-14 rounded-xl text-base font-bold bg-gray-900 text-white mt-6 shadow-md disabled:opacity-50">
                Dalej <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Twoje platformy</h2>
                <p className="text-sm text-gray-500">Dodaj linki i wybierz główną platformę.</p>
              </div>

              <MainPlatformSelector />

              <div className="space-y-3 mt-2">
                {platformFields.map(({ id, label, val, set }) => (
                  <div key={id} className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700 ml-1 uppercase tracking-wider flex items-center gap-1.5">
                      {label}
                      {mainPlatform === id && <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />}
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none"><LinkIcon className="h-4 w-4 text-gray-400" /></div>
                      <Input value={val} onChange={(e) => set(e.target.value)} placeholder={`Link do ${label}`} className="pl-11 h-14 bg-gray-50 border-transparent focus-visible:bg-white focus-visible:ring-1 focus-visible:ring-primary rounded-xl text-base shadow-none font-medium" />
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-1.5 mt-5">
                <label className="text-xs font-bold text-gray-700 ml-1 uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-gray-400" />
                  Ilość Followersów <span className="text-gray-400 font-normal">(opcjonalnie)</span>
                </label>
                <select value={followersRange} onChange={(e) => setFollowersRange(e.target.value)} className="w-full h-14 bg-gray-50 border-transparent focus:bg-white focus:ring-1 focus:ring-primary rounded-xl text-base px-4 font-medium outline-none appearance-none" data-testid="select-followers-range">
                  <option value="">Nie ujawniam</option>
                  {FOLLOWERS_RANGES.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <Button onClick={() => updateMutation.mutate()} disabled={updateMutation.isPending} className="w-full h-14 rounded-xl text-base font-bold bg-primary text-white mt-6 shadow-lg shadow-primary/30 disabled:opacity-50">
                {updateMutation.isPending ? "Zapisywanie..." : "Zakończ i przejdź do aplikacji"}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
