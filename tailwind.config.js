/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Noto Sans KR', 'system-ui', 'sans-serif'],
        kr: ['Noto Sans KR', 'Inter', 'sans-serif'],
      },
      colors: {
        chiiBg: '#FFFBF7',
        chiiInk: '#564238',
        chiiInkDeep: '#4A3728',
        chiiBorder: '#F4E1E6',
        chiiSakura: '#FFE0EB',
        chiiSakuraBtn: '#FFB8D0',
        chiiSky: '#DCF0FF',
        chiiSkyBtn: '#A8DAFF',
        chiiButter: '#FFF2CC',
        chiiButterBtn: '#FFE08A',
        chiiMint: '#D6F5E7',
        chiiMintBtn: '#A8E6CF',
        chiiLavender: '#EAE2FF',
        chiiLavenderBtn: '#CBB8FF',
        chiiPeach: '#FFE5D4',
        chiiPeachBtn: '#FFC39E',
      },
      boxShadow: {
        chii: '0 4px 0 #564238',
        chiiSm: '0 3px 0 #564238',
        chiiCard: '0 6px 20px -8px rgba(86, 66, 56, 0.12)',
      },
    },
  },
  plugins: [],
};
