import { ReactNode } from "react";
import { useLocation } from "wouter";
import { BottomNav } from "./BottomNav";

const PAGES_WITH_NAV = ["/home", "/search", "/create", "/messages", "/profile"];

export function MobileLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  const showNav = PAGES_WITH_NAV.some(p =>
    p === "/profile"
      ? location === "/profile" || location.startsWith("/profile/")
      : location === p
  );

  return (
    <div className="min-h-dvh bg-gray-100 flex items-center justify-center p-0 sm:p-4">
      <div className="w-full h-dvh sm:h-[844px] sm:w-[390px] bg-white sm:rounded-[40px] sm:shadow-2xl overflow-hidden relative border-0 sm:border-[8px] sm:border-gray-900 flex flex-col">
        <div className="hidden sm:flex justify-between items-center px-6 pt-3 pb-1 text-xs font-medium z-50 bg-transparent absolute top-0 w-full">
          <span>9:41</span>
          <div className="flex gap-1.5 items-center">
            <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor">
              <path d="M1 9.5H3V11.5H1V9.5ZM5 7.5H7V11.5H5V7.5ZM9 5.5H11V11.5H9V5.5ZM13 3.5H15V11.5H13V3.5ZM17 1.5H19V11.5H17V1.5Z"/>
            </svg>
            <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor">
              <path d="M8 1.5C4.5 1.5 1.5 3 0 5L8 11.5L16 5C14.5 3 11.5 1.5 8 1.5Z"/>
            </svg>
            <div className="w-6 h-3 rounded-sm border border-current relative">
              <div className="absolute right-0.5 top-0.5 bottom-0.5 left-0.5 bg-current rounded-sm w-[70%]"></div>
              <div className="absolute -right-1 top-1 w-0.5 h-1 bg-current rounded-r-sm"></div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overflow-x-hidden overscroll-contain w-full relative" style={{ paddingTop: 0 }}>
          <div className="hidden sm:block h-10 w-full flex-shrink-0 pointer-events-none" />
          {children}
        </div>

        {showNav && <BottomNav />}

        <div className="hidden sm:block absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1.5 bg-gray-300 rounded-full z-50"></div>
      </div>
    </div>
  );
}