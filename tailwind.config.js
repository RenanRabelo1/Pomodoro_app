/** @type {import('tailwindcss').Config} */
module.exports = {
  // Ajustado para buscar arquivos na raiz e na pasta components
  content: ["./*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {},
  },
  plugins: [],
}