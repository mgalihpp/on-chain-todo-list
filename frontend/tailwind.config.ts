import type { Config } from "tailwindcss";

const config: Config = {
    darkMode: "class",
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                "primary": "#1337ec",
                "primary-hover": "#0e2aba",
                "background-light": "#f6f6f8",
                "background-dark": "#101322",
                "surface-dark": "#1a1d2d",
                "surface-border": "#282b39",
            },
            fontFamily: {
                "display": ["Manrope", "Noto Sans", "sans-serif"],
            },
            borderRadius: {
                "DEFAULT": "0.25rem",
                "lg": "0.5rem",
                "xl": "0.75rem",
                "2xl": "1rem",
                "full": "9999px",
            },
        },
    },
    plugins: [],
};

export default config;
