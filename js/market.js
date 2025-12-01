// Market Data State
let marketData = [];

async function fetchMarketData() {
    const token = localStorage.getItem('token');
    if (!token) return; // User not logged in, maybe show public data? Assuming protected.

    try {
        const response = await fetch(`${API_BASE_URL}/pools`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
            marketData = await response.json();
            renderMarketUI();
        } else {
            console.error('Failed to load pools');
        }
    } catch (err) {
        console.error('Error fetching pools:', err);
    }
}

function renderMarket() {
    // Wrapper to fetch then render
    fetchMarketData();
}

function renderMarketUI() {
    const container = document.getElementById('market-grid');
    if (!container) return;

    container.innerHTML = '';

    marketData.forEach(pool => {
        // Calculate Percentages
        const percentageFilled = (pool.currentUsers / pool.totalCapacity) * 100;
        
        // Color Logic
        let progressColor = 'bg-blue-600';
        let counterClass = 'text-green-600 bg-green-50 border-green-200'; // Default Green (< 50% filled)
        
        if (percentageFilled > 75) { 
            // < 25% remaining (Red)
            progressColor = 'bg-red-500';
            counterClass = 'text-red-600 bg-red-50 border-red-200';
        } else if (percentageFilled > 50) {
            // > 50% filled (Yellow)
            progressColor = 'bg-yellow-500';
            counterClass = 'text-yellow-600 bg-yellow-50 border-yellow-200';
        }

        // Card HTML
        const card = document.createElement('div');
        card.className = 'bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col transition hover:shadow-md';
        
        // Header
        const header = `
            <div class="p-6 pb-4">
                <div class="flex justify-between items-start mb-4">
                    <div class="h-12 w-12 rounded-xl ${pool.iconColor} flex items-center justify-center text-xl">
                        <i class="fa-solid ${pool.icon}"></i>
                    </div>
                    <span class="${pool.riskColor} text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                        Riesgo ${pool.risk}
                    </span>
                </div>
                <h3 class="text-xl font-bold text-gray-900">${pool.name}</h3>
                <p class="text-gray-500 text-sm mt-2 min-h-[40px]">${pool.description}</p>
            </div>
        `;

        // Progress Section
        const progressSection = `
            <div class="px-6 py-2">
                <div class="flex justify-between text-xs font-bold mb-1">
                    <span class="text-gray-400">Ocupación del Pool</span>
                    <span class="${counterClass.split(' ')[0]}">${Math.round(percentageFilled)}%</span>
                </div>
                <div class="w-full bg-gray-100 rounded-full h-2.5 mb-4">
                    <div class="${progressColor} h-2.5 rounded-full transition-all duration-500" style="width: ${percentageFilled}%"></div>
                </div>
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                        <span class="border px-2 py-1 rounded-lg text-xs font-bold ${counterClass} flex items-center gap-1 transition-colors duration-300">
                            <i class="fa-solid fa-user-group"></i> ${pool.currentUsers.toLocaleString()}
                        </span>
                        <span class="text-xs text-gray-400">usuarios</span>
                    </div>
                    <span class="text-xs text-gray-400 font-medium">Cupo: ${pool.totalCapacity.toLocaleString()}</span>
                </div>
            </div>
        `;

        // Action Section (Join / Leave)
        let actionSection = '';
        if (pool.userInvested > 0) {
            // Already joined state
            actionSection = `
                <div class="p-6 pt-4 mt-auto border-t border-gray-50 bg-gray-50/50">
                    <div class="mb-4 text-center">
                        <p class="text-xs text-gray-400 uppercase font-bold">Tu Inversión Actual</p>
                        <p class="text-2xl font-bold text-finvaio-600">$${pool.userInvested.toLocaleString()}</p>
                    </div>
                    <button onclick="leavePool('${pool.id}')" class="w-full py-2.5 border border-red-200 text-red-500 font-bold rounded-xl hover:bg-red-50 transition text-sm">
                        <i class="fa-solid fa-right-from-bracket mr-1"></i> Retirar Fondos
                    </button>
                </div>
            `;
        } else {
            // Not joined state
            const isFull = pool.currentUsers >= pool.totalCapacity;
            actionSection = `
                <div class="p-6 pt-4 mt-auto border-t border-gray-50">
                    <div class="mb-4">
                        <label class="block text-xs font-bold text-gray-500 mb-1">Monto a invertir (Min $${pool.minEntry})</label>
                        <div class="relative">
                            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
                            <input type="number" id="input-${pool.id}" class="w-full pl-6 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-finvaio-500 focus:border-finvaio-500 outline-none transition" placeholder="${pool.minEntry}">
                        </div>
                    </div>
                    <button onclick="joinPool('${pool.id}')" ${isFull ? 'disabled' : ''} class="w-full py-2.5 bg-finvaio-600 hover:bg-finvaio-700 text-white font-bold rounded-xl transition shadow-md disabled:bg-gray-300 disabled:cursor-not-allowed text-sm">
                        ${isFull ? 'Pool Lleno' : 'Unirme al Pool'}
                    </button>
                </div>
            `;
        }

        card.innerHTML = header + progressSection + actionSection;
        container.appendChild(card);
    });
}

async function joinPool(poolId) {
    const pool = marketData.find(p => p.id === poolId);
    const input = document.getElementById(`input-${poolId}`);
    const token = localStorage.getItem('token');
    
    if (!pool || !input || !token) return;

    const amount = parseInt(input.value);

    if (!amount || amount < pool.minEntry) {
        alert(`El monto mínimo para ${pool.name} es de $${pool.minEntry}`);
        return;
    }

    // UI Feedback
    const btn = document.querySelector(`button[onclick="joinPool('${poolId}')"]`);
    if(btn) {
        const originalText = btn.innerText;
        btn.innerText = 'Procesando...';
        btn.disabled = true;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/pools/join`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ poolId, amount })
        });

        const data = await response.json();

        if (response.ok) {
            alert(`¡Inversión exitosa!`);
            fetchMarketData(); // Reload data
        } else {
            throw new Error(data.error || 'Error al unirse');
        }
    } catch (err) {
        console.error(err);
        alert(err.message);
        if(btn) {
            btn.innerText = 'Unirme al Pool';
            btn.disabled = false;
        }
    }
}

async function leavePool(poolId) {
    const pool = marketData.find(p => p.id === poolId);
    const token = localStorage.getItem('token');
    if (!pool || !token) return;

    if (confirm(`¿Estás seguro que deseas salir del ${pool.name}?`)) {
        try {
            const response = await fetch(`${API_BASE_URL}/pools/leave`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ poolId })
            });

            if (response.ok) {
                fetchMarketData();
            } else {
                alert('Error al retirar fondos.');
            }
        } catch (err) {
            console.error(err);
            alert('Error de conexión.');
        }
    }
}

// Initial Render on Load logic is handled in dashboard.js or common
// But we can expose the render function globally
window.renderMarket = renderMarket;
