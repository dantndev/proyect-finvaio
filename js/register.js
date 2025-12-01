async function handleRegisterSubmit(e) { 
    e.preventDefault(); 
    const btn = e.target.querySelector('button[type="submit"]'); 
    
    const nameInput = document.getElementById('reg-name');
    const emailInput = document.getElementById('reg-email');
    const passwordInput = document.getElementById('reg-password');

    const originalContent = btn.innerHTML; 
    btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Creando cuenta...'; 
    btn.disabled = true; 

    try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: nameInput.value,
                email: emailInput.value,
                password: passwordInput.value
            })
        });

        const data = await response.json();

        if (response.ok) {
            // Auto login logic (save token)
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));

            btn.innerHTML = '<i class="fa-solid fa-check"></i> ¡Creada!';
            setTimeout(() => { 
                window.location.href = 'dashboard.html'; 
            }, 1000);
        } else {
            throw new Error(data.error || 'Error al registrarse');
        }

    } catch (err) {
        console.error(err);
        btn.innerHTML = originalContent;
        btn.disabled = false;
        alert(err.message);
    }
}