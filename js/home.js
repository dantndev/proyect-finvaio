// TYPEWRITER EFFECT FOR AI INPUT 
const aiInput = document.getElementById('aiInput'); 
const phrases = [ 
    "Quiero que mis ahorros crezcan...", 
    "No sé cómo empezar a invertir...", 
    "Quiero irme de viaje a Europa...", 
    "Quiero comprar mi primer auto...", 
    "Busco rendimientos reales..." 
]; 
 
if (aiInput) { // Check if element exists to avoid errors on pages without it 
    let currentPhraseIndex = 0; 
    let currentCharIndex = 0; 
    let isDeleting = false; 
    let typeSpeed = 100; 
 
    function typeWriter() { 
        const currentPhrase = phrases[currentPhraseIndex]; 
         
        if (isDeleting) { 
            aiInput.setAttribute('placeholder', currentPhrase.substring(0, currentCharIndex - 1)); 
            currentCharIndex--; 
            typeSpeed = 50; 
        } else { 
            aiInput.setAttribute('placeholder', currentPhrase.substring(0, currentCharIndex + 1)); 
            currentCharIndex++; 
            typeSpeed = 100; 
        } 
 
        if (!isDeleting && currentCharIndex === currentPhrase.length) { 
            isDeleting = true; 
            typeSpeed = 2000; // Pause at end 
        } else if (isDeleting && currentCharIndex === 0) { 
            isDeleting = false; 
            currentPhraseIndex = (currentPhraseIndex + 1) % phrases.length; 
            typeSpeed = 500; // Pause before new phrase 
        } 
 
        setTimeout(typeWriter, typeSpeed); 
    } 
     
    // Start typewriter 
    setTimeout(typeWriter, 1000); 
} 
 
function handleAIPlan(e) { 
    e.preventDefault(); 
    const btn = e.target.querySelector('button[type="submit"]'); 
    const originalText = btn.innerText; 
    btn.innerText = 'Analizando...'; 
    btn.disabled = true; 
 
    setTimeout(() => { 
        btn.innerText = originalText; 
        btn.disabled = false; 
        // Just scroll to calculator for now to simulate the "next step" 
        const slider = document.getElementById('investmentSlider'); 
        if(slider) slider.scrollIntoView({behavior: 'smooth'}); 
    }, 800); 
} 
 
function updateCalculator() { 
    const monthlySlider = document.getElementById('investmentSlider'); 
    const initialSlider = document.getElementById('initialSlider'); 
     
    if(!monthlySlider || !initialSlider) return; 
     
    const monthlyDisplay = document.getElementById('sliderValueDisplay'); 
    const initialDisplay = document.getElementById('initialValueDisplay'); 
    const resultDisplay = document.getElementById('calcResult'); 
    const profitDisplay = document.getElementById('calcProfit'); 
     
    const monthlyVal = parseInt(monthlySlider.value); 
    const initialVal = parseInt(initialSlider.value); 
     
    monthlyDisplay.innerText = '$' + monthlyVal.toLocaleString('es-MX'); 
    initialDisplay.innerText = '$' + initialVal.toLocaleString('es-MX'); 
 
    // Logic: Compound Interest over 3 years at 12% annual return 
    // Formula per year: (Principal + AnnualContribution) * (1 + Rate) 
    const years = 3; 
    const rate = 0.12; 
    let total = initialVal; 
    let totalInvested = initialVal; 
 
    for(let i = 0; i < years; i++) { 
        // Add monthly contributions for the year (simplified as lump sum for demo visual speed, or monthly compounding) 
        // Let's do monthly compounding for slightly better accuracy in a "Pro" tool feel 
        for(let m = 0; m < 12; m++) { 
            total = (total + monthlyVal) * (1 + (rate/12)); 
            totalInvested += monthlyVal; 
        } 
    } 
     
    const profit = total - totalInvested; 
     
    resultDisplay.innerText = '$' + Math.floor(total).toLocaleString('es-MX'); 
    profitDisplay.innerHTML = `<i class="fa-solid fa-arrow-trend-up"></i> +$${Math.floor(profit).toLocaleString('es-MX')} de puro rendimiento`; 
} 
 
// Init calc on load 
window.addEventListener('DOMContentLoaded', (event) => { 
    updateCalculator(); 
});