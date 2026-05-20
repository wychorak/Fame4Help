/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        fame: "#8ACE00",
        ink: "#101214",
        mist: "#F4F6F8"
      },
      fontFamily: {
        poppins: ["Poppins"]
      }
    }
  },
  plugins: []
};
