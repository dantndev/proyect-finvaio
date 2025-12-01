// Chart Initialization - Kept for compatibility but might not be used if chart canvas is missing
let myChart = null; 
function initChart() { 
    const canvas = document.getElementById('performanceChart'); 
    if (!canvas) return; // Guard clause 
 
    const ctx = canvas.getContext('2d'); 
    if (myChart) myChart.destroy(); 
 
    let gradient = ctx.createLinearGradient(0, 0, 0, 400); 
    gradient.addColorStop(0, 'rgba(37, 99, 235, 0.2)'); 
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)'); 
 
    myChart = new Chart(ctx, { 
        type: 'line', 
        data: { 
            labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul'], 
            datasets: [{ 
                label: 'Valor de tu Participación', 
                data: [41000, 41500, 41200, 42800, 43500, 44100, 45230], 
                borderColor: '#2563eb', 
                backgroundColor: gradient, 
                borderWidth: 3, 
                pointBackgroundColor: '#ffffff', 
                pointBorderColor: '#2563eb', 
                pointBorderWidth: 2, 
                pointRadius: 4, 
                pointHoverRadius: 6, 
                fill: true, 
                tension: 0.4 
            }] 
        }, 
        options: { 
            responsive: true, 
            maintainAspectRatio: false, 
            plugins: { 
                legend: { display: false }, 
                tooltip: { 
                    backgroundColor: '#172554', 
                    titleFont: { family: 'Inter', size: 13 }, 
                    bodyFont: { family: 'Inter', size: 14, weight: 'bold' }, 
                    padding: 10, 
                    displayColors: false, 
                    callbacks: { 
                        label: function(context) { 
                            return '$ ' + context.parsed.y.toLocaleString('es-MX'); 
                        } 
                    } 
                } 
            }, 
            scales: { 
                x: { 
                    grid: { display: false }, 
                    ticks: { font: { family: 'Inter' }, color: '#9ca3af' } 
                }, 
                y: { 
                    display: false, 
                    min: 40000 
                } 
            }, 
            interaction: { 
                mode: 'index', 
                intersect: false, 
            }, 
        } 
    }); 
} 

// VIEW SWITCHING LOGIC
function switchDashView(viewName) {
    // 1. Hide all views
    const views = document.querySelectorAll('.dash-view');
    views.forEach(view => {
        view.classList.add('hidden');
    });

    // 2. Show target view
    const targetView = document.getElementById(`view-${viewName}`);
    if (targetView) {
        targetView.classList.remove('hidden');
    }

    // 3. Update active nav button
    const navButtons = document.querySelectorAll('.dash-nav-btn');
    navButtons.forEach(btn => {
        // Reset styles to default (text-gray-600)
        btn.classList.remove('text-finvaio-600', 'bg-finvaio-50');
        btn.classList.add('text-gray-600');
    });

    const activeBtn = document.getElementById(`nav-${viewName}`);
    if (activeBtn) {
        activeBtn.classList.remove('text-gray-600');
        activeBtn.classList.add('text-finvaio-600', 'bg-finvaio-50');
    }

    // 4. Update Page Title
    const titles = {
        'summary': 'Resumen General',
        'market': 'Mercado de Pools',
        'portfolio': 'Mis Inversiones',
        'history': 'Historial de Movimientos',
        'goals': 'Metas Financieras',
        'settings': 'Configuración'
    };
    const pageTitle = document.getElementById('page-title');
    if (pageTitle && titles[viewName]) {
        pageTitle.innerText = titles[viewName];
    }

    // 5. Close mobile sidebar if open
    closeMobileSidebar();

    // 6. Handle specific view logic
    if (viewName === 'market') {
        if (typeof window.renderMarket === 'function') {
            window.renderMarket();
        }
    }
}

// MOBILE SIDEBAR LOGIC
function openMobileSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    
    if (sidebar) {
        sidebar.classList.remove('hidden');
        sidebar.classList.add('fixed', 'inset-y-0', 'left-0', 'flex'); // Ensure it displays
    }
    if (overlay) {
        overlay.classList.remove('hidden');
    }
}

function closeMobileSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    
    if (sidebar) {
        sidebar.classList.add('hidden'); 
        sidebar.classList.remove('fixed', 'inset-y-0', 'left-0', 'flex');
    }
    if (overlay) {
        overlay.classList.add('hidden');
    }
}

// Initialize logic when DOM is loaded 
window.addEventListener('DOMContentLoaded', () => { 
    initChart(); 

    // Mobile Menu Button
    const mobileBtn = document.getElementById('mobile-dash-menu-btn');
    if (mobileBtn) {
        mobileBtn.addEventListener('click', openMobileSidebar);
    }

    // Close Button (Mobile)
    const closeBtn = document.getElementById('close-sidebar-btn');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeMobileSidebar);
    }

    // Overlay click
    const overlay = document.getElementById('sidebar-overlay');
    if (overlay) {
        overlay.addEventListener('click', closeMobileSidebar);
    }
});