import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { UserCircle, Briefcase, ChevronRight } from "lucide-react";

export default function RoleSelection() {
  const [, setLocation] = useLocation();

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col h-full w-full bg-[#F8F9FA] px-6 py-8"
    >
      <div className="mt-8 mb-10 text-center">
        <img 
          src="https://ztudtvxiyctrpccukziv.supabase.co/storage/v1/object/public/APP%20LOGO/ChatGPT%20Image%206%20mar%202026,%2016_57_33.png" 
          alt="Fame4Help Logo" 
          className="w-20 h-20 object-contain mx-auto mb-4 rounded-2xl shadow-ios"
        />
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 mb-3">
          Witaj w Fame4Help
        </h1>
        <p className="text-[15px] text-gray-500 leading-relaxed px-2">
          Wybierz swoją rolę, abyśmy mogli dostosować aplikację do Twoich potrzeb.
        </p>
      </div>

      <div className="flex flex-col gap-5 flex-1">
        {/* Influencer Card */}
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => setLocation("/auth?role=influencer")}
          className="flex-1 max-h-[220px] bg-white rounded-3xl shadow-ios p-6 flex flex-col relative overflow-hidden group text-left border border-gray-100 hover:border-primary/30 transition-colors"
        >
          <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-auto">
            <UserCircle className="w-7 h-7 text-primary" strokeWidth={2} />
          </div>
          
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Jestem Twórcą</h2>
            <p className="text-sm text-gray-500 font-medium">
              Influencer / Osoba publiczna
            </p>
          </div>
          
          <div className="absolute right-6 bottom-6 w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
            <ChevronRight className="w-5 h-5" />
          </div>
        </motion.button>

        {/* Brand Card */}
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => setLocation("/auth?role=brand")}
          className="flex-1 max-h-[220px] bg-white rounded-3xl shadow-ios p-6 flex flex-col relative overflow-hidden group text-left border border-gray-100 hover:border-primary/30 transition-colors"
        >
          <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mb-auto">
            <Briefcase className="w-7 h-7 text-blue-500" strokeWidth={2} />
          </div>
          
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Szukam Twórcy</h2>
            <p className="text-sm text-gray-500 font-medium">
              Potrzebuję twórcy do promocji
            </p>
          </div>
          
          <div className="absolute right-6 bottom-6 w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-blue-500 group-hover:text-white transition-colors">
            <ChevronRight className="w-5 h-5" />
          </div>
        </motion.button>
      </div>

      <div className="mt-8 text-center">
        <p className="text-xs text-gray-400">
          Rejestrując się, akceptujesz <span className="font-medium text-primary">Regulamin</span> i <span className="font-medium text-primary">Politykę Prywatności</span>
        </p>
      </div>
    </motion.div>
  );
}