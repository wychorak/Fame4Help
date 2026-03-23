import { useState } from "react";
import { useLocation } from "wouter";
import { ChevronLeft, Mail, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

export default function ForgotPassword() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      await api.forgotPassword(email.trim());
      setSent(true);
    } catch (err: any) {
      toast({ title: "Błąd", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-white">
      <div className="pt-4 pb-2 px-4 flex items-center sticky top-0 bg-white/80 backdrop-blur-md z-10">
        <button onClick={() => setLocation("/auth")} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors">
          <ChevronLeft className="w-6 h-6 text-gray-700" />
        </button>
      </div>

      <div className="flex-1 px-6 py-8 flex flex-col">
        {sent ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-4">
            <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Sprawdź skrzynkę</h2>
            <p className="text-gray-500 text-sm leading-relaxed max-w-xs">
              Jeśli konto z adresem <span className="font-semibold text-gray-700">{email}</span> istnieje, wysłaliśmy link do resetowania hasła.
            </p>
            <p className="text-xs text-gray-400">Link jest ważny przez 1 godzinę.</p>
            <button onClick={() => setLocation("/auth")} className="mt-4 text-primary font-semibold text-sm">
              Wróć do logowania
            </button>
          </div>
        ) : (
          <>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Resetuj hasło</h1>
            <p className="text-gray-500 text-sm leading-relaxed mb-8">
              Podaj adres email powiązany z Twoim kontem, a wyślemy Ci link do ustawienia nowego hasła.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-700 ml-1">Email</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <Input
                    type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                    placeholder="twoj@email.com"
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
                    <span>Wysyłanie...</span>
                  </div>
                ) : "Wyślij link resetujący"}
              </Button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
