// Frontend Configuration
const API_BASE_URL = window.location.hostname === 'localhost' ? 'https://finvaio-api.onrender.com' : '/api';

// Tailwind Configuration
tailwind.config = { 
    theme: { 
        extend: { 
            fontFamily: { 
                sans: ['Inter', 'sans-serif'], 
            }, 
            colors: { 
                // Paleta Azul (Trust Blue) - Finvaio 
                finvaio: { 
                    50: '#eff6ff', 
                    100: '#dbeafe', 
                    500: '#3b82f6', 
                    600: '#2563eb', // Main Brand Color 
                    800: '#1e40af', 
                    900: '#1e3a8a', 
                    950: '#172554', // Darker Blue for Business 
                }, 
                accent: { 
                    500: '#f97316', // Naranja 
                } 
            }, 
            animation: { 
                marquee: 'marquee 25s linear infinite', 
                slideDown: 'slideDown 0.3s ease-out', 
            }, 
            keyframes: { 
                marquee: { 
                    '0%': { transform: 'translateX(0%)' }, 
                    '100%': { transform: 'translateX(-100%)' }, 
                }, 
                slideDown: { 
                    '0%': { opacity: 0, transform: 'translateY(-10px)' }, 
                    '100%': { opacity: 1, transform: 'translateY(0)' }, 
                } 
            } 
        } 
    } 
}