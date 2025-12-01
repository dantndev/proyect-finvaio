function toggleMobileMenu() { 
    const menu = document.getElementById('mobile-menu'); 
     
    // Si está cerrado (tiene max-h-0) lo abrimos 
    if (menu.classList.contains('max-h-0')) { 
        menu.classList.remove('max-h-0', 'opacity-0'); 
        // max-h-screen permite que crezca hasta el tamaño de la pantalla 
        menu.classList.add('max-h-screen', 'opacity-100'); 
    } else { 
        // Cerramos 
        menu.classList.remove('max-h-screen', 'opacity-100'); 
        menu.classList.add('max-h-0', 'opacity-0'); 
    } 
} 
 
function logout() { 
    // No-op for now in MPA without real auth 
    window.location.href = 'index.html'; 
}