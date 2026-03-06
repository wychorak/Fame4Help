import { useLocation } from "wouter";
import { ChevronLeft } from "lucide-react";

export default function Terms() {
  const [, setLocation] = useLocation();

  return (
    <div className="flex flex-col h-full w-full bg-[#F8F9FA] relative">
      <div className="pt-4 pb-3 px-4 flex items-center justify-between sticky top-0 bg-[#F8F9FA]/90 backdrop-blur-xl z-10 border-b border-gray-100/50">
        <button 
          onClick={() => window.history.back()} 
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors bg-white shadow-sm"
          data-testid="button-back"
        >
          <ChevronLeft className="w-6 h-6 text-gray-700" />
        </button>
        <div className="text-[15px] font-bold tracking-wide text-gray-900" data-testid="text-title">Regulamin</div>
        <div className="w-10" />
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-8 pb-12 space-y-6">
        <section className="bg-white p-6 rounded-[24px] shadow-ios border border-gray-100/50">
          <h2 className="text-lg font-bold text-gray-900 mb-3" data-testid="header-section-1">1. Postanowienia ogólne</h2>
          <p className="text-[15px] text-gray-600 leading-relaxed">
            Niniejszy Regulamin określa zasady korzystania z platformy łączącej marki z twórcami internetowymi. Platforma umożliwia nawiązywanie współpracy reklamowej, w tym kampanii płatnych oraz barterowych.
          </p>
        </section>

        <section className="bg-white p-6 rounded-[24px] shadow-ios border border-gray-100/50">
          <h2 className="text-lg font-bold text-gray-900 mb-3" data-testid="header-section-2">2. Rejestracja i zasady konta</h2>
          <p className="text-[15px] text-gray-600 leading-relaxed">
            Użytkownik zobowiązuje się do podania prawdziwych danych podczas rejestracji. Każdy użytkownik może posiadać tylko jedno konto. Zabrania się udostępniania danych logowania osobom trzecim.
          </p>
        </section>

        <section className="bg-white p-6 rounded-[24px] shadow-ios border border-gray-100/50">
          <h2 className="text-lg font-bold text-gray-900 mb-3" data-testid="header-section-3">3. Odpowiedzialność użytkownika</h2>
          <p className="text-[15px] text-gray-600 leading-relaxed">
            Użytkownik ponosi pełną odpowiedzialność za treści publikowane na platformie. Treści nie mogą naruszać przepisów prawa, dobrych obyczajów ani praw osób trzecich.
          </p>
        </section>

        <section className="bg-white p-6 rounded-[24px] shadow-ios border border-gray-100/50">
          <h2 className="text-lg font-bold text-gray-900 mb-3" data-testid="header-section-4">4. Zasady współpracy i płatności</h2>
          <p className="text-[15px] text-gray-600 leading-relaxed">
            Warunki współpracy, w tym wynagrodzenie (płatne lub barter), są ustalane bezpośrednio między marką a twórcą. Platforma dostarcza narzędzia do komunikacji, ale nie jest stroną umów zawieranych między użytkownikami.
          </p>
        </section>

        <section className="bg-white p-6 rounded-[24px] shadow-ios border border-gray-100/50">
          <h2 className="text-lg font-bold text-gray-900 mb-3" data-testid="header-section-5">5. Własność intelektualna</h2>
          <p className="text-[15px] text-gray-600 leading-relaxed">
            Wszelkie materiały udostępniane na platformie chronione są prawem autorskim. Korzystanie z nich wymaga zgody właściciela praw.
          </p>
        </section>

        <section className="bg-white p-6 rounded-[24px] shadow-ios border border-gray-100/50">
          <h2 className="text-lg font-bold text-gray-900 mb-3" data-testid="header-section-6">6. Rozwiązanie umowy</h2>
          <p className="text-[15px] text-gray-600 leading-relaxed">
            Użytkownik może w każdej chwili usunąć swoje konto. Administrator zastrzega sobie prawo do zablokowania konta w przypadku naruszenia postanowień niniejszego Regulaminu.
          </p>
        </section>

        <p className="text-center text-xs text-gray-400 font-medium">Ostatnia aktualizacja: 6 marca 2024</p>
      </div>
    </div>
  );
}
