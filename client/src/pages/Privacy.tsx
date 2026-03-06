import { useLocation } from "wouter";
import { ChevronLeft } from "lucide-react";

export default function Privacy() {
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
        <div className="text-[15px] font-bold tracking-wide text-gray-900" data-testid="text-title">Polityka Prywatności</div>
        <div className="w-10" />
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-8 pb-12 space-y-6">
        <section className="bg-white p-6 rounded-[24px] shadow-ios border border-gray-100/50">
          <h2 className="text-lg font-bold text-gray-900 mb-3" data-testid="header-section-1">1. Administrator Danych</h2>
          <p className="text-[15px] text-gray-600 leading-relaxed">
            Administratorem Twoich danych osobowych jest Operator Platformy. Dbamy o bezpieczeństwo Twoich danych zgodnie z obowiązującymi przepisami prawa, w tym RODO.
          </p>
        </section>

        <section className="bg-white p-6 rounded-[24px] shadow-ios border border-gray-100/50">
          <h2 className="text-lg font-bold text-gray-900 mb-3" data-testid="header-section-2">2. Rodzaje zbieranych danych</h2>
          <p className="text-[15px] text-gray-600 leading-relaxed">
            Zbieramy dane niezbędne do świadczenia usług: adres e-mail, imię i nazwisko, nazwę użytkownika, informacje o profilach w mediach społecznościowych oraz dane o aktywności na platformie.
          </p>
        </section>

        <section className="bg-white p-6 rounded-[24px] shadow-ios border border-gray-100/50">
          <h2 className="text-lg font-bold text-gray-900 mb-3" data-testid="header-section-3">3. Cel i podstawa przetwarzania</h2>
          <p className="text-[15px] text-gray-600 leading-relaxed">
            Twoje dane są przetwarzane w celu realizacji usług, komunikacji między użytkownikami, zapewnienia bezpieczeństwa oraz w celach analitycznych i marketingowych (na podstawie Twojej zgody).
          </p>
        </section>

        <section className="bg-white p-6 rounded-[24px] shadow-ios border border-gray-100/50">
          <h2 className="text-lg font-bold text-gray-900 mb-3" data-testid="header-section-4">4. Prawa użytkownika</h2>
          <p className="text-[15px] text-gray-600 leading-relaxed">
            Masz prawo dostępu do swoich danych, ich sprostowania, usunięcia, ograniczenia przetwarzania, przenoszenia danych oraz wniesienia sprzeciwu wobec przetwarzania.
          </p>
        </section>

        <section className="bg-white p-6 rounded-[24px] shadow-ios border border-gray-100/50">
          <h2 className="text-lg font-bold text-gray-900 mb-3" data-testid="header-section-5">5. Przechowywanie danych</h2>
          <p className="text-[15px] text-gray-600 leading-relaxed">
            Dane przechowujemy przez okres niezbędny do realizacji celów, dla których zostały zebrane, lub do momentu wycofania przez Ciebie zgody.
          </p>
        </section>

        <section className="bg-white p-6 rounded-[24px] shadow-ios border border-gray-100/50">
          <h2 className="text-lg font-bold text-gray-900 mb-3" data-testid="header-section-6">6. Usługi podmiotów trzecich</h2>
          <p className="text-[15px] text-gray-600 leading-relaxed">
            Korzystamy z usług Supabase do przechowywania danych i uwierzytelniania. Twoje dane mogą być przekazywane dostawcom usług technologicznych wyłącznie w zakresie niezbędnym do działania platformy.
          </p>
        </section>

        <section className="bg-white p-6 rounded-[24px] shadow-ios border border-gray-100/50">
          <h2 className="text-lg font-bold text-gray-900 mb-3" data-testid="header-section-7">7. Cookies</h2>
          <p className="text-[15px] text-gray-600 leading-relaxed">
            Stosujemy pliki cookies w celu zapewnienia prawidłowego działania platformy, zapamiętywania Twoich preferencji oraz zbierania anonimowych statystyk.
          </p>
        </section>

        <p className="text-center text-xs text-gray-400 font-medium">Ostatnia aktualizacja: 6 marca 2024</p>
      </div>
    </div>
  );
}
