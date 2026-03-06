import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ChevronLeft, Send, ImagePlus, X, AlertTriangle, MessageSquare, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

const REPORT_REASONS = [
  "Spam lub niechciane wiadomości",
  "Nieodpowiednie treści",
  "Oszustwo lub wyłudzenie",
  "Fałszywy profil",
  "Naruszenie regulaminu",
  "Inne",
];

export default function Report() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();

  const urlParams = new URLSearchParams(window.location.search);
  const reportType = urlParams.get("type") || "general";
  const reportedUserId = urlParams.get("userId") || "";
  const reportedUserName = urlParams.get("userName") || "";

  const [selectedReason, setSelectedReason] = useState("");
  const [message, setMessage] = useState("");
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageName, setImageName] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "Zbyt duży plik", description: "Maksymalny rozmiar to 5 MB.", variant: "destructive" });
      return;
    }
    setImageName(file.name);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImageBase64(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      toast({ title: "Uzupełnij opis", description: "Napisz krótki opis problemu.", variant: "destructive" });
      return;
    }
    setIsSending(true);
    try {
      const res = await fetch("/api/support/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: reportType,
          reason: selectedReason,
          message: message.trim(),
          reportedUserId: reportedUserId || undefined,
          reportedUserName: reportedUserName || undefined,
          image: imageBase64 || undefined,
          imageName: imageName || undefined,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({ message: "Błąd wysyłania" }));
        throw new Error(body.message);
      }
      toast({ title: "Wysłano!", description: "Dziękujemy za zgłoszenie. Odpowiemy najszybciej jak to możliwe." });
      setLocation(-1 as any);
    } catch (err: any) {
      toast({ title: "Błąd", description: err.message || "Nie udało się wysłać zgłoszenia.", variant: "destructive" });
    } finally {
      setIsSending(false);
    }
  };

  const title = reportType === "user" ? "Zgłoś użytkownika" : reportType === "help" ? "Centrum pomocy" : "Zgłoszenie";

  return (
    <div className="flex flex-col h-full w-full bg-[#F8F9FA] relative">
      <div className="pt-4 pb-3 px-5 flex items-center gap-3 sticky top-0 bg-[#F8F9FA]/90 backdrop-blur-xl z-10 border-b border-gray-100/50">
        <button onClick={() => window.history.back()} className="w-10 h-10 bg-white shadow-sm rounded-full flex items-center justify-center border border-gray-100" data-testid="back-btn">
          <ChevronLeft className="w-5 h-5 text-gray-700" />
        </button>
        <h1 className="text-lg font-bold text-gray-900">{title}</h1>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 py-6 space-y-5">
        {reportedUserName && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-4 shadow-ios border border-gray-50 flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
              <UserIcon className="w-5 h-5 text-red-500" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Zgłaszany użytkownik</p>
              <p className="font-bold text-gray-900">{reportedUserName}</p>
            </div>
          </motion.div>
        )}

        {reportType === "user" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="space-y-3"
          >
            <h3 className="text-sm font-bold text-gray-700 px-1">Powód zgłoszenia</h3>
            <div className="grid grid-cols-1 gap-2">
              {REPORT_REASONS.map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setSelectedReason(reason)}
                  className={`text-left px-4 py-3 rounded-xl text-sm font-medium transition-all border ${
                    selectedReason === reason
                      ? "bg-primary/5 border-primary text-gray-900"
                      : "bg-white border-gray-100 text-gray-600 hover:border-gray-200"
                  }`}
                  data-testid={`reason-${reason}`}
                >
                  {reason}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-2"
        >
          <h3 className="text-sm font-bold text-gray-700 px-1">
            <MessageSquare className="w-4 h-4 inline mr-1.5 text-gray-400" />
            Opis problemu
          </h3>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value.slice(0, 1000))}
            placeholder={
              reportType === "user"
                ? "Opisz szczegółowo, co się wydarzyło..."
                : "Opisz problem, z którym potrzebujesz pomocy..."
            }
            data-testid="report-message"
            className="w-full min-h-[140px] bg-white border border-gray-200 rounded-2xl p-4 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all shadow-ios"
          />
          <div className="text-right text-xs text-gray-400 px-1">{message.length}/1000</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="space-y-2"
        >
          <h3 className="text-sm font-bold text-gray-700 px-1">
            <ImagePlus className="w-4 h-4 inline mr-1.5 text-gray-400" />
            Zrzut ekranu (opcjonalnie)
          </h3>

          {imageBase64 ? (
            <div className="relative bg-white rounded-2xl p-3 shadow-ios border border-gray-100">
              <img src={imageBase64} alt="Screenshot" className="w-full rounded-xl max-h-48 object-contain" />
              <button
                type="button"
                onClick={() => { setImageBase64(null); setImageName(""); }}
                className="absolute top-2 right-2 w-7 h-7 bg-white rounded-full shadow-md flex items-center justify-center border border-gray-200"
                data-testid="remove-image"
              >
                <X className="w-4 h-4 text-gray-600" />
              </button>
              <p className="text-xs text-gray-500 mt-2 px-1 truncate">{imageName}</p>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center py-8 bg-white border-2 border-dashed border-gray-200 rounded-2xl cursor-pointer hover:border-primary/40 hover:bg-primary/5 transition-all">
              <ImagePlus className="w-8 h-8 text-gray-300 mb-2" />
              <span className="text-sm font-medium text-gray-500">Kliknij, aby dodać zdjęcie</span>
              <span className="text-xs text-gray-400 mt-1">PNG, JPG — max 5 MB</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                data-testid="upload-image"
              />
            </label>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="pt-2 pb-6"
        >
          <Button
            type="submit"
            disabled={isSending || !message.trim()}
            data-testid="submit-report"
            className="w-full h-14 rounded-xl text-base font-bold bg-gray-900 hover:bg-gray-800 text-white shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isSending ? (
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Wysyłanie...</span>
              </div>
            ) : (
              <>
                <Send className="w-5 h-5" />
                Wyślij zgłoszenie
              </>
            )}
          </Button>

          <div className="mt-4 bg-amber-50 rounded-2xl p-4 border border-amber-100 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700 leading-relaxed font-medium">
              Twoje zgłoszenie trafi na nasz e-mail. Odpowiemy najszybciej jak to możliwe. Podanie szczegółów i zrzutu ekranu przyspieszy rozwiązanie problemu.
            </p>
          </div>
        </motion.div>
      </form>
    </div>
  );
}