import { useState, useEffect } from "react";
import { Capacitor } from "@capacitor/core";

// RevenueCat product ID zdefiniowany w App Store Connect + RevenueCat dashboard
export const PREMIUM_PRODUCT_ID = "fame4help_premium_30days";
export const REVENUECAT_API_KEY_IOS = "WSTAW_REVENUECAT_IOS_KEY_TUTAJ";

// Sprawdź czy jesteśmy w natywnej appce iOS
export const isNativeiOS = () => Capacitor.isNativePlatform() && Capacitor.getPlatform() === "ios";

interface PremiumStatus {
  isActive: boolean;
  expiresAt?: Date;
}

export function useRevenueCat(userId?: string) {
  const [initialized, setInitialized] = useState(false);
  const [premiumStatus, setPremiumStatus] = useState<PremiumStatus>({ isActive: false });
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isNativeiOS() || !userId) return;
    initRevenueCat(userId);
  }, [userId]);

  async function initRevenueCat(uid: string) {
    try {
      const { Purchases, LOG_LEVEL } = await import("@revenuecat/purchases-capacitor");
      await Purchases.setLogLevel({ level: LOG_LEVEL.DEBUG });
      await Purchases.configure({ apiKey: REVENUECAT_API_KEY_IOS, appUserID: uid });
      setInitialized(true);

      // Pobierz status premium
      const { customerInfo } = await Purchases.getCustomerInfo();
      const active = "fame4help_premium" in customerInfo.entitlements.active;
      setPremiumStatus({ isActive: active });

      // Pobierz produkt
      const { products } = await Purchases.getProducts({ productIdentifiers: [PREMIUM_PRODUCT_ID] });
      if (products.length > 0) setProduct(products[0]);
    } catch (err) {
      console.error("RevenueCat init error:", err);
    }
  }

  async function purchasePremiumIAP(campaignId: string, premiumColor: string): Promise<boolean> {
    if (!isNativeiOS()) return false;
    setLoading(true);
    try {
      const { Purchases } = await import("@revenuecat/purchases-capacitor");
      const { customerInfo } = await Purchases.purchaseStoreProduct({ product });

      const active = "fame4help_premium" in customerInfo.entitlements.active;
      if (active) {
        // Powiadom backend o aktywacji
        await fetch("/api/stripe/create-checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ campaignId, premiumColor, iapVerified: true }),
        });
        setPremiumStatus({ isActive: true });
        return true;
      }
      return false;
    } catch (err: any) {
      if (err.code !== "1") { // 1 = user cancelled, nie pokazuj błędu
        console.error("Purchase error:", err);
      }
      return false;
    } finally {
      setLoading(false);
    }
  }

  async function restorePurchases() {
    if (!isNativeiOS()) return;
    try {
      const { Purchases } = await import("@revenuecat/purchases-capacitor");
      const { customerInfo } = await Purchases.restorePurchases();
      const active = "fame4help_premium" in customerInfo.entitlements.active;
      setPremiumStatus({ isActive: active });
    } catch (err) {
      console.error("Restore error:", err);
    }
  }

  return {
    initialized,
    premiumStatus,
    product,
    loading,
    purchasePremiumIAP,
    restorePurchases,
    isNative: isNativeiOS(),
    priceString: product?.priceString || "49,00 zł",
  };
}
