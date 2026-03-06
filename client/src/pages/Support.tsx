import { useState } from "react";
import { motion } from "framer-motion";
import { BottomNav } from "@/components/BottomNav";
import { Heart, Coffee, Star, Shield, ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Support() {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(25);

  const amounts = [
    { value: 10, icon: Coffee, label: "Kawa" },
    { value: 25, icon: Heart, label: "Wsparcie" },
    { value: 50, icon: Star, label: "Super Fan" },
    { value: 100, icon: Shield, label: "Mecenas" },
  ];

  return (
    <div className="flex flex-col h-full w-full bg-[#F8F9FA] relative">
      {/* Hero Section */}
      <div className="bg-white px-6 pt-8 pb-10 rounded-b-[40px] shadow-sm relative overflow-hidden border-b border-gray-100 z-10">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
        
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-5 relative"
        >
          <Heart className="w-8 h-8 text-primary fill-primary" />
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white"
          />
        </motion.div>

        <motion.h1 
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-2xl font-bold text-gray-900 mb-3"
        >
          Wesprzyj rozwój Fame4Help
        </motion.h1>
        
        <motion.p 
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-sm text-gray-600 leading-relaxed font-medium"
        >
          Tworzymy to miejsce dla Was. Jeśli aplikacja pomogła Ci znaleźć świetną współpracę lub wymarzonego twórcę, postaw nam wirtualną kawę. Każda wpłata pomaga nam utrzymać serwery i rozwijać nowe funkcje! ❤️
        </motion.p>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-6 pb-24 space-y-6">
        {/* Why Support Us */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-3xl p-5 shadow-ios border border-gray-100"
        >
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
            Co zyskujesz wspierając?
          </h2>
          <div className="space-y-3">
            {[
              "Brak limitów na aplikacje w danym miesiącu",
              "Odznaka wspierającego przy profilu",
              "Szybszy priorytet w supporcie",
              "Ciepłe uczucie w serduszku :)"
            ].map((perk, i) => (
              <div key={i} className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <span className="text-sm text-gray-600 font-medium">{perk}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Donation Selection */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="space-y-4"
        >
          <h3 className="font-bold text-gray-900 px-1">Wybierz kwotę wsparcia</h3>
          
          <div className="grid grid-cols-2 gap-3">
            {amounts.map((amount) => {
              const isSelected = selectedAmount === amount.value;
              return (
                <button
                  key={amount.value}
                  onClick={() => setSelectedAmount(amount.value)}
                  className={`relative p-4 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-2 ${
                    isSelected 
                      ? 'border-primary bg-primary/5 shadow-md shadow-primary/10' 
                      : 'border-gray-100 bg-white hover:border-primary/30 hover:bg-gray-50'
                  }`}
                >
                  <amount.icon className={`w-6 h-6 ${isSelected ? 'text-primary' : 'text-gray-400'}`} />
                  <div className="text-center">
                    <div className={`font-bold text-lg ${isSelected ? 'text-primary' : 'text-gray-900'}`}>
                      {amount.value} zł
                    </div>
                    <div className={`text-xs font-semibold ${isSelected ? 'text-primary/70' : 'text-gray-400'}`}>
                      {amount.label}
                    </div>
                  </div>
                  {isSelected && (
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-primary rounded-full flex items-center justify-center border-2 border-white">
                      <CheckCircle2 className="w-4 h-4 text-white" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-4">
            <Button 
              className="w-full h-14 rounded-xl text-base font-bold bg-gray-900 hover:bg-gray-800 text-white shadow-lg flex items-center justify-center gap-2"
            >
              Wesprzyj {selectedAmount} zł przez Stripe
              <ArrowRight className="w-5 h-5" />
            </Button>
            <p className="text-xs text-center text-gray-400 mt-3 font-medium flex items-center justify-center gap-1.5">
              <Shield className="w-3.5 h-3.5" />
              Bezpieczne płatności obsługuje Stripe
            </p>
          </div>
        </motion.div>
      </div>

      <BottomNav />
    </div>
  );
}