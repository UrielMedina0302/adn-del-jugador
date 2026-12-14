import { readFile } from "node:fs/promises";
import { API_CONFIG } from "../js/services/apiService.js";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const netlifyConfig = await readFile(new URL("../netlify.toml", import.meta.url), "utf8");
const gitignore = await readFile(new URL("../.gitignore", import.meta.url), "utf8");

assert(/X-Content-Type-Options\s*=\s*"nosniff"/.test(netlifyConfig), "Debe estar configurado nosniff.");
assert(/Referrer-Policy\s*=\s*"strict-origin-when-cross-origin"/.test(netlifyConfig), "Debe limitarse el referrer.");
assert(/Permissions-Policy\s*=\s*"camera=\(\), microphone=\(\), geolocation=\(\)"/.test(netlifyConfig), "Deben deshabilitarse permisos no usados.");
assert(/^\.env\.\*$/m.test(gitignore) && /^\.env$/m.test(gitignore), "Los archivos de entorno deben ignorarse en Git.");
assert(API_CONFIG.mode === "mock" && API_CONFIG.baseUrl === "", "La configuración inicial no debe depender de credenciales ni de una API externa.");

console.log("✓ seguridad estática: cabeceras, permisos, secretos locales y modo offline");
