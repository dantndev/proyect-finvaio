async function handleAuthSubmit(e) { 
    e.preventDefault(); 
    const btn = e.target.querySelector('button[type="submit"]'); 
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const originalContent = btn.innerHTML; 
    
    btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Verificando...'; 
    btn.disabled = true; 

    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: emailInput.value,
                password: passwordInput.value
            })
        });

        const data = await response.json();

        if (response.ok) {
            // Save token
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            
            btn.innerHTML = '<i class="fa-solid fa-check"></i> ¡Éxito!';
            setTimeout(() => { 
                window.location.href = 'dashboard.html'; 
            }, 500);
        } else {
            throw new Error(data.error || 'Error al iniciar sesión');
        }

    } catch (err) {
        console.error(err);
        btn.innerHTML = originalContent;
        btn.disabled = false;
        alert(err.message);
    }
}