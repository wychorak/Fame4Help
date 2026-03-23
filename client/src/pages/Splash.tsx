import { useEffect } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";

export default function Splash() {
  const [, setLocation] = useLocation();

  useEffect(() => {
    const timer = setTimeout(() => {
      const done = localStorage.getItem("f4h_onboarding_done");
      setLocation(done ? "/role" : "/onboarding");
    }, 2500);
    return () => clearTimeout(timer);
  }, [setLocation]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col items-center justify-center h-full w-full bg-white relative"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ 
          type: "spring", 
          stiffness: 260, 
          damping: 20,
          delay: 0.1
        }}
        className="w-40 h-40 bg-white shadow-ios-lg rounded-[32px] flex items-center justify-center p-2 mb-6"
      >
        <img 
          src="https://ztudtvxiyctrpccukziv.supabase.co/storage/v1/object/public/APP%20LOGO/ChatGPT%20Image%206%20mar%202026,%2016_57_33.png" 
          alt="Fame4Help Logo" 
          className="w-full h-full object-contain"
        />
      </motion.div>
      
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.6 }}
        className="text-center"
      >
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 mb-2">
          Fame4Help
        </h1>
        <p className="text-sm text-gray-500 font-medium tracking-wide">
          Wybij swój projekt na większą skalę ;)
        </p>
      </motion.div>
      
      <motion.div 
        className="absolute bottom-12 w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
      />
    </motion.div>
  );
}