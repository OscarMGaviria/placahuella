// cardsManager.js - Módulo para gestionar las cards del dashboard
class CardsManager {
    constructor(containerId, data, options = {}) {
        this.container = document.getElementById(containerId);
        this.data = data;
        this.filteredData = [...data];
        
        // Configuración por defecto
        this.options = {
            theme: 'default', // default, minimal, colorful, glassmorphism
            animationType: 'fadeInUp', // fadeInUp, slideInLeft, bounceIn, zoomIn
            updateInterval: 100, // Intervalo de animación para los números
            currency: 'COP',
            locale: 'es-CO',
            showIcons: true,
            showAnimations: true,
            ...options
        };

        // Configuración de las cards
        this.cardsConfig = [
            {
                id: 'totalProyectos',
                title: 'Proyectos',
                icon: 'project',
                value: this.calculateTotalProjects(),
                suffix: '',
                color: '#16a085',
                gradient: 'linear-gradient(135deg, #16a085 0%, #1abc9c 100%)',
                category: 'count'
            },
            {
                id: 'totalAlcance',
                title: 'Metros Totales',
                icon: 'ruler',
                value: this.calculateTotalLength(),
                suffix: 'm',
                color: '#16a085',
                gradient: 'linear-gradient(135deg, #16a085 0%, #1abc9c 100%)',
                category: 'distance'
            },
            {
                id: 'totalSubregiones',
                title: 'Subregiones',
                icon: 'map',
                value: this.calculateTotalSubregions(),
                suffix: '',
                color: '#27ae60',
                gradient: 'linear-gradient(135deg, #27ae60 0%, #2ecc71 100%)',
                category: 'count'
            },
            {
                id: 'totalMunicipios',
                title: 'Municipios',
                icon: 'building',
                value: this.calculateTotalMunicipalities(),
                suffix: '',
                color: '#16a085',
                gradient: 'linear-gradient(135deg, #16a085 0%, #1abc9c 100%)',
                category: 'count'
            },
            {
                id: 'valorTotal',
                title: 'Inversión Total',
                icon: 'money',
                value: this.calculateTotalValue(),
                suffix: '',
                color: '#16a085',
                gradient: 'linear-gradient(135deg, #16a085 0%, #1abc9c 100%)',
                category: 'currency'
            },
            {
                id: 'aporteGobernacion',
                title: 'Aporte Gobernación',
                icon: 'government',
                value: this.calculateGovernmentContribution(),
                suffix: '',
                color: '#8e44ad',
                gradient: 'linear-gradient(135deg, #8e44ad 0%, #9b59b6 100%)',
                category: 'currency'
            }
        ];

        this.animationQueue = [];
        this.isAnimating = false;
        
        this.init();
    }

    init() {
        this.createCardStyles();
        this.render();
        this.attachEventListeners();
        
        if (this.options.showAnimations) {
            this.startAnimations();
        }
    }

    // Métodos de cálculo
    calculateTotalProjects() {
        return this.filteredData.length;
    }

    calculateTotalLength() {
        return this.filteredData.reduce((sum, item) => sum + (item.alcance || 0), 0);
    }

    calculateTotalSubregions() {
        return [...new Set(this.filteredData.map(item => item.subregion))].length;
    }

    calculateTotalMunicipalities() {
        return [...new Set(this.filteredData.map(item => item.municipio))].length;
    }

    calculateTotalValue() {
        return this.filteredData.reduce((sum, item) => sum + (item.valorTotal || 0), 0);
    }

    calculateGovernmentContribution() {
        return this.filteredData.reduce((sum, item) => sum + (item.valorAporteGobernacion || 0), 0);
    }

    // Crear estilos dinámicos
    createCardStyles() {
        const styleId = 'cards-manager-styles';
        if (document.getElementById(styleId)) return;

        // Cargar Feather Icons si no están cargados
        if (!document.querySelector('script[src*="feather"]')) {
            const script = document.createElement('script');
            script.src = 'https://unpkg.com/feather-icons';
            script.onload = () => {
                if (window.feather) window.feather.replace();
            };
            document.head.appendChild(script);
        }

        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = `
            /* Usar el layout existente de .cards-row del styles.css */
            .cards-manager {
                display: contents;
            }

            /* Estilos mejorados similares a las gráficas */
            .stat-card {
                /* Base transparente como las gráficas */
                background: rgba(255, 255, 255, 0.3);
                backdrop-filter: blur(12px);
                border: 1px solid rgba(255, 255, 255, 0.3);
                border-radius: 16px;
                padding: 18px;
                display: flex;
                align-items: center;
                justify-content: center;
                color: #1a7a5e;
                font-size: 16px;
                height: 100%;
                box-shadow: 
                    0 4px 16px rgba(26, 122, 94, 0.1),
                    0 1px 4px rgba(0, 0, 0, 0.05),
                    inset 0 1px 0 rgba(255, 255, 255, 0.6);
                transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
                font-weight: 600;
                position: relative;
                overflow: hidden;
                cursor: pointer;
                flex-direction: column;
                text-align: center;
            }

            /* Efecto de cristal similar a las gráficas */
            .stat-card::before {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: linear-gradient(
                    135deg,
                    rgba(255, 255, 255, 0.4) 0%,
                    rgba(255, 255, 255, 0.1) 50%,
                    rgba(26, 122, 94, 0.05) 100%
                );
                border-radius: 16px;
                z-index: -1;
            }

            /* Efecto hover mejorado */
            .stat-card:hover {
                transform: translateY(-6px) scale(1.03);
                background: rgba(255, 255, 255, 0.8);
                backdrop-filter: blur(20px);
                border-color: rgba(47, 168, 122, 0.4);
                box-shadow: 
                    0 12px 32px rgba(47, 168, 122, 0.2),
                    0 4px 16px rgba(0, 0, 0, 0.1),
                    inset 0 1px 0 rgba(255, 255, 255, 0.8);
            }

            .stat-card:hover::before {
                background: linear-gradient(
                    135deg,
                    rgba(47, 168, 122, 0.1) 0%,
                    rgba(255, 255, 255, 0.3) 50%,
                    rgba(47, 168, 122, 0.05) 100%
                );
            }

            .stat-card:active {
                transform: translateY(-3px) scale(1.01);
            }

            /* Temas con transparencias */
            .stat-card.theme-minimal {
                background: rgba(248, 252, 250, 0.7);
                border-color: rgba(224, 240, 232, 0.5);
            }

            .stat-card.theme-minimal:hover {
                background: rgba(248, 252, 250, 0.9);
                border-color: rgba(47, 168, 122, 0.3);
            }

            .stat-card.theme-colorful {
                background: linear-gradient(135deg, 
                    rgba(26, 122, 94, 0.85) 0%, 
                    rgba(47, 168, 122, 0.75) 100%);
                border-color: rgba(255, 255, 255, 0.2);
                color: white;
                backdrop-filter: blur(15px);
            }

            .stat-card.theme-colorful::before {
                background: linear-gradient(
                    135deg,
                    rgba(255, 255, 255, 0.2) 0%,
                    rgba(255, 255, 255, 0.1) 50%,
                    transparent 100%
                );
            }

            .stat-card.theme-colorful:hover {
                background: linear-gradient(135deg, 
                    rgba(26, 122, 94, 0.95) 0%, 
                    rgba(47, 168, 122, 0.85) 100%);
                border-color: rgba(255, 255, 255, 0.4);
            }

            .stat-card.theme-glassmorphism {
                background: rgba(255, 255, 255, 0.15);
                border: 1px solid rgba(255, 255, 255, 0.2);
                backdrop-filter: blur(20px);
                box-shadow: 
                    0 8px 32px rgba(31, 38, 135, 0.15),
                    inset 0 1px 0 rgba(255, 255, 255, 0.3);
            }

            .stat-card.theme-glassmorphism:hover {
                background: rgba(255, 255, 255, 0.25);
                border-color: rgba(255, 255, 255, 0.4);
                backdrop-filter: blur(25px);
            }

            /* Iconos mejorados */
            .card-icon {
                width: 36px;
                height: 36px;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 12px;
                background: linear-gradient(135deg, 
                    rgba(26, 122, 94, 0.15) 0%, 
                    rgba(47, 168, 122, 0.1) 100%);
                border: 1px solid rgba(47, 168, 122, 0.2);
                color: var(--card-color, #1a7a5e);
                margin-bottom: 8px;
                flex-shrink: 0;
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                backdrop-filter: blur(10px);
                position: relative;
                z-index: 2;
            }

            .card-icon svg,
            .card-icon i {
                width: 20px !important;
                height: 20px !important;
                stroke-width: 2 !important;
            }

            .stat-card:hover .card-icon {
                transform: scale(1.15) rotate(5deg);
                background: linear-gradient(135deg, 
                    rgba(47, 168, 122, 0.25) 0%, 
                    rgba(26, 122, 94, 0.2) 100%);
                border-color: rgba(47, 168, 122, 0.4);
                box-shadow: 0 6px 20px rgba(47, 168, 122, 0.3);
            }

            .theme-colorful .card-icon {
                background: rgba(255, 255, 255, 0.2);
                border-color: rgba(255, 255, 255, 0.3);
                color: white;
            }

            .theme-colorful:hover .card-icon {
                background: rgba(255, 255, 255, 0.3);
                border-color: rgba(255, 255, 255, 0.5);
            }

            .theme-glassmorphism .card-icon {
                background: rgba(255, 255, 255, 0.2);
                border-color: rgba(255, 255, 255, 0.25);
                color: var(--card-color, #1a7a5e);
            }

            /* Valores con efecto glassmorphism */
            .card-value {
                font-size: 26px;
                font-weight: 800;
                color: var(--card-color, #1a7a5e);
                margin: 6px 0 2px 0;
                line-height: 1.1;
                display: flex;
                align-items: baseline;
                gap: 4px;
                justify-content: center;
                transition: all 0.3s ease;
                position: relative;
                z-index: 2;
                text-shadow: 0 2px 4px rgba(255, 255, 255, 0.8);
                filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.1));
            }

            .stat-card:hover .card-value {
                color: #2fa87a;
                transform: scale(1.05);
                text-shadow: 0 2px 8px rgba(47, 168, 122, 0.3);
            }

            .theme-colorful .card-value {
                color: white;
                text-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
            }

            .theme-colorful:hover .card-value {
                text-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
            }

            .card-suffix {
                font-size: 14px;
                font-weight: 600;
                opacity: 0.85;
                transition: all 0.3s;
            }

            .stat-card:hover .card-suffix {
                opacity: 1;
                transform: translateY(-1px);
            }

            /* Títulos con efecto cristal */
            .card-title {
                font-size: 10px;
                font-weight: 700;
                text-transform: uppercase;
                letter-spacing: 1px;
                color: rgba(26, 122, 94, 0.8);
                margin: 0;
                line-height: 1.2;
                position: relative;
                z-index: 2;
                transition: all 0.3s ease;
                text-shadow: 0 1px 2px rgba(255, 255, 255, 0.8);
            }

            .stat-card:hover .card-title {
                color: #2fa87a;
                letter-spacing: 1.2px;
                text-shadow: 0 1px 4px rgba(47, 168, 122, 0.2);
            }

            .theme-colorful .card-title {
                color: rgba(255, 255, 255, 0.9);
                text-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
            }

            .theme-glassmorphism .card-title {
                color: rgba(26, 122, 94, 0.9);
            }

            /* Animaciones mejoradas */
            @keyframes fadeInUp {
                from {
                    opacity: 0;
                    transform: translateY(30px) scale(0.95);
                    filter: blur(5px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0) scale(1);
                    filter: blur(0);
                }
            }

            @keyframes slideInLeft {
                from {
                    opacity: 0;
                    transform: translateX(-40px) scale(0.95);
                    filter: blur(5px);
                }
                to {
                    opacity: 1;
                    transform: translateX(0) scale(1);
                    filter: blur(0);
                }
            }

            @keyframes bounceIn {
                0% {
                    opacity: 0;
                    transform: scale(0.3) rotate(-10deg);
                    filter: blur(10px);
                }
                50% {
                    opacity: 0.8;
                    transform: scale(1.05) rotate(2deg);
                    filter: blur(2px);
                }
                70% {
                    transform: scale(0.95) rotate(-1deg);
                    filter: blur(1px);
                }
                100% {
                    opacity: 1;
                    transform: scale(1) rotate(0deg);
                    filter: blur(0);
                }
            }

            @keyframes zoomIn {
                from {
                    opacity: 0;
                    transform: scale(0.5);
                    filter: blur(8px);
                }
                to {
                    opacity: 1;
                    transform: scale(1);
                    filter: blur(0);
                }
            }

            .animate-fadeInUp {
                animation: fadeInUp 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
            }

            .animate-slideInLeft {
                animation: slideInLeft 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
            }

            .animate-bounceIn {
                animation: bounceIn 1s cubic-bezier(0.68, -0.55, 0.265, 1.55) forwards;
            }

            .animate-zoomIn {
                animation: zoomIn 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
            }

            /* Responsive con mejores breakpoints */
            @media (max-width: 1024px) {
                .card-value {
                    font-size: 22px;
                }
                .card-title {
                    font-size: 9px;
                    letter-spacing: 0.8px;
                }
                .card-icon {
                    width: 32px;
                    height: 32px;
                }
                .card-icon svg, .card-icon i {
                    width: 18px !important;
                    height: 18px !important;
                }
            }

            @media (max-width: 640px) {
                .stat-card {
                    padding: 14px;
                    border-radius: 12px;
                }
                .card-value {
                    font-size: 20px;
                }
                .card-title {
                    font-size: 8px;
                    letter-spacing: 0.6px;
                }
                .card-icon {
                    width: 28px;
                    height: 28px;
                }
                .card-icon svg, .card-icon i {
                    width: 16px !important;
                    height: 16px !important;
                }
            }

            /* Efecto de pulse sutil para valores que se actualizan */
            .value-updating {
                animation: pulse 0.5s ease-in-out;
            }

            @keyframes pulse {
                0% { transform: scale(1); }
                50% { transform: scale(1.05); }
                100% { transform: scale(1); }
            }
        `;
        document.head.appendChild(style);
    }

    // Obtener iconos de Feather Icons (CDN gratis)
    getIcon(iconName) {
        const icons = {
            project: `<i class="fas fa-clipboard-list"></i>`,
            ruler: `<i class="fas fa-ruler"></i>`,
            map: `<i class="fas fa-map-marked-alt"></i>`,
            building: `<i class="fas fa-building"></i>`,
            money: `<i class="fas fa-dollar-sign"></i>`,
            government: `<i class="fas fa-university"></i>`
        };
        
        return icons[iconName] || icons.project;
    }

    // Renderizar las cards
    render() {
        if (!this.container) return;
        
        // Mostrar solo las 4 cards principales para mantener el diseño original
        const displayCards = [
            this.cardsConfig[0], // Proyectos  
            this.cardsConfig[1], // Metros Totales
            this.cardsConfig[4], // Valor Total (en lugar de Subregiones)
            this.cardsConfig[3]  // Municipios
        ];
        
        this.container.innerHTML = `
            <div class="cards-manager">
                ${displayCards.map((card, index) => this.renderCard(card, index)).join('')}
            </div>
        `;
        
        // Inicializar iconos de Feather después de renderizar
        setTimeout(() => {
            if (window.feather) {
                window.feather.replace();
            }
        }, 100);
    }

    renderCard(card, index) {
        const formattedValue = this.formatValue(card.value, card.category);
        
        return `
            <div class="stat-card theme-${this.options.theme}" 
                 id="card-${card.id}"
                 style="--card-color: ${card.color}; --card-gradient: ${card.gradient}; animation-delay: ${index * 0.1}s;">
                
                ${this.options.showIcons ? `
                    <div class="card-header">
                        <div class="card-icon">
                            ${this.getIcon(card.icon)}
                        </div>
                    </div>
                ` : ''}
                
                <div class="card-content">
                    <div class="card-value" data-target="${card.value}" data-category="${card.category}">
                        <span class="value-display">0</span>
                        ${card.suffix ? `<span class="card-suffix">${card.suffix}</span>` : ''}
                    </div>
                    <h3 class="card-title">${card.title}</h3>
                </div>
            </div>
        `;
    }

    // Formatear valores según el tipo
    formatValue(value, category) {
        switch (category) {
            case 'currency':
                return new Intl.NumberFormat(this.options.locale, {
                    style: 'currency',
                    currency: this.options.currency,
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0
                }).format(value);
            
            case 'distance':
                return new Intl.NumberFormat(this.options.locale).format(value);
            
            case 'count':
            default:
                return new Intl.NumberFormat(this.options.locale).format(value);
        }
    }

    // Animar números
    animateNumber(element, targetValue, category) {
        const startValue = 0;
        const duration = 1000; // 2 segundos
        const increment = targetValue / (duration / this.options.updateInterval);
        let currentValue = startValue;
        
        const timer = setInterval(() => {
            currentValue += increment;
            
            if (currentValue >= targetValue) {
                currentValue = targetValue;
                clearInterval(timer);
            }
            
            // Formatear y mostrar el valor
            const formattedValue = this.formatValue(Math.floor(currentValue), category);
            element.textContent = category === 'currency' ? formattedValue : Math.floor(currentValue).toLocaleString();
            
        }, this.options.updateInterval);
    }

    // Iniciar animaciones
    startAnimations() {
        const cards = this.container.querySelectorAll('.stat-card');
        
        cards.forEach((card, index) => {
            // Animación de entrada
            setTimeout(() => {
                card.classList.add(`animate-${this.options.animationType}`);
            }, index * 150);
            
            // Animación de números
            setTimeout(() => {
                const valueDisplay = card.querySelector('.value-display');
                const targetValue = parseInt(valueDisplay.closest('.card-value').dataset.target);
                const category = valueDisplay.closest('.card-value').dataset.category;
                
                this.animateNumber(valueDisplay, targetValue, category);
            }, (index * 150) + 500);
        });
    }

    // Actualizar datos
    updateData(newData) {
        this.data = newData;
        this.filteredData = [...newData];
        this.updateValues();
    }

    // Aplicar filtros
    applyFilters(filteredData) {
        this.filteredData = filteredData;
        this.updateValues();
    }

    // Actualizar valores de las cards
    updateValues() {
        // Recalcular valores
        this.cardsConfig.forEach(card => {
            switch (card.id) {
                case 'totalProyectos':
                    card.value = this.calculateTotalProjects();
                    break;
                case 'totalAlcance':
                    card.value = this.calculateTotalLength();
                    break;
                case 'totalSubregiones':
                    card.value = this.calculateTotalSubregions();
                    break;
                case 'totalMunicipios':
                    card.value = this.calculateTotalMunicipalities();
                    break;
                case 'valorTotal':
                    card.value = this.calculateTotalValue();
                    break;
                case 'aporteGobernacion':
                    card.value = this.calculateGovernmentContribution();
                    break;
            }
        });

        // Actualizar display
        this.cardsConfig.forEach(card => {
            const cardElement = document.getElementById(`card-${card.id}`);
            if (cardElement) {
                const valueDisplay = cardElement.querySelector('.value-display');
                const targetValue = card.value;
                const category = card.category;
                
                // Añadir clase de actualización para animación
                valueDisplay.classList.add('value-updating');
                
                // Animación de actualización
                cardElement.style.transform = 'scale(1.05)';
                setTimeout(() => {
                    cardElement.style.transform = '';
                    valueDisplay.classList.remove('value-updating');
                    this.animateNumber(valueDisplay, targetValue, category);
                }, 200);
            }
        });
        
        // Reinicializar iconos
        setTimeout(() => {
            if (window.feather) {
                window.feather.replace();
            }
        }, 100);
    }

    // Event listeners
    attachEventListeners() {
        if (!this.container) return;
        
        // Click en cards
        this.container.addEventListener('click', (e) => {
            const card = e.target.closest('.stat-card');
            if (card) {
                const cardId = card.id.replace('card-', '');
                this.onCardClick(cardId);
            }
        });
        
        // Hover effects
        this.container.addEventListener('mouseenter', (e) => {
            const card = e.target.closest('.stat-card');
            if (card) {
                card.style.transform = 'translateY(-8px) scale(1.02)';
            }
        }, true);
        
        this.container.addEventListener('mouseleave', (e) => {
            const card = e.target.closest('.stat-card');
            if (card) {
                card.style.transform = '';
            }
        }, true);
    }

    // Callback para click en cards
    onCardClick(cardId) {
        console.log(`Card clicked: ${cardId}`);
        
        // Emitir evento personalizado
        const event = new CustomEvent('cardClick', {
            detail: { 
                cardId, 
                value: this.cardsConfig.find(c => c.id === cardId)?.value 
            }
        });
        this.container.dispatchEvent(event);
    }

    // Cambiar tema
    setTheme(theme) {
        this.options.theme = theme;
        const cards = this.container.querySelectorAll('.stat-card');
        cards.forEach(card => {
            card.className = card.className.replace(/theme-\w+/, `theme-${theme}`);
        });
    }

    // Obtener estadísticas
    getStats() {
        return this.cardsConfig.reduce((stats, card) => {
            stats[card.id] = card.value;
            return stats;
        }, {});
    }

    // Destruir instancia
    destroy() {
        const style = document.getElementById('cards-manager-styles');
        if (style) style.remove();
        
        if (this.container) {
            this.container.innerHTML = '';
        }
    }
}

// Exportar para uso global
window.CardsManager = CardsManager;