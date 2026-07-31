import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  envDir: "../", // This tells Vite to look in the parent folder for the .env file!
});
