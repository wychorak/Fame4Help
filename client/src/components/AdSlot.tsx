import { useEffect } from "react";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

type AdSlotProps = {
  className?: string;
  compact?: boolean;
};

export function AdSlot({ className, compact = false }: AdSlotProps) {
  const adClient = import.meta.env.VITE_ADSENSE_CLIENT_ID;
  const adSlot = compact
    ? import.meta.env.VITE_ADSENSE_SLOT_COMPACT
    : import.meta.env.VITE_ADSENSE_SLOT_FEED;
  const enabled = Boolean(adClient && adSlot);

  useEffect(() => {
    if (!enabled) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore AdSense runtime errors to avoid breaking app UI.
    }
  }, [enabled, adClient, adSlot]);

  if (!enabled) {
    return (
      <div className={`bg-white border border-dashed border-gray-300 rounded-2xl p-4 text-center ${className || ""}`}>
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Miejsce reklamowe</p>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-2xl border border-gray-100 p-2 ${className || ""}`}>
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={adClient}
        data-ad-slot={adSlot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
