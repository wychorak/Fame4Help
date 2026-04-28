import { existsSync } from "node:fs";
import { execSync } from "node:child_process";

const REQUIRED_FILES = ["firebase.json", "firestore.rules", "firestore.indexes.json", ".firebaserc"];

function run(command) {
  return execSync(command, { encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] }).trim();
}

function printSection(title) {
  console.log(`\n=== ${title} ===`);
}

let hasError = false;

printSection("Firebase files");
for (const file of REQUIRED_FILES) {
  const ok = existsSync(file);
  console.log(`${ok ? "OK " : "ERR"} ${file}`);
  if (!ok) hasError = true;
}

printSection("Firebase CLI");
try {
  const version = run("npx --yes --package firebase-tools firebase --version");
  console.log(`OK firebase-tools ${version}`);
} catch (error) {
  console.log("ERR cannot start firebase-tools via npx");
  hasError = true;
}

printSection("Authentication");
try {
  const loggedIn = run("npx --yes --package firebase-tools firebase login:list");
  if (!loggedIn || /No authorized accounts/i.test(loggedIn)) {
    console.log("ERR not logged in. Run: npm run firebase:login");
    hasError = true;
  } else {
    console.log(`OK ${loggedIn}`);
  }
} catch (error) {
  console.log("ERR login check failed. Run: npm run firebase:login");
  hasError = true;
}

printSection("Active project");
try {
  const active = run("npx --yes --package firebase-tools firebase use");
  if (/No active project/i.test(active)) {
    console.log("ERR no active project. Run: npx --yes --package firebase-tools firebase use --add fame4help");
    hasError = true;
  } else {
    console.log(`OK ${active}`);
  }
} catch (error) {
  console.log("ERR active project check failed. Run: npx --yes --package firebase-tools firebase use --add fame4help");
  hasError = true;
}

printSection("Summary");
if (hasError) {
  console.log("Doctor found issues. Fix ERR items before deploy.");
  process.exit(1);
}

console.log("Firebase CLI setup looks good.");
