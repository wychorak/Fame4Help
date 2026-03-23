import { useState } from "react";
import { useLocation } from "wouter";
import { Lock, Eye, EyeOff, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

export default function ResetPassword() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const token = new URLSearchParams(window.location.search).get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      toast({ title: "Hasła nie są zgodne", variant: "destructive" });
      return;
    }
    if (password.length < 8) {
      toast({ title: "Hasło musi mieć minimum 8 znaków", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      await api.resetPassword(token, password);
      setDone(true);
    } catch (err: any) {
      toast({ title: "Błąd", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="flex flex-col h-full items-center justify-center gap-4 px-6">
        <p className="text-gray-500 text-center">Nieprawidłowy lub wygasły link resetowania hasła.</p>
        <button onClick={() => setLocation("/forgot-password")} className="text-primary font-semibold text-sm">
          Wyślij ponownie
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full bg-white">
      <div className="flex-1 px-6 py-12 flex flex-col justify-center">
        {done ? (
          <div className="flex flex-col items-center text-center gap-4">
            <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Hasło zmienione!</h2>
            <p className="text-gray-500 text-sm">Możesz teraz zalogować się nowym hasłem.</p>
            <Button onClick={() => setLocation("/auth")} className="mt-4 bg-primary text-white rounded-xl h-12 px-8 font-semibold">
              Zaloguj się
            </Button>
          </div>
        ) : (
          <>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Nowe hasło</h1>
            <p className="text-gray-500 text-sm mb-8">Ustaw nowe hasło do swojego konta.</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-700 ml-1">Nowe hasło</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <Input
                    type={showPw ? "text" : "password"} required value={password}
                    onChange={(e) => setPassword(e.target.value)} placeholder="min. 8 znaków"
                    className="pl-11 pr-11 h-14 bg-gray-50 border-transparent focus-visible:bg-white focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary rounded-xl text-base shadow-none"
                  />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400">
                    {showPw ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-700 ml-1">Powtórz hasło</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <Input
                    type={showPw ? "text" : "password"} required value={confirm}
                    onChange={(e) => setConfirm(e.target.value)} placeholder="••••••••"
                    className="pl-11 h-14 bg-gray-50 border-transparent focus-visible:bg-white focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary rounded-xl text-base shadow-none"
                  />
                </div>
              </div>

              <Button
                type="submit" disabled={loading}
                className="w-full h-14 rounded-xl text-base font-semibold mt-4 bg-primary text-white hover:opacity-90 shadow-md"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Zapisywanie...</span>
                  </div>
                ) : "Ustaw nowe hasło"}
              </Button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
