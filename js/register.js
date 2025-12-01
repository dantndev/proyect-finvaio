function handleRegisterSubmit(e) { 
    e.preventDefault(); 
    const btn = e.target.querySelector('button[type="submit"]'); 
    const originalContent = btn.innerHTML; 
    btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Creando cuenta...'; 
    btn.disabled = true; 
 
    setTimeout(() => { 
        btn.innerHTML = originalContent; 
        btn.disabled = false; 
        window.location.href = 'dashboard.html'; 
    }, 1500); 
}