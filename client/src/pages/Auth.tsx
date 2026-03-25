import { useState } from "react";
import { useLocation, Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, Mail, Lock, User, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export default function Auth() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { login, register } = useAuth();
  
  const urlParams = new URLSearchParams(window.location.search);
  const role = urlParams.get('role') || 'influencer';
  
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [rememberMe, setRememberMe] = useState(true);

  const isBrand = role === 'brand';
  const roleColor = isBrand ? 'text-blue-500' : 'text-primary';
  const bgRoleColor = isBrand ? 'bg-blue-500' : 'bg-primary';
  const isLoading = login.isPending || register.isPending;

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      login.mutate({ email, password }, {
        onError: (err) => toast({ title: "Błąd logowania", description: err.message, variant: "destructive" }),
      });
    } else {
      register.mutate({ email, password, name, role }, {
        onError: (err) => toast({ title: "Błąd rejestracji", description: err.message, variant: "destructive" }),
      });
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-white relative">
      <div className="pt-4 pb-2 px-4 flex items-center justify-between sticky top-0 bg-white/80 backdrop-blur-md z-10">
        <button 
          onClick={() => setLocation("/role")}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
        >
          <ChevronLeft className="w-6 h-6 text-gray-700" />
        </button>
        <div className="text-sm font-semibold tracking-wide text-gray-500">
          {isBrand ? "KONTO MARKI" : "KONTO TWÓRCY"}
        </div>
        <div className="w-10" />
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4 pb-10">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <img
            src="https://ztudtvxiyctrpccukziv.supabase.co/storage/v1/object/public/APP%20LOGO/boldlogo.png"
            alt="Fame4Help"
            className="w-16 h-16 object-contain mb-4"
          />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {isLogin ? "Witaj ponownie" : "Utwórz konto"}
          </h1>
          <p className="text-gray-500 leading-relaxed text-sm">
            {isLogin
              ? "Zaloguj się, aby uzyskać dostęp do swoich współprac i wiadomości."
              : "Dołącz do najlepszej platformy łączącej marki z twórcami."}
          </p>
        </motion.div>

        <div className="flex items-center gap-4 mb-8">
          <div className="flex-1 h-px bg-gray-200"></div>
          <span className="text-xs text-gray-400 font-medium uppercase tracking-widest">Email</span>
          <div className="flex-1 h-px bg-gray-200"></div>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          <AnimatePresence mode="popLayout">
            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-1.5 overflow-hidden"
              >
                <label className="text-xs font-semibold text-gray-700 ml-1">Imię i nazwisko / Nazwa</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-gray-400" />
                  </div>
                  <Input 
                    required={!isLogin}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jan Kowalski" 
                    className="pl-11 h-14 bg-gray-50 border-transparent focus-visible:bg-white focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary rounded-xl text-base shadow-none"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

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

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700 ml-1">Hasło</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-gray-400" />
              </div>
              <Input 
                type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" 
                className="pl-11 pr-11 h-14 bg-gray-50 border-transparent focus-visible:bg-white focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary rounded-xl text-base shadow-none"
              />
              <button 
                type="button" onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 px-1">
            <input 
              type="checkbox" 
              id="rememberMe" 
              checked={rememberMe} 
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
            />
            <label htmlFor="rememberMe" className="text-xs font-medium text-gray-600 cursor-pointer">
              Zapamiętaj to urządzenie
            </label>
          </div>

          {isLogin && (
            <div className="flex justify-end px-1 -mt-1">
              <button
                type="button"
                onClick={() => setLocation("/forgot-password")}
                className="text-xs font-semibold text-gray-400 hover:text-gray-600 transition-colors"
              >
                Zapomniałem hasła
              </button>
            </div>
          )}

          <Button
            type="submit" disabled={isLoading}
            className={`w-full h-14 rounded-xl text-base font-semibold mt-6 ${bgRoleColor} text-white hover:opacity-90 shadow-md transition-all`}
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Przetwarzanie...</span>
              </div>
            ) : (
              isLogin ? "Zaloguj się" : "Utwórz konto"
            )}
          </Button>

          <AnimatePresence mode="popLayout">
            {!isLogin ? (
              <motion.div
                key="register-terms"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 px-2 text-center overflow-hidden"
              >
                <p className="text-[12px] text-gray-500 leading-relaxed">
                  Rejestrując się, akceptujesz{" "}
                  <button 
                    type="button"
                    onClick={() => setLocation("/terms")}
                    className="text-primary font-semibold hover:underline bg-transparent border-none p-0"
                  >
                    Regulamin
                  </button>{" "}
                  oraz{" "}
                  <button 
                    type="button"
                    onClick={() => setLocation("/privacy")}
                    className="text-primary font-semibold hover:underline bg-transparent border-none p-0"
                  >
                    Politykę Prywatności
                  </button>
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="login-terms"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 px-2 text-center overflow-hidden"
              >
                <p className="text-[12px] text-gray-500 leading-relaxed">
                  Logując się, akceptujesz{" "}
                  <button 
                    type="button"
                    onClick={() => setLocation("/terms")}
                    className="text-primary font-semibold hover:underline bg-transparent border-none p-0"
                  >
                    Regulamin
                  </button>{" "}
                  oraz{" "}
                  <button 
                    type="button"
                    onClick={() => setLocation("/privacy")}
                    className="text-primary font-semibold hover:underline bg-transparent border-none p-0"
                  >
                    Politykę Prywatności
                  </button>
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </form>

        <div className="mt-8 text-center pb-8">
          <p className="text-gray-500 text-sm">
            {isLogin ? "Nie masz konta? " : "Masz już konto? "}
            <button onClick={() => setIsLogin(!isLogin)} className={`font-semibold ${roleColor}`}>
              {isLogin ? "Zarejestruj się" : "Zaloguj się"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}