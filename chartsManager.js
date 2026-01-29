// chartsManager.js - Módulo para gestionar las gráficas del dashboard
class ChartsManager {
    constructor(data) {
        this.data = data;
        this.charts = {};
        this.colors = {
            primary: '#2fa87a',
            secondary: '#1a7a5e',
            accent: '#b8d4c8',
            light: '#f8fcfa',
            gradient1: '#2fa87a',
            gradient2: '#1a7a5e'
        };
    }

    // Método principal para inicializar todas las gráficas
    initializeCharts() {
        this.renderSubregionChart();
        this.renderMunicipalityChart();
        console.log('✅ Gráficas inicializadas correctamente');
    }

    // Procesar datos para gráfica por subregión
    getSubregionData() {
        const subregionTotals = {};
        
        this.data.forEach(item => {
            const subregion = item.subregion;
            const alcance = parseInt(item.alcance) || 0;
            
            if (!subregionTotals[subregion]) {
                subregionTotals[subregion] = 0;
            }
            subregionTotals[subregion] += alcance;
        });

        // Convertir a array y ordenar
        return Object.entries(subregionTotals)
            .map(([name, total]) => ({ name, total }))
            .sort((a, b) => b.total - a.total);
    }

    // Procesar datos para gráfica por municipios
    getMunicipalityData() {
        const municipalityTotals = {};
        
        this.data.forEach(item => {
            const municipio = item.municipio;
            const alcance = parseInt(item.alcance) || 0;
            
            if (!municipalityTotals[municipio]) {
                municipalityTotals[municipio] = 0;
            }
            municipalityTotals[municipio] += alcance;
        });

        // Convertir a array y ordenar de mayor a menor
        return Object.entries(municipalityTotals)
            .map(([name, total]) => ({ name, total }))
            .sort((a, b) => b.total - a.total);
    }

        // Renderizar gráfica de subregiones (barras verticales)
    renderYAxis(maxValue, steps = 5) {
        const labels = [];

        for (let i = steps; i >= 0; i--) {
            const value = Math.round((maxValue / steps) * i);
            labels.push(`
                <div style="
                    font-size: 11px;
                    color: #1a7a5e;
                    line-height: 1;
                    padding: 2px 0;
                ">
                    ${value.toLocaleString()}
                </div>
            `);
        }

        return labels.join('');
    }

animateBars(duration = 4000) {
    const startTime = performance.now();

    // Verticales
    const verticalBars = document.querySelectorAll('.bar[data-target-height]');
    // Horizontales
    const horizontalBars = document.querySelectorAll('.bar-fill[data-target-width]');

    const animate = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // easing suave (easeOutCubic)
        const ease = 1 - Math.pow(1 - progress, 3);

        verticalBars.forEach(bar => {
            const target = parseFloat(bar.dataset.targetHeight);
            bar.style.height = `${target * ease}%`;
        });

        horizontalBars.forEach(bar => {
            const target = parseFloat(bar.dataset.targetWidth);
            bar.style.width = `${target * ease}%`;
        });

        if (progress < 1) {
            requestAnimationFrame(animate);
        }
    };

    requestAnimationFrame(animate);
}





renderSubregionChart() {
    const container = document.querySelector('.graphics-row .graphic:first-child');
    if (!container) return;

    const data = this.getSubregionData();
    if (!data.length) return;

    const maxValue = Math.max(...data.map(d => d.total));

    container.innerHTML = `
        <div class="chart-container" style="
            position: relative;
            width: 100%;
            height: 100%;
            box-sizing: border-box;
        ">

            <!-- TÍTULO -->
            <div style="
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                height: 28px;
                padding: 4px 10px;
                font-size: 13px;
                font-weight: 600;
                color: #1a7a5e;
                border-bottom: 1px solid #e0f0e8;
                box-sizing: border-box;
                z-index: 5;
            ">
                Alcance por subregión
            </div>

            <!-- CONTENIDO -->
            <div style="
                position: absolute;
                top: 28px;
                left: 0;
                right: 0;
                bottom: 0;
                display: flex;
                box-sizing: border-box;
            ">

                <!-- EJE Y -->
                <div class="y-axis" style="
                    width: 50px;
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                    padding: 10px 6px;
                    font-size: 11px;
                    color: #1a7a5e;
                    text-align: right;
                    border-right: 1px solid #e0f0e8;
                    box-sizing: border-box;
                ">
                    ${this.renderYAxis(maxValue)}
                </div>

                <!-- BARRAS -->
                <div class="chart-content" style="
                    flex: 1;
                    display: flex;
                    align-items: flex-end;
                    justify-content: space-around;
                    padding: 10px;
                    gap: 8px;
                    overflow: visible; /* 👈 CLAVE PARA EL TOOLTIP */
                    box-sizing: border-box;
                ">
                    ${data.map(item => {
                        const height = (item.total / maxValue) * 100;

                        return `
                            <div class="bar-container" style="
                                flex: 1;
                                display: flex;
                                flex-direction: column;
                                align-items: center;
                                height: 100%;
                                min-width: 0;
                                position: relative;
                            ">

                                <!-- TOOLTIP -->
                                <div class="chart-tooltip" style="
                                    position: absolute;
                                    bottom: calc(${height}% + 8px);
                                    background: rgba(26, 122, 94, 0.95);
                                    color: white;
                                    padding: 6px 8px;
                                    border-radius: 6px;
                                    font-size: 11px;
                                    font-weight: 600;
                                    white-space: nowrap;
                                    pointer-events: none;
                                    opacity: 0;
                                    transform: translateY(5px);
                                    transition: all 0.2s ease;
                                    z-index: 20;
                                    box-shadow: 0 4px 10px rgba(0,0,0,0.25);
                                    text-align: center;
                                ">
                                    ${item.name}<br>
                                    ${item.total.toLocaleString()} m
                                </div>

                                <!-- BARRA -->
                                <div class="bar"
                                    data-target-height="${height}"
                                    style="
                                        width: 100%;
                                        height: 0%;
                                        background: linear-gradient(
                                            180deg,
                                            ${this.colors.primary} 0%,
                                            ${this.colors.secondary} 100%
                                        );
                                        border-radius: 6px 6px 0 0;
                                        margin-top: auto;
                                        transition: all 0.25s ease;
                                        cursor: pointer;
                                        box-shadow: 0 2px 4px rgba(47,168,122,0.2);
                                    "
                                    onmouseover="
                                        this.style.transform='scaleY(1.05)';
                                        this.style.boxShadow='0 4px 8px rgba(47,168,122,0.35)';
                                        this.previousElementSibling.style.opacity='1';
                                        this.previousElementSibling.style.transform='translateY(0)';
                                    "
                                    onmouseout="
                                        this.style.transform='scaleY(1)';
                                        this.style.boxShadow='0 2px 4px rgba(47,168,122,0.2)';
                                        this.previousElementSibling.style.opacity='0';
                                        this.previousElementSibling.style.transform='translateY(5px)';
                                    ">
                                </div>

                                <!-- EJE X -->
                                <div class="bar-label" style="
                                    margin-top: 6px;
                                    font-size: 10px;
                                    font-weight: 500;
                                    color: #1a7a5e;
                                    text-align: center;
                                    white-space: nowrap;
                                    overflow: hidden;
                                    text-overflow: ellipsis;
                                    max-width: 90px;
                                ">
                                    ${item.name}
                                </div>

                            </div>
                        `;
                    }).join('')}
                </div>

            </div>
        </div>
    `;
    this.animateBars(1000);
}



renderMunicipalityChart() {
    const container = document.querySelector('.graphics-row .graphic:last-child');
    if (!container) return;

    const data = this.getMunicipalityData();
    if (!data.length) return;

    const maxValue = Math.max(...data.map(d => d.total));

    container.innerHTML = `
        <div class="chart-container" style="
            position: relative;
            width: 100%;
            height: 100%;
            box-sizing: border-box;
            overflow: hidden;
        ">

            <!-- TÍTULO -->
            <div style="
                height: 28px;
                padding: 4px 10px;
                font-size: 13px;
                font-weight: 600;
                color: #1a7a5e;
                border-bottom: 1px solid #e0f0e8;
                box-sizing: border-box;
            ">
                Alcance por municipio
            </div>

            <!-- CONTENIDO CON SCROLL -->
            <div class="chart-scroll-container" style="
                position: absolute;
                top: 28px;
                left: 0;
                right: 0;
                bottom: 22px;
                overflow-y: auto;
                overflow-x: hidden;
                padding: 10px;
                box-sizing: border-box;
            ">

                <div class="horizontal-bars" style="
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                ">
                    ${data.map(item => {
                        const width = (item.total / maxValue) * 100;

                        return `
                            <div class="horizontal-bar-container" style="
                                display: flex;
                                align-items: center;
                                height: 38px;
                                padding: 0 8px;
                                border-radius: 2px;
                                border: 1px solid #e0f0e8;
                                background: transparent;
                                position: relative;
                                box-sizing: border-box;
                                cursor: pointer;
                            "
                            onmouseover="
                                this.style.borderColor='#2fa87a';
                                const tt = this.querySelector('.chart-tooltip');
                                tt.style.opacity='1';
                                tt.style.transform='translateY(0)';
                            "
                            onmouseout="
                                this.style.borderColor='#e0f0e8';
                                const tt = this.querySelector('.chart-tooltip');
                                tt.style.opacity='0';
                                tt.style.transform='translateY(6px)';
                            ">

                                <!-- TOOLTIP -->
                                <div class="chart-tooltip" style="
                                    position: absolute;
                                    top: -6px;
                                    left: 150px;
                                    background: rgba(26, 122, 94, 0.95);
                                    color: white;
                                    padding: 6px 8px;
                                    border-radius: 6px;
                                    font-size: 11px;
                                    font-weight: 600;
                                    white-space: nowrap;
                                    pointer-events: none;
                                    opacity: 0;
                                    transform: translateY(6px);
                                    transition: all 0.2s ease;
                                    z-index: 20;
                                    box-shadow: 0 4px 10px rgba(0,0,0,0.25);
                                    text-align: center;
                                ">
                                    ${item.name}<br>
                                    ${item.total.toLocaleString()} m
                                </div>

                                <!-- NOMBRE -->
                                <div style="
                                    width: 130px;
                                    font-size: 11px;
                                    font-weight: 500;
                                    color: #1a7a5e;
                                    overflow: hidden;
                                    text-overflow: ellipsis;
                                    white-space: nowrap;
                                    flex-shrink: 0;
                                ">
                                    ${item.name}
                                </div>

                                <!-- BARRA -->
                                <div style="
                                    width: 100%;
                                    height: 20px;
                                    margin-left: 10px;
                                    position: relative;
                                    overflow: hidden;
                                ">
                                    <div class="bar-fill"
                                         data-target-width="${width}"
                                         style="
                                            height: 100%;
                                            width: 0%;
                                            max-width: 100%;
                                            background: linear-gradient(
                                                90deg,
                                                ${this.colors.primary} 0%,
                                                ${this.colors.secondary} 100%
                                            );
                                            border-radius: 2px;
                                            box-shadow: 0 2px 4px rgba(47,168,122,0.35);
                                         ">
                                    </div>
                                </div>

                            </div>
                        `;
                    }).join('')}
                </div>
            </div>

            <!-- EJE X -->
            <div style="
                position: absolute;
                left: 160px;
                right: 10px;
                bottom: 0;
                height: 22px;
                display: flex;
                justify-content: space-between;
                font-size: 10px;
                color: #1a7a5e;
                padding: 0 4px;
                box-sizing: border-box;
            ">
                <span>0</span>
                <span>${Math.round(maxValue / 2).toLocaleString()} m</span>
                <span>${maxValue.toLocaleString()} m</span>
            </div>

        </div>
    `;

    // 🎯 Animación JS (control total)
    this.animateBars(4000);

    // 🎨 Scroll estilizado
    this.addScrollStyles();
}






    // Agregar estilos personalizados para el scroll
    addScrollStyles() {
        if (document.getElementById('charts-scroll-styles')) return;

        const style = document.createElement('style');
        style.id = 'charts-scroll-styles';
        style.textContent = `
            .chart-scroll-container::-webkit-scrollbar {
                width: 6px;
            }
            
            .chart-scroll-container::-webkit-scrollbar-track {
                background: #e0f0e8;
                border-radius: 3px;
            }
            
            .chart-scroll-container::-webkit-scrollbar-thumb {
                background: #2fa87a;
                border-radius: 3px;
                transition: background 0.3s;
            }
            
            .chart-scroll-container::-webkit-scrollbar-thumb:hover {
                background: #1a7a5e;
            }

            /* Animación de entrada para las barras */
            .bar-fill {
                animation: fillBar 1s ease-out;
            }
            
            @keyframes fillBar {
                from { width: 0%; }
                to { width: var(--target-width, 100%); }
            }

            /* Hover effects */
            .horizontal-bar-container:hover .municipality-label {
                color: #1a7a5e;
                font-weight: 600;
            }
        `;
        document.head.appendChild(style);
    }

    // Método para actualizar las gráficas con nuevos datos
    updateCharts(newData) {
        this.data = newData;
        this.renderSubregionChart();
        this.renderMunicipalityChart();
        console.log('📊 Gráficas actualizadas');
    }

    // Método para obtener estadísticas rápidas
    getStats() {
        const totalAlcance = this.data.reduce((sum, item) => sum + (parseInt(item.alcance) || 0), 0);
        const totalProyectos = this.data.length;
        const subregiones = new Set(this.data.map(item => item.subregion)).size;
        const municipios = new Set(this.data.map(item => item.municipio)).size;

        return {
            totalAlcance,
            totalProyectos,
            subregiones,
            municipios,
            promedioAlcance: Math.round(totalAlcance / totalProyectos)
        };
    }

    // Método para filtrar datos y actualizar gráficas
    filterData(filters = {}) {
        let filteredData = [...this.data];

        if (filters.subregion) {
            filteredData = filteredData.filter(item => item.subregion === filters.subregion);
        }

        if (filters.municipio) {
            filteredData = filteredData.filter(item => item.municipio === filters.municipio);
        }

        if (filters.searchTerm) {
            const term = filters.searchTerm.toLowerCase();
            filteredData = filteredData.filter(item => 
                Object.values(item).some(val => 
                    String(val).toLowerCase().includes(term)
                )
            );
        }

        // Crear instancia temporal para renderizar con datos filtrados
        const tempManager = new ChartsManager(filteredData);
        tempManager.colors = this.colors;
        tempManager.renderSubregionChart();
        tempManager.renderMunicipalityChart();

        console.log(`📊 Gráficas filtradas - ${filteredData.length} registros`);
        return filteredData;
    }

    // Método para exportar datos de las gráficas
    exportChartData() {
        const subregionData = this.getSubregionData();
        const municipalityData = this.getMunicipalityData();
        const stats = this.getStats();

        const exportData = {
            fecha: new Date().toISOString().split('T')[0],
            estadisticas: stats,
            alcancePorSubregion: subregionData,
            alcancePorMunicipio: municipalityData
        };

        const blob = new Blob([JSON.stringify(exportData, null, 2)], {
            type: 'application/json'
        });

        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `graficas_dashboard_${new Date().getTime()}.json`;
        link.click();

        console.log('📊 Datos de gráficas exportados');
    }

    // Método para integración con el mapa
    integrateWithMap(mapManager) {
        // Agregar eventos click a las barras de subregiones
        setTimeout(() => {
            const bars = document.querySelectorAll('.graphics-row .graphic:first-child .bar');
            bars.forEach((bar, index) => {
                const subregionData = this.getSubregionData();
                if (subregionData[index]) {
                    bar.addEventListener('click', () => {
                        console.log(`📊 Filtrar mapa por subregión: ${subregionData[index].name}`);
                        if (mapManager && mapManager.filterMunicipiosBySubregion) {
                            mapManager.filterMunicipiosBySubregion(subregionData[index].name.toUpperCase());
                        }
                    });
                }
            });

            // Agregar eventos click a las barras de municipios
            const municipalityBars = document.querySelectorAll('.horizontal-bar-container');
            municipalityBars.forEach((bar, index) => {
                const municipalityData = this.getMunicipalityData();
                if (municipalityData[index]) {
                    bar.addEventListener('click', () => {
                        console.log(`🏘️ Resaltar municipio: ${municipalityData[index].name}`);
                        if (mapManager && mapManager.highlightMunicipio) {
                            mapManager.highlightMunicipio(municipalityData[index].name);
                        }
                    });

                }
            });
        }, 1000);
    }
}

// Funciones globales de utilidad para las gráficas
window.ChartsUtils = {
    // Actualizar gráficas basado en filtros de la tabla
    syncWithTableFilters: function(tableManager, chartsManager) {
        if (!tableManager || !chartsManager) return;
        
        const filteredData = tableManager.filteredData || tableManager.data;
        chartsManager.updateCharts(filteredData);
    },

    // Mostrar estadísticas rápidas en consola
    showStats: function(chartsManager) {
        if (!chartsManager) return;
        
        const stats = chartsManager.getStats();
        console.table(stats);
        return stats;
    },

    // Resaltar datos específicos en las gráficas
    highlightData: function(chartsManager, municipio) {
        // Esta función se puede expandir para resaltar visualmente elementos específicos
        console.log(`🎯 Resaltar en gráficas: ${municipio}`);
    }
};