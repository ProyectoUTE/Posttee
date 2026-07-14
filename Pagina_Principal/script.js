// ===================================
// POSTTEE - Script Principal
// ===================================

// Inicialización cuando el DOM está listo
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

// Función principal de inicialización
function initializeApp() {
    setupNavigation();
    setupButtons();
    setupScrollAnimations();
    setupSmoothScroll();
    setupFormInteractivity();
    setupDarkMode();
}

// ===================================
// 1. NAVEGACIÓN INTELIGENTE
// ===================================
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    // Actualizar enlace activo al hacer scroll
    window.addEventListener('scroll', () => {
        updateActiveNavLink();
    });

    // Click en navegación
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });

    // Efecto hover mejorado
    navLinks.forEach(link => {
        link.addEventListener('mouseenter', () => {
            link.style.transition = 'all 0.3s ease';
        });
    });
}

function updateActiveNavLink() {
    const scrollPosition = window.scrollY;
    const sections = document.querySelectorAll('section');
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        const sectionHeight = section.offsetHeight;
        
        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            const id = section.id;
            const navLinks = document.querySelectorAll('.nav-link');
            navLinks.forEach(link => link.classList.remove('active'));
            
            if (id) {
                const activeLink = document.querySelector(`[href="#${id}"]`);
                if (activeLink) activeLink.classList.add('active');
            }
        }
    });
}

// ===================================
// 2. SETUP DE BOTONES
// ===================================
function setupButtons() {
    const btnStarted = document.getElementById('btn-started');
    const btnReporte = document.getElementById('btnreporte');
    const btnReporteCta = document.getElementById('btnreporte-cta');
    const btnReporteHero = document.getElementById('btnreporte-hero');

    // Botones principales
    [btnStarted, btnReporte, btnReporteCta, btnReporteHero].forEach(btn => {
        if (btn) {
            btn.addEventListener('click', (event) => {
                event.preventDefault();
                handleReporteClick();
            });
            
            // Efecto ripple mejorado
            btn.addEventListener('mousedown', (e) => {
                createRipple(e, btn);
            });

            // Efecto de presión
            btn.addEventListener('mousedown', () => {
                btn.style.transform = 'scale(0.98)';
            });
            
            btn.addEventListener('mouseup', () => {
                btn.style.transform = 'scale(1)';
            });
        }
    });
}

// Efecto ripple en botones
function createRipple(event, button) {
    const ripple = document.createElement('span');
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;

    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    ripple.classList.add('ripple');

    // Agregar estilos de ripple si no existen
    if (!document.querySelector('style[data-ripple]')) {
        const style = document.createElement('style');
        style.setAttribute('data-ripple', 'true');
        style.textContent = `
            .ripple {
                position: absolute;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.6);
                transform: scale(0);
                animation: ripple-animation 0.6s ease-out;
                pointer-events: none;
            }
            @keyframes ripple-animation {
                to {
                    transform: scale(4);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }

    button.appendChild(ripple);

    setTimeout(() => ripple.remove(), 600);
}

// Manejar click en botones de reporte
function handleReporteClick() {
    showNotification('Preparando flujo de creación de reporte...', 'success');

    // Comprobar si existe sesión activa en sessionStorage o localStorage
    const sesion = sessionStorage.getItem('postteeAlumno') || localStorage.getItem('postteeAlumno');

    // Pequeña animación/retardo para UX
    setTimeout(() => {
        if (sesion) {
            // Si hay sesión, llevar al alumno al formulario de reportes
            window.location.href = '../PaginaReporte/PaginaReporte.html';
        } else {
            // Si no hay sesión, redirigir a login guardando intención en la URL
            const loginUrl = '../PaginaInicioSesion/PaginaSesion.html?redirect=crear-reporte';
            window.location.href = loginUrl;
        }
    }, 450);
}

// ===================================
// 3. ANIMACIONES AL SCROLL
// ===================================
function setupScrollAnimations() {
    // Crear Intersection Observer para animar elementos al entrar en viewport
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in-view');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observar feature cards
    document.querySelectorAll('.feature-card').forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.animation = `fadeInUp 0.6s ease ${index * 0.1}s forwards`;
        observer.observe(card);
    });

    // Observar secciones
    document.querySelectorAll('section').forEach(section => {
        observer.observe(section);
    });

    // Agregar estilos de animación si no existen
    if (!document.querySelector('style[data-animations]')) {
        const style = document.createElement('style');
        style.setAttribute('data-animations', 'true');
        style.textContent = `
            @keyframes slideInLeft {
                from {
                    opacity: 0;
                    transform: translateX(-50px);
                }
                to {
                    opacity: 1;
                    transform: translateX(0);
                }
            }
            @keyframes slideInRight {
                from {
                    opacity: 0;
                    transform: translateX(50px);
                }
                to {
                    opacity: 1;
                    transform: translateX(0);
                }
            }
            .animate-in-view {
                animation: fadeInUp 0.6s ease forwards !important;
            }
        `;
        document.head.appendChild(style);
    }
}

// ===================================
// 4. SCROLL SUAVE
// ===================================
function setupSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // Evitar si es un enlace vacío
            if (href === '#') return;
            
            e.preventDefault();
            
            const element = document.querySelector(href);
            if (element) {
                element.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// ===================================
// 5. INTERACTIVIDAD DE FORMULARIOS
// ===================================
function setupFormInteractivity() {
    // Agregar efectos a inputs si existen
    const inputs = document.querySelectorAll('input, textarea, select');
    
    inputs.forEach(input => {
        // Efecto al enfocarse
        input.addEventListener('focus', () => {
            input.style.boxShadow = '0 0 0 3px rgba(99, 102, 241, 0.1)';
            input.style.borderColor = 'var(--primary-color)';
            input.style.transition = 'all 0.3s ease';
        });

        // Efecto al desenfocarse
        input.addEventListener('blur', () => {
            input.style.boxShadow = 'none';
            input.style.borderColor = 'var(--border-color)';
        });

        // Validación en tiempo real
        input.addEventListener('input', () => {
            validateInput(input);
        });
    });
}

// Validar input
function validateInput(input) {
    const value = input.value.trim();
    
    if (input.type === 'email') {
        const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        input.style.borderColor = isValid ? 'var(--success-color)' : 'var(--border-color)';
    } else if (input.type === 'text' && value.length > 0) {
        input.style.borderColor = 'var(--success-color)';
    }
}

// ===================================
// 6. MODO OSCURO
// ===================================
function setupDarkMode() {
    // Verificar preferencia guardada
    const darkMode = localStorage.getItem('darkMode');
    
    if (darkMode === 'enabled') {
        enableDarkMode();
    }

    // Crear botón de modo oscuro si no existe
    if (!document.getElementById('darkModeToggle')) {
        createDarkModeButton();
    }
}

function createDarkModeButton() {
    const button = document.createElement('button');
    button.id = 'darkModeToggle';
    button.title = 'Cambiar modo oscuro';
    button.innerHTML = '🌙';
    button.style.cssText = `
        position: fixed;
        bottom: 2rem;
        right: 2rem;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        border: none;
        background: var(--primary-color);
        color: white;
        font-size: 1.5rem;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        transition: all 0.3s ease;
        z-index: 999;
        display: flex;
        align-items: center;
        justify-content: center;
    `;

    button.addEventListener('mouseover', () => {
        button.style.transform = 'scale(1.1)';
        button.style.boxShadow = '0 6px 20px rgba(99, 102, 241, 0.3)';
    });

    button.addEventListener('mouseout', () => {
        button.style.transform = 'scale(1)';
        button.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
    });

    button.addEventListener('click', toggleDarkMode);

    document.body.appendChild(button);
}

function toggleDarkMode() {
    const isDarkMode = document.body.classList.contains('dark-mode');
    
    if (isDarkMode) {
        disableDarkMode();
        localStorage.setItem('darkMode', 'disabled');
    } else {
        enableDarkMode();
        localStorage.setItem('darkMode', 'enabled');
    }
}

function enableDarkMode() {
    document.body.classList.add('dark-mode');
    
    // Agregar estilos de dark mode si no existen
    if (!document.querySelector('style[data-darkmode]')) {
        const style = document.createElement('style');
        style.setAttribute('data-darkmode', 'true');
        style.textContent = `
            body.dark-mode {
                --text-dark: #f3f4f6;
                --text-light: #d1d5db;
                --bg-light: #1f2937;
                --bg-white: #111827;
                --border-color: #374151;
                background-color: var(--bg-white);
                color: var(--text-dark);
            }
            body.dark-mode .navbar {
                background-color: var(--bg-white);
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
            }
            body.dark-mode .feature-card {
                background: var(--bg-light);
                border-color: var(--border-color);
            }
            body.dark-mode .footer {
                background-color: #0f172a;
            }
        `;
        document.head.appendChild(style);
    }

    // Actualizar botón
    const button = document.getElementById('darkModeToggle');
    if (button) button.innerHTML = '☀️';
}

function disableDarkMode() {
    document.body.classList.remove('dark-mode');
    
    const button = document.getElementById('darkModeToggle');
    if (button) button.innerHTML = '🌙';
}

// ===================================
// 7. NOTIFICACIONES
// ===================================
function showNotification(message, type = 'info') {
    // Crear contenedor de notificaciones si no existe
    let container = document.getElementById('notification-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'notification-container';
        container.style.cssText = `
            position: fixed;
            top: 2rem;
            right: 2rem;
            z-index: 1000;
            display: flex;
            flex-direction: column;
            gap: 1rem;
        `;
        document.body.appendChild(container);
    }

    // Crear notificación
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        padding: 1rem 1.5rem;
        border-radius: 0.5rem;
        color: white;
        font-weight: 500;
        animation: slideInRight 0.3s ease;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        max-width: 300px;
        word-wrap: break-word;
    `;

    // Asignar color según tipo
    const colors = {
        success: '#10b981',
        error: '#ef4444',
        warning: '#f59e0b',
        info: '#6366f1'
    };

    notification.style.backgroundColor = colors[type] || colors.info;

    container.appendChild(notification);

    // Remover después de 3 segundos
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ===================================
// 8. CONTADOR DE SCROLL
// ===================================
function setupScrollIndicator() {
    const indicator = document.createElement('div');
    indicator.id = 'scroll-indicator';
    indicator.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        height: 3px;
        background: linear-gradient(90deg, var(--primary-color), var(--secondary-color));
        z-index: 1001;
        width: 0%;
        transition: width 0.1s ease;
    `;
    document.body.appendChild(indicator);

    window.addEventListener('scroll', () => {
        const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (window.scrollY / scrollHeight) * 100;
        indicator.style.width = scrolled + '%';
    });
}

// ===================================
// 9. LOADING STATE PARA BOTONES
// ===================================
function setButtonLoading(button, isLoading) {
    if (isLoading) {
        button.disabled = true;
        button.style.opacity = '0.6';
        button.style.cursor = 'not-allowed';
        button.textContent = 'Cargando...';
    } else {
        button.disabled = false;
        button.style.opacity = '1';
        button.style.cursor = 'pointer';
        button.textContent = 'Crear reporte'; // O el texto original
    }
}

// ===================================
// 10. EFECTOS DE HOVER MEJORADOS
// ===================================
function setupAdvancedHovers() {
    const featureCards = document.querySelectorAll('.feature-card');
    
    featureCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            card.style.setProperty('--mouse-x', x + 'px');
            card.style.setProperty('--mouse-y', y + 'px');
        });
    });
}

// Llamar a setupScrollIndicator al cargar
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupScrollIndicator);
} else {
    setupScrollIndicator();
}

// Llamar a setupAdvancedHovers
setupAdvancedHovers();

// ===================================
// UTILIDADES
// ===================================

// Función para detectar si un elemento está en viewport
function isElementInViewport(el) {
    const rect = el.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}

// Exportar funciones útiles al scope global (por si se necesitan)
window.POSTTEE = {
    showNotification,
    setButtonLoading,
    isElementInViewport,
    toggleDarkMode
};
