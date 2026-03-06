import { motion } from "framer-motion";
import { ChevronLeft, Heart, Shield, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

export default function Support() {
  const [, setLocation] = useLocation();

  return (
    <div className="flex flex-col h-full w-full bg-[#F8F9FA] relative">
      <div className="pt-4 pb-3 px-5 flex items-center gap-3 sticky top-0 bg-[#F8F9FA]/90 backdrop-blur-xl z-10 border-b border-gray-100/50">
        <button onClick={() => window.history.back()} className="w-10 h-10 bg-white shadow-sm rounded-full flex items-center justify-center border border-gray-100" data-testid="back-btn">
          <ChevronLeft className="w-5 h-5 text-gray-700" />
        </button>
        <h1 className="text-lg font-bold text-gray-900">Wesprzyj nas</h1>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white rounded-3xl p-6 shadow-ios border border-gray-100 text-center space-y-4"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto"
          >
            <Heart className="w-8 h-8 text-primary fill-primary" />
          </motion.div>

          <h2 className="text-xl font-bold text-gray-900">Dziękujemy za wsparcie!</h2>
          <p className="text-sm text-gray-600 leading-relaxed font-medium">
            Dzięki Waszym wpłatom możemy rozwijać Fame4Help, utrzymywać serwery i dodawać nowe funkcje. Każda kwota się liczy i pomaga nam tworzyć lepsze miejsce dla twórców i marek.
          </p>

          <div className="bg-primary/5 rounded-2xl p-4 border border-primary/10">
            <p className="text-sm text-gray-700 font-medium leading-relaxed">
              100% wpłat przeznaczamy na rozwój aplikacji — nowe funkcje, stabilność i bezpieczeństwo platformy.
            </p>
          </div>

          <Button
            data-testid="button-support-stripe"
            onClick={() => window.open("https://buy.stripe.com/4gM9AVc7E4Yvfd42WZ5os00", "_blank")}
            className="w-full h-14 rounded-xl text-base font-bold bg-gray-900 hover:bg-gray-800 text-white shadow-lg flex items-center justify-center gap-2"
          >
            Wesprzyj dowolną kwotą
            <ArrowRight className="w-5 h-5" />
          </Button>

          <p className="text-xs text-center text-gray-400 font-medium flex items-center justify-center gap-1.5">
            <Shield className="w-3.5 h-3.5" />
            Bezpieczne płatności obsługuje Stripe
          </p>
        </motion.div>
      </div>
    </div>
  );
}