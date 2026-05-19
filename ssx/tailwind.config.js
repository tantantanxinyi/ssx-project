// tailwind.config.js
module.exports = {
  content: ["./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
  media: false, // or 'media' or 'class'
  theme: {
    colors: {
      primary: "#3374EB",
      red: "#ff4949",
      white: "#ffffff"
    }
  },
  variants: {
    extend: {}
  },
  plugins: []
};
