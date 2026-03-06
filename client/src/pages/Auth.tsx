import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, Mail, Lock, CheckCircle2, User, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

export default function Auth() {
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  
  // Parse role from URL query param
  const urlParams = new URLSearchParams(window.location.search);
  const role = urlParams.get('role') || 'influencer';
  
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const isBrand = role === 'brand';
  const roleColor = isBrand ? 'text-blue-500' : 'text-primary';
  const bgRoleColor = isBrand ? 'bg-blue-500' : 'bg-primary';

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Mock authentication
    setTimeout(() => {
      setIsLoading(false);
      toast({
        title: isLogin ? "Zalogowano pomyślnie" : "Konto utworzone!",
        description: "Witaj w aplikacji Fame4Help.",
      });
      setLocation("/home");
    }, 1500);
  };

  return (
    <div className="flex flex-col h-full w-full bg-white relative">
      {/* Header */}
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
        <div className="w-10" /> {/* Spacer */}
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4 pb-10">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {isLogin ? "Witaj ponownie" : "Utwórz konto"}
          </h1>
          <p className="text-gray-500 leading-relaxed text-sm">
            {isLogin 
              ? "Zaloguj się, aby uzyskać dostęp do swoich współprac i wiadomości." 
              : "Dołącz do najlepszej platformy łączącej marki z twórcami."}
          </p>
        </motion.div>

        {/* Social Auth Buttons */}
        <div className="flex flex-col gap-3 mb-8">
          <button className="w-full h-12 rounded-xl border border-gray-200 flex items-center justify-center gap-3 bg-white hover:bg-gray-50 active:bg-gray-100 transition-colors shadow-sm font-medium text-gray-700 text-sm">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25C22.56 11.47 22.49 10.72 22.36 10H12V14.26H17.92C17.66 15.63 16.94 16.81 15.77 17.58V20.34H19.34C21.43 18.42 22.56 15.6 22.56 12.25Z" fill="#4285F4"/>
              <path d="M12 23C14.97 23 17.46 22.02 19.34 20.34L15.77 17.58C14.75 18.26 13.48 18.67 12 18.67C9.14 18.67 6.7 16.74 5.84 14.14H2.15V16.99C3.96 20.59 8.65 23 12 23Z" fill="#34A853"/>
              <path d="M5.84 14.14C5.62 13.48 5.5 12.76 5.5 12C5.5 11.24 5.62 10.52 5.84 9.86V7.01H2.15C1.41 8.49 1 10.18 1 12C1 13.82 1.41 15.51 2.15 16.99L5.84 14.14Z" fill="#FBBC05"/>
              <path d="M12 5.33C13.62 5.33 15.06 5.89 16.2 6.98L19.42 3.76C17.45 1.9 14.97 1 12 1C8.65 1 3.96 3.41 2.15 7.01L5.84 9.86C6.7 7.26 9.14 5.33 12 5.33Z" fill="#EA4335"/>
            </svg>
            Kontynuuj z Google
          </button>
          
          <button className="w-full h-12 rounded-xl border border-gray-200 flex items-center justify-center gap-3 bg-white hover:bg-gray-50 active:bg-gray-100 transition-colors shadow-sm font-medium text-gray-700 text-sm">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2.16298C15.204 2.16298 15.584 2.17498 16.85 2.23298C18.026 2.28698 18.636 2.47698 19.043 2.63498C19.582 2.84498 19.967 3.09698 20.37 3.48098C20.774 3.86498 21.036 4.25498 21.245 4.79398C21.403 5.20098 21.593 5.81198 21.647 6.98698C21.704 8.25298 21.716 8.63298 21.716 11.837C21.716 15.041 21.704 15.421 21.647 16.687C21.593 17.863 21.403 18.473 21.245 18.88C21.036 19.419 20.774 19.804 20.37 20.193C19.966 20.577 19.581 20.84 19.043 21.049C18.636 21.207 18.026 21.397 16.85 21.451C15.584 21.509 15.204 21.521 12 21.521C8.796 21.521 8.416 21.509 7.15 21.451C5.974 21.397 5.364 21.207 4.957 21.049C4.418 20.84 4.033 20.577 3.63 20.193C3.226 19.809 2.964 19.419 2.755 18.88C2.597 18.473 2.407 17.863 2.353 16.687C2.296 15.421 2.284 15.041 2.284 11.837C2.284 8.633 2.296 8.253 2.353 6.987C2.407 5.811 2.597 5.201 2.755 4.794C2.964 4.255 3.226 3.865 3.63 3.481C4.034 3.097 4.418 2.845 4.957 2.635C5.364 2.477 5.974 2.287 7.15 2.233C8.416 2.175 8.796 2.163 12 2.163V2.16298ZM12 0C8.741 0 8.333 0.014 7.053 0.072C5.775 0.131 4.905 0.333 4.14 0.63C3.348 0.938 2.68 1.341 2.012 2.008C1.344 2.676 0.94 3.344 0.632 4.136C0.334 4.901 0.132 5.771 0.073 7.049C0.014 8.329 0 8.737 0 11.996C0 15.255 0.014 15.663 0.073 16.943C0.132 18.221 0.334 19.091 0.632 19.856C0.94 20.648 1.344 21.316 2.012 21.984C2.68 22.652 3.348 23.054 4.14 23.362C4.905 23.66 5.775 23.862 7.053 23.92C8.333 23.978 8.741 23.992 12 23.992C15.259 23.992 15.667 23.978 16.947 23.92C18.225 23.862 19.095 23.66 19.86 23.362C20.652 23.054 21.32 22.652 21.988 21.984C22.656 21.316 23.06 20.648 23.368 19.856C23.666 19.091 23.868 18.221 23.927 16.943C23.986 15.663 24 15.255 24 11.996C24 8.737 23.986 8.329 23.927 7.049C23.868 5.771 23.666 4.901 23.368 4.136C23.06 3.344 22.656 2.676 21.988 2.008C21.32 1.34 20.652 0.938 19.86 0.63C19.095 0.332 18.225 0.13 16.947 0.072C15.667 0.014 15.259 0 12 0ZM12 5.838C8.597 5.838 5.838 8.597 5.838 12C5.838 15.403 8.597 18.162 12 18.162C15.403 18.162 18.162 15.403 18.162 12C18.162 8.597 15.403 5.838 12 5.838ZM12 15.999C9.791 15.999 8.001 14.209 8.001 12C8.001 9.791 9.791 8.001 12 8.001C14.209 8.001 15.999 9.791 15.999 12C15.999 14.209 14.209 15.999 12 15.999ZM18.337 4.223C17.543 4.223 16.898 4.868 16.898 5.662C16.898 6.456 17.543 7.101 18.337 7.101C19.131 7.101 19.776 6.456 19.776 5.662C19.776 4.868 19.131 4.223 18.337 4.223Z" fill="url(#paint0_linear)"/>
              <defs>
                <linearGradient id="paint0_linear" x1="4" y1="20" x2="20" y2="4" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#FEE411"/>
                  <stop offset="0.0518414" stopColor="#FEDB16"/>
                  <stop offset="0.1381" stopColor="#FEC125"/>
                  <stop offset="0.2481" stopColor="#FE983D"/>
                  <stop offset="0.3762" stopColor="#FE5F5E"/>
                  <stop offset="0.5" stopColor="#E5364E"/>
                  <stop offset="0.7" stopColor="#C220A3"/>
                  <stop offset="1" stopColor="#5C6CB2"/>
                </linearGradient>
              </defs>
            </svg>
            Kontynuuj z Instagram
          </button>
        </div>

        <div className="flex items-center gap-4 mb-8">
          <div className="flex-1 h-px bg-gray-200"></div>
          <span className="text-xs text-gray-400 font-medium uppercase tracking-widest">lub przez email</span>
          <div className="flex-1 h-px bg-gray-200"></div>
        </div>

        {/* Email Form */}
        <form onSubmit={handleAuth} className="space-y-4">
          <AnimatePresence mode="popLayout">
            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, height: 0, marginTop: 0 }}
                animate={{ opacity: 1, height: "auto", marginTop: 0 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                className="space-y-1.5 overflow-hidden"
              >
                <label className="text-xs font-semibold text-gray-700 ml-1">
                  Imię i nazwisko / Nazwa
                </label>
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
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                type={showPassword ? "text" : "password"} 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" 
                className="pl-11 pr-11 h-14 bg-gray-50 border-transparent focus-visible:bg-white focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary rounded-xl text-base shadow-none"
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {isLogin && (
            <div className="flex justify-end pt-1">
              <button type="button" className={`text-sm font-medium ${roleColor}`}>
                Zapomniałeś hasła?
              </button>
            </div>
          )}

          <Button 
            type="submit" 
            disabled={isLoading}
            className={`w-full h-14 rounded-xl text-base font-semibold mt-6 ${bgRoleColor} text-white hover:opacity-90 shadow-md shadow-${isBrand ? 'blue' : 'primary'}/20 transition-all`}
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
        </form>

        <div className="mt-8 text-center pb-8">
          <p className="text-gray-500 text-sm">
            {isLogin ? "Nie masz konta? " : "Masz już konto? "}
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className={`font-semibold ${roleColor}`}
            >
              {isLogin ? "Zarejestruj się" : "Zaloguj się"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}