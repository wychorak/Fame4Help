import { networkInterfaces } from "node:os";
import { execSync } from "node:child_process";

const port = process.env.PORT || "5001";

function getLanIpv4() {
  const nets = networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === "IPv4" && !net.internal) {
        return net.address;
      }
    }
  }
  return null;
}

const ip = getLanIpv4();
const url = ip ? `http://${ip}:${port}` : `http://127.0.0.1:${port}`;

console.log("\n=== Fame4Help — podgląd na telefonie (ta sama sieć Wi‑Fi) ===\n");
console.log("Otwórz w przeglądarce na telefonie:\n");
console.log(`  ${url}\n`);
console.log("Serwer musi działać: npm run dev (port " + port + ").\n");
console.log("Jeśli cookies/API nie działają, dopisz ten adres do CLIENT_ORIGINS w .env\n");

const qrImg = `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=${encodeURIComponent(url)}`;
console.log("QR (obrazek — otwórz na PC i zeskanuj telefonem):\n");
console.log(`  ${qrImg}\n`);

try {
  execSync(`npx -y qrcode-terminal "${url}"`, { stdio: "inherit", shell: true, timeout: 20000 });
} catch {
  console.log("(Opcjonalny QR ASCII niedostępny — użyj linku obrazka powyżej.)\n");
}
