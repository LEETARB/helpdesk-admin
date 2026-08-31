import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// مسار القاعدة قابل للضبط:
//  - Docker خلف البوابة الموحّدة:  VITE_BASE_PATH=/admin/
//  - Vercel (دومين مستقل من الجذر): اتركه فارغاً ⇒ "/"
export default defineConfig({
  base: process.env.VITE_BASE_PATH || "/",
  plugins: [react()],
  server: { port: 5175, host: true },
  preview: { port: 5175, host: true },
});
