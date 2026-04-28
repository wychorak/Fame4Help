import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

const adClient = import.meta.env.VITE_ADSENSE_CLIENT_ID;
if (adClient && !document.querySelector('script[data-adsense="true"]')) {
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(adClient)}`;
  script.crossOrigin = "anonymous";
  script.dataset.adsense = "true";
  document.head.appendChild(script);
}

createRoot(document.getElementById("root")!).render(<App />);
