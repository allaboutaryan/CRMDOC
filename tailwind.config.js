/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#1B3A6B',
          dark: '#112543',
        },
        teal: {
          DEFAULT: '#0D9488',
          dark: '#0F766E',
          light: '#F0FDFA',
        },
        pagebg: '#F0F9FF',
        textdark: '#1E293B',
        textmuted: '#64748B',
        borderdefault: '#E2E8F0',
        borderstrong: '#CBD5E1',
        success: '#16A34A',
        warning: '#D97706',
        danger: '#DC2626',
        info: '#2563EB',
        overlay: 'rgba(15,23,42,0.45)',
        
        // Specialty colors
        dental: '#0D9488',
        ent: '#7C3AED',
        ophthalmology: '#2563EB',
        general: '#16A34A',
        blood: '#DC2626',
        dermatology: '#D97706',
        orthopedics: '#0891B2',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
