/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
    './index.html',
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "var(--theme-background)",
        foreground: "var(--theme-foreground)",
        primary: {
          DEFAULT: "var(--theme-primary)",
          foreground: "var(--theme-primary-foreground)",
        },
        secondary: {
          DEFAULT: "var(--theme-secondary)",
          foreground: "var(--theme-secondary-foreground)",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // Stitch Custom Colors
        "surface": "var(--theme-surface)",
        "surface-container-low": "var(--theme-surface-container-low)",
        "secondary-fixed-dim": "var(--theme-secondary-fixed-dim)",
        "on-tertiary-fixed": "var(--theme-on-tertiary-fixed)",
        "on-secondary-fixed-variant": "var(--theme-on-secondary-fixed-variant)",
        "tertiary": "var(--theme-tertiary)",
        "surface-container-highest": "var(--theme-surface-container-highest)",
        "surface-variant": "var(--theme-surface-variant)",
        "tertiary-fixed": "var(--theme-tertiary-fixed)",
        "on-secondary-container": "var(--theme-on-secondary-container)",
        "secondary-fixed": "var(--theme-secondary-fixed)",
        "on-secondary-fixed": "var(--theme-on-secondary-fixed)",
        "surface-dim": "var(--theme-surface-dim)",
        "tertiary-container": "var(--theme-tertiary-container)",
        "on-primary-fixed": "var(--theme-on-primary-fixed)",
        "inverse-primary": "var(--theme-inverse-primary)",
        "on-error-container": "var(--theme-on-error-container)",
        "inverse-surface": "var(--theme-inverse-surface)",
        "outline": "var(--theme-outline)",
        "surface-tint": "var(--theme-surface-tint)",
        "on-surface": "var(--theme-on-surface)",
        "outline-variant": "var(--theme-outline-variant)",
        "primary-fixed": "var(--theme-primary-fixed)",
        "on-primary-fixed-variant": "var(--theme-on-primary-fixed-variant)",
        "surface-container-high": "var(--theme-surface-container-high)",
        "tertiary-fixed-dim": "var(--theme-tertiary-fixed-dim)",
        "on-tertiary": "var(--theme-on-tertiary)",
        "primary-container": "var(--theme-primary-container)",
        "on-tertiary-container": "var(--theme-on-tertiary-container)",
        "inverse-on-surface": "var(--theme-inverse-on-surface)",
        "on-tertiary-fixed-variant": "var(--theme-on-tertiary-fixed-variant)",
        "secondary-container": "var(--theme-secondary-container)",
        "error": "var(--theme-error)",
        "error-container": "var(--theme-error-container)",
        "primary-fixed-dim": "var(--theme-primary-fixed-dim)",
        "on-primary-container": "var(--theme-on-primary-container)",
        "on-surface-variant": "var(--theme-on-surface-variant)",
        "surface-container": "var(--theme-surface-container)",
        "on-error": "var(--theme-on-error)",
        "surface-container-lowest": "var(--theme-surface-container-lowest)",
        "on-background": "var(--theme-on-background)",
        "on-primary": "var(--theme-on-primary)",
        "surface-bright": "var(--theme-surface-bright)"
      },
      spacing: {
        "lg": "24px",
        "margin-mobile": "16px",
        "xs": "4px",
        "sm": "8px",
        "base": "4px",
        "md": "16px",
        "margin-desktop": "32px",
        "xl": "48px",
        "gutter": "24px",
        "container-max": "1440px"
      },
      fontFamily: {
        "headline-xl": ["Geist", "sans-serif"],
        "body-md": ["Hanken Grotesk", "sans-serif"],
        "headline-md": ["Geist", "sans-serif"],
        "label-md": ["Geist", "sans-serif"],
        "body-lg": ["Hanken Grotesk", "sans-serif"],
        "body-sm": ["Hanken Grotesk", "sans-serif"],
        "headline-lg-mobile": ["Geist", "sans-serif"],
        "headline-lg": ["Geist", "sans-serif"]
      },
      fontSize: {
        "headline-xl": ["48px", { "lineHeight": "56px", "letterSpacing": "-0.02em", "fontWeight": "600" }],
        "body-md": ["16px", { "lineHeight": "24px", "fontWeight": "400" }],
        "headline-md": ["24px", { "lineHeight": "32px", "fontWeight": "500" }],
        "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.05em", "fontWeight": "600" }],
        "body-lg": ["18px", { "lineHeight": "28px", "fontWeight": "400" }],
        "body-sm": ["14px", { "lineHeight": "20px", "fontWeight": "400" }],
        "headline-lg-mobile": ["28px", { "lineHeight": "34px", "fontWeight": "600" }],
        "headline-lg": ["32px", { "lineHeight": "40px", "letterSpacing": "-0.02em", "fontWeight": "600" }]
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}

