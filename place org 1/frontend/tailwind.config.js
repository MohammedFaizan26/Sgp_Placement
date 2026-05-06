/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: "#3b82f6", // Professional blue
                secondary: "#8b5cf6", // Purple
                success: "#10b981", // Green
                danger: "#ef4444", // Red
                warning: "#f59e0b", // Amber
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
            },
            boxShadow: {
                'soft': '0 4px 12px rgba(0, 0, 0, 0.08)',
                'md': '0 10px 25px rgba(0, 0, 0, 0.1)',
                'lg': '0 20px 40px rgba(0, 0, 0, 0.15)',
                'xl': '0 25px 50px rgba(0, 0, 0, 0.2)',
                'glow': '0 0 20px rgba(59, 130, 246, 0.4)',
                'glow-purple': '0 0 20px rgba(139, 92, 246, 0.4)',
            },
            animation: {
                'fadeIn': 'fadeIn 0.5s ease-in-out',
                'slideInLeft': 'slideInLeft 0.6s ease-out',
                'slideInRight': 'slideInRight 0.6s ease-out',
                'scaleIn': 'scaleIn 0.4s ease-out',
                'bounce-gentle': 'bounceGentle 2s ease-in-out infinite',
                'pulse-gentle': 'pulseGentle 2s ease-in-out infinite',
            },
            keyframes: {
                fadeIn: {
                    from: { opacity: '0', transform: 'translateY(20px)' },
                    to: { opacity: '1', transform: 'translateY(0)' },
                },
                slideInLeft: {
                    from: { opacity: '0', transform: 'translateX(-30px)' },
                    to: { opacity: '1', transform: 'translateX(0)' },
                },
                slideInRight: {
                    from: { opacity: '0', transform: 'translateX(30px)' },
                    to: { opacity: '1', transform: 'translateX(0)' },
                },
                scaleIn: {
                    from: { opacity: '0', transform: 'scale(0.95)' },
                    to: { opacity: '1', transform: 'scale(1)' },
                },
                bounceGentle: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-5px)' },
                },
                pulseGentle: {
                    '0%, 100%': { opacity: '1' },
                    '50%': { opacity: '0.7' },
                },
            },
            backgroundImage: {
                'gradient-primary': 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                'gradient-warm': 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
                'gradient-cool': 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
            },
            borderRadius: {
                'xl': '1rem',
                '2xl': '1.5rem',
                '3xl': '2rem',
            },
        },
    },
    plugins: [],
}
