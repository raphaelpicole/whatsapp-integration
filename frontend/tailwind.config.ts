import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        wa: {
          green: '#25D366',
          dark: '#128C7E',
          light: '#DCF8C6',
          darkBg: '#111B21',
          chatBg: '#ECE5DD',
        }
      }
    },
  },
  plugins: [],
};

export default config;
