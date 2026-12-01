import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
    darkMode: "class",
    content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
  \textend: {
  \tcolors: {
  \t\tbackground: 'hsl(var(--background))',
  \t\tforeground: 'hsl(var(--foreground))',
  \t\tcard: {
  \t\t\tDEFAULT: 'hsl(var(--card))',
  \t\t\tforeground: 'hsl(var(--card-foreground))'
  \t\t},
  \t\tpopover: {
  \t\t\tDEFAULT: 'hsl(var(--popover))',
  \t\t\tforeground: 'hsl(var(--popover-foreground))'
  \t\t},
  \t\tprimary: {
  \t\t\tDEFAULT: 'hsl(var(--primary))',
  \t\t\tforeground: 'hsl(var(--primary-foreground))'
  \t\t},
  \t\tsecondary: {
  \t\t\tDEFAULT: 'hsl(var(--secondary))',
  \t\t\tforeground: 'hsl(var(--secondary-foreground))'
  \t\t},
  \t\tmuted: {
  \t\t\tDEFAULT: 'hsl(var(--muted))',
  \t\t\tforeground: 'hsl(var(--muted-foreground))'
  \t\t},
  \t\taccent: {
  \t\t\tDEFAULT: 'hsl(var(--accent))',
  \t\t\tforeground: 'hsl(var(--accent-foreground))'
  \t\t},
  \t\tdestructive: {
  \t\t\tDEFAULT: 'hsl(var(--destructive))',
  \t\t\tforeground: 'hsl(var(--destructive-foreground))'
  \t\t},
  \t\tborder: 'hsl(var(--border))',
  \t\tinput: 'hsl(var(--input))',
  \t\tring: 'hsl(var(--ring))',
  \t\tchart: {
  \t\t\t'1': 'hsl(var(--chart-1))',
  \t\t\t'2': 'hsl(var(--chart-2))',
  \t\t\t'3': 'hsl(var(--chart-3))',
  \t\t\t'4': 'hsl(var(--chart-4))',
  \t\t\t'5': 'hsl(var(--chart-5))'
  \t\t}
  \t},
  \tborderRadius: {
  \t\tlg: 'var(--radius)',
  \t\tmd: 'calc(var(--radius) - 2px)',
  \t\tsm: 'calc(var(--radius) - 4px)'
  \t}
  }
  },
  plugins: [tailwindcssAnimate],
};
export default config;
