// filtersManager.js - Módulo para gestionar filtros del dashboard
class FiltersManager {
    constructor(data, options = {}) {
        this.data = data;
        this.filteredData = [...data];
        
        // Referencias a los otros managers
        this.mapManager = null;
        this.tableManager = null;
        this.chartsManager = null;
        this.cardsManager = null;
        
        // Configuración
        this.options = {
            containerId: 'filters-container',
            showClearButton: true,
            showExportButton: true,
            animationDuration: 300,
            autoUpdate: true,
            ...options
        };
        
        // Estado de filtros
        this.filters = {
            subregion: '',
            municipio: '',
            search: '',
            minValue: null,
            maxValue: null,
            alcanceMin: null,
            alcanceMax: null
        };
        
        // Cache para opciones de filtros
        this.filterOptions = {
            subregiones: [],
            municipios: [],
            municipiosBySubregion: {}
        };
        
        this.init();
    }
    
    init() {
        this.extractFilterOptions();
        this.createFiltersContainer();
        this.bindEvents();
        this.createFilterStyles();
    }
    
    // Extraer opciones únicas para los filtros
    extractFilterOptions() {
        const subregiones = [...new Set(this.data.map(item => item.subregion))].filter(Boolean).sort();
        const municipios = [...new Set(this.data.map(item => item.municipio))].filter(Boolean).sort();
        
        // Mapear municipios por subregión
        const municipiosBySubregion = {};
        subregiones.forEach(subregion => {
            municipiosBySubregion[subregion] = this.data
                .filter(item => item.subregion === subregion)
                .map(item => item.municipio)
                .filter((value, index, self) => self.indexOf(value) === index)
                .sort();
        });
        
        this.filterOptions = {
            subregiones,
            municipios,
            municipiosBySubregion
        };
    }
    
    // Crear el contenedor de filtros en el header
    createFiltersContainer() {
        const header = document.querySelector('.header');
        
        // Crear estructura del header con filtros en una línea
        header.innerHTML = `
            <div class="header-content">
                <h1>Secretaría de Infraestructura Física</h1>
                <div class="filters-container" id="filters-container">
                    <div class="filters-row">
                        <!-- Filtro de búsqueda -->
                        <div class="filter-group">
                            <input type="text" 
                                   id="search-filter" 
                                   placeholder="Buscar proyecto, JAC, supervisor..." 
                                   class="filter-input search-input">
                            <div class="filter-icon">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <circle cx="11" cy="11" r="8"></circle>
                                    <Path d="m21 21-4.35-4.35"></Path>
                                </svg>
                            </div>
                        </div>
                        
                        <!-- Filtro de subregión -->
                        <div class="filter-group">
                            <select id="subregion-filter" class="filter-select">
                                <option value="">Todas las subregiones</option>
                                ${this.filterOptions.subregiones.map(sub => 
                                    `<option value="${sub}">${sub}</option>`
                                ).join('')}
                            </select>
                        </div>
                        
                        <!-- Filtro de municipio -->
                        <div class="filter-group">
                            <select id="municipio-filter" class="filter-select">
                                <option value="">Todos los municipios</option>
                                ${this.filterOptions.municipios.map(mun => 
                                    `<option value="${mun}">${mun}</option>`
                                ).join('')}
                            </select>
                        </div>
                        
                        <!-- Filtro de rango de valores -->
                        <div class="filter-group range-group">
                            <input type="number" 
                                   id="min-value-filter" 
                                   placeholder="Valor mín." 
                                   class="filter-input range-input">
                            <span class="range-separator">-</span>
                            <input type="number" 
                                   id="max-value-filter" 
                                   placeholder="Valor máx." 
                                   class="filter-input range-input">
                        </div>
                        
                        <!-- Botones de acción -->
                        <div class="filter-actions">
                            <button id="clear-filters-btn" class="filter-btn clear-btn" title="Limpiar filtros">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                                </svg>
                            </button>
                            
                            <button id="export-btn" class="filter-btn export-btn" title="Exportar datos filtrados">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                    <polyline points="7,10 12,15 17,10"></polyline>
                                    <line x1="12" y1="15" x2="12" y2="3"></line>
                                </svg>
                            </button>
                            
                            <!-- Contador de resultados -->
                            <div class="result-count" id="result-count">
                                ${this.data.length} registros
                            </div>
                        </div>
                    </div>
                    
                    <!-- Indicadores de filtros activos -->
                    <div class="active-filters" id="active-filters" style="display: none;">
                        <div class="filter-tags" id="filter-tags"></div>
                    </div>
                </div>
            </div>
        `;
    }
    
    // Crear estilos para los filtros
    createFilterStyles() {
        const styleId = 'filters-manager-styles';
        if (document.getElementById(styleId)) return;

        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = `
            /* Header con filtros */
            .header {
                padding: 12px 20px !important;
                height: 60px !important;
                min-height: 60px;
            }
            
            .header-content {
                display: flex;
                align-items: center;
                justify-content: space-between;
                height: 100%;
                gap: 20px;
            }
            
            .header h1 {
                margin: 0;
                font-size: 20px;
                font-weight: 600;
                white-space: nowrap;
                flex-shrink: 0;
            }
            
            /* Contenedor de filtros */
            .filters-container {
                display: flex;
                flex-direction: column;
                gap: 6px;
                flex: 1;
            }
            
            .filters-row {
                display: flex;
                gap: 10px;
                align-items: center;
                justify-content: flex-end;
                flex-wrap: wrap;
            }
            
            /* Grupos de filtros */
            .filter-group {
                position: relative;
                min-width: 140px;
                flex-shrink: 0;
            }
            
            .filter-group.range-group {
                display: flex;
                align-items: center;
                gap: 6px;
                min-width: 200px;
            }
            
            /* Inputs y selects más compactos */
            .filter-input, .filter-select {
                width: 100%;
                padding: 6px 10px;
                border: 1px solid rgba(255, 255, 255, 0.3);
                border-radius: 6px;
                background: rgba(255, 255, 255, 0.15);
                backdrop-filter: blur(10px);
                color: white;
                font-size: 12px;
                transition: all 0.3s ease;
                height: 32px;
                box-sizing: border-box;
            }
            
            .filter-input::placeholder {
                color: rgba(255, 255, 255, 0.7);
            }
            
            .filter-input:focus,
            .filter-select:focus {
                outline: none;
                background: rgba(255, 255, 255, 0.25);
                border-color: rgba(255, 255, 255, 0.6);
                box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.2);
            }
            
            /* Input de búsqueda con ícono */
            .search-input {
                padding-right: 30px;
            }
            
            .filter-icon {
                position: absolute;
                right: 8px;
                top: 50%;
                transform: translateY(-50%);
                color: rgba(255, 255, 255, 0.7);
                pointer-events: none;
            }
            
            /* Inputs de rango */
            .range-input {
                min-width: 80px;
                flex: 1;
            }
            
            .range-separator {
                color: rgba(255, 255, 255, 0.8);
                font-weight: 600;
                padding: 0 3px;
                font-size: 12px;
            }
            
            /* Opciones de select */
            .filter-select option {
                color: #333;
                background: white;
            }
            
            /* Botones de acción */
            .filter-actions {
                display: flex;
                gap: 8px;
                align-items: center;
                flex-shrink: 0;
            }
            
            .filter-btn {
                padding: 6px 8px;
                border: 1px solid rgba(255, 255, 255, 0.3);
                border-radius: 6px;
                background: rgba(255, 255, 255, 0.15);
                backdrop-filter: blur(10px);
                color: white;
                cursor: pointer;
                transition: all 0.3s ease;
                display: flex;
                align-items: center;
                justify-content: center;
                height: 32px;
                min-width: 32px;
            }
            
            .filter-btn:hover {
                background: rgba(255, 255, 255, 0.25);
                transform: translateY(-1px);
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            }
            
            .filter-btn:active {
                transform: translateY(0);
            }
            
            /* Contador de resultados */
            .result-count {
                color: rgba(255, 255, 255, 0.9);
                font-size: 11px;
                padding: 6px 10px;
                background: rgba(255, 255, 255, 0.1);
                border-radius: 12px;
                backdrop-filter: blur(8px);
                white-space: nowrap;
                font-weight: 600;
                border: 1px solid rgba(255, 255, 255, 0.2);
            }
            
            /* Botones específicos */
            .clear-btn:hover {
                background: rgba(231, 76, 60, 0.2);
                border-color: rgba(231, 76, 60, 0.4);
            }
            
            .export-btn:hover {
                background: rgba(52, 152, 219, 0.2);
                border-color: rgba(52, 152, 219, 0.4);
            }
            
            /* Filtros activos */
            .active-filters {
                display: flex;
                align-items: center;
                gap: 8px;
                justify-content: flex-end;
                animation: slideDown 0.3s ease;
            }
            
            .filter-tags {
                display: flex;
                gap: 4px;
                flex-wrap: wrap;
                justify-content: flex-end;
            }
            
            .filter-tag {
                background: rgba(255, 255, 255, 0.2);
                color: white;
                padding: 2px 6px 2px 8px;
                border-radius: 12px;
                font-size: 10px;
                display: flex;
                align-items: center;
                gap: 4px;
                backdrop-filter: blur(8px);
                animation: fadeIn 0.3s ease;
            }
            
            .filter-tag .remove-tag {
                background: rgba(255, 255, 255, 0.3);
                border: none;
                color: white;
                border-radius: 50%;
                width: 14px;
                height: 14px;
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                font-size: 9px;
                transition: background-color 0.2s;
            }
            
            .filter-tag .remove-tag:hover {
                background: rgba(231, 76, 60, 0.6);
            }
            
            /* Animaciones */
            @keyframes slideDown {
                from {
                    opacity: 0;
                    transform: translateY(-10px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            
            @keyframes fadeIn {
                from { opacity: 0; transform: scale(0.8); }
                to { opacity: 1; transform: scale(1); }
            }
            
            /* Responsive */
            @media (max-width: 1400px) {
                .filter-group {
                    min-width: 120px;
                }
                
                .filter-group.range-group {
                    min-width: 180px;
                }
                
                .range-input {
                    min-width: 70px;
                }
            }
            
            @media (max-width: 1200px) {
                .header-content {
                    flex-direction: column;
                    align-items: flex-start;
                    gap: 10px;
                }
                
                .header {
                    height: auto !important;
                    padding: 15px 20px !important;
                }
                
                .filters-row {
                    justify-content: flex-start;
                    width: 100%;
                }
            }
            
            @media (max-width: 768px) {
                .header {
                    padding: 12px 15px !important;
                }
                
                .header h1 {
                    font-size: 16px;
                }
                
                .filters-row {
                    gap: 6px;
                    flex-wrap: wrap;
                }
                
                .filter-group {
                    min-width: 100px;
                    flex: 1;
                }
                
                .filter-group.range-group {
                    min-width: 160px;
                }
                
                .filter-input, .filter-select {
                    font-size: 11px;
                    padding: 5px 8px;
                    height: 28px;
                }
                
                .filter-btn {
                    padding: 5px 6px;
                    height: 28px;
                    min-width: 28px;
                }
                
                .result-count {
                    font-size: 10px;
                    padding: 5px 8px;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Vincular eventos
    bindEvents() {
        // Búsqueda
        const searchInput = document.getElementById('search-filter');
        searchInput?.addEventListener('input', (e) => {
            this.filters.search = e.target.value.toLowerCase();
            this.debounceUpdate();
        });
        
        // Subregión
        const subregionSelect = document.getElementById('subregion-filter');
        subregionSelect?.addEventListener('change', (e) => {
            this.filters.subregion = e.target.value;
            this.updateMunicipioOptions(e.target.value);
            this.applyFilters();
        });
        
        // Municipio
        const municipioSelect = document.getElementById('municipio-filter');
        municipioSelect?.addEventListener('change', (e) => {
            this.filters.municipio = e.target.value;
            this.applyFilters();
        });
        
        // Valores mínimo y máximo
        const minValueInput = document.getElementById('min-value-filter');
        const maxValueInput = document.getElementById('max-value-filter');
        
        minValueInput?.addEventListener('change', (e) => {
            this.filters.minValue = e.target.value ? parseFloat(e.target.value) : null;
            this.debounceUpdate();
        });
        
        maxValueInput?.addEventListener('change', (e) => {
            this.filters.maxValue = e.target.value ? parseFloat(e.target.value) : null;
            this.debounceUpdate();
        });
        
        // Botones
        document.getElementById('clear-filters-btn')?.addEventListener('click', () => {
            this.clearFilters();
        });
        
        document.getElementById('export-btn')?.addEventListener('click', () => {
            this.exportFilteredData();
        });
    }
    
    // Actualizar opciones de municipio basadas en la subregión seleccionada
    updateMunicipioOptions(subregion) {
        const municipioSelect = document.getElementById('municipio-filter');
        
        if (!subregion) {
            // Mostrar todos los municipios
            municipioSelect.innerHTML = `
                <option value="">Todos los municipios</option>
                ${this.filterOptions.municipios.map(mun => 
                    `<option value="${mun}">${mun}</option>`
                ).join('')}
            `;
        } else {
            // Mostrar solo municipios de la subregión seleccionada
            const municipiosSubregion = this.filterOptions.municipiosBySubregion[subregion] || [];
            municipioSelect.innerHTML = `
                <option value="">Todos los municipios</option>
                ${municipiosSubregion.map(mun => 
                    `<option value="${mun}">${mun}</option>`
                ).join('')}
            `;
        }
        
        // Reset municipio filter
        this.filters.municipio = '';
    }
    
    // Aplicar filtros
    applyFilters() {
        this.filteredData = this.data.filter(item => {
            // Filtro de búsqueda
            if (this.filters.search) {
                const searchTerm = this.filters.search;
                const searchableText = [
                    item.nombreJac,
                    item.municipio,
                    item.subregion,
                    item.objeto,
                    item.supervisor,
                    item.responsableCae,
                    item.nombrePresidente
                ].join(' ').toLowerCase();
                
                if (!searchableText.includes(searchTerm)) {
                    return false;
                }
            }
            
            // Filtro de subregión
            if (this.filters.subregion && item.subregion !== this.filters.subregion) {
                return false;
            }
            
            // Filtro de municipio
            if (this.filters.municipio && item.municipio !== this.filters.municipio) {
                return false;
            }
            
            // Filtro de valor mínimo
            if (this.filters.minValue !== null && item.valorTotal < this.filters.minValue) {
                return false;
            }
            
            // Filtro de valor máximo
            if (this.filters.maxValue !== null && item.valorTotal > this.filters.maxValue) {
                return false;
            }
            
            return true;
        });
        
        this.updateComponents();
        this.updateActiveFilters();
        
        console.log(`🔍 Filtros aplicados: ${this.filteredData.length} de ${this.data.length} registros`);
    }
    
    // Actualizar todos los componentes conectados
    updateComponents() {
        try {
            // Actualizar tabla
            if (this.tableManager && typeof this.tableManager.applyFilters === 'function') {
                this.tableManager.applyFilters(this.filteredData);
            }
            
            // Actualizar cards
            if (this.cardsManager && typeof this.cardsManager.applyFilters === 'function') {
                this.cardsManager.applyFilters(this.filteredData);
            }
            
            // Actualizar gráficas
            if (this.chartsManager && typeof this.chartsManager.updateCharts === 'function') {
                this.chartsManager.updateCharts(this.filteredData);
            }
            
            // Actualizar mapa - resaltar municipios filtrados
            if (this.mapManager) {
                this.updateMapHighlights();
            }
            
        } catch (error) {
            console.error('Error actualizando componentes:', error);
        }
    }
    
    // Actualizar destacados en el mapa
    updateMapHighlights() {
        if (!this.mapManager) return;
        
        try {
            // Reset estilos de municipios
            if (typeof this.mapManager.resetMunicipiosStyle === 'function') {
                this.mapManager.resetMunicipiosStyle();
            }
            
            // Obtener municipios únicos de los datos filtrados
            const municipiosFiltrados = [...new Set(this.filteredData.map(item => item.municipio))];
            
            // Si hay filtro específico de municipio, navegar automáticamente
            if (this.filters.municipio && municipiosFiltrados.length === 1) {
                // Navegar al municipio específico
                if (typeof this.mapManager.highlightMunicipio === 'function') {
                    this.mapManager.highlightMunicipio(this.filters.municipio, true); // true = hacer zoom
                }
                console.log(`🗺️ Navegando automáticamente a: ${this.filters.municipio}`);
            } else if (municipiosFiltrados.length > 0) {
                // Resaltar todos los municipios filtrados sin hacer zoom
                municipiosFiltrados.forEach(municipio => {
                    if (typeof this.mapManager.highlightMunicipio === 'function') {
                        this.mapManager.highlightMunicipio(municipio, false); // false = no hacer zoom
                    }
                });
                
                // Si hay pocos municipios (2-5), hacer zoom a la región
                if (municipiosFiltrados.length <= 5 && municipiosFiltrados.length > 1) {
                    this.zoomToFilteredMunicipalities(municipiosFiltrados);
                }
            }
            
        } catch (error) {
            console.error('Error actualizando mapa:', error);
        }
    }
    
    // Hacer zoom a múltiples municipios filtrados
    zoomToFilteredMunicipalities(municipios) {
        if (!this.mapManager || !this.mapManager.map) return;
        
        try {
            // Buscar las coordenadas de los municipios en la capa de polígonos
            const bounds = new L.LatLngBounds();
            let foundAny = false;
            
            if (this.mapManager.polygonLayer) {
                this.mapManager.polygonLayer.eachLayer((layer) => {
                    const municipioName = layer.feature?.properties?.MPIO_NOMBRE;
                    if (municipioName && municipios.includes(municipioName)) {
                        bounds.extend(layer.getBounds());
                        foundAny = true;
                    }
                });
            }
            
            // Si encontró municipios, hacer zoom a la región
            if (foundAny && bounds.isValid()) {
                setTimeout(() => {
                    this.mapManager.map.fitBounds(bounds, {
                        padding: [20, 20],
                        maxZoom: 10
                    });
                }, 200);
                console.log(`🗺️ Zoom ajustado para ${municipios.length} municipios filtrados`);
            }
            
        } catch (error) {
            console.error('Error haciendo zoom a municipios:', error);
        }
    }
    
    // Mostrar filtros activos
    updateActiveFilters() {
        const activeFiltersContainer = document.getElementById('active-filters');
        const filterTagsContainer = document.getElementById('filter-tags');
        const resultCount = document.getElementById('result-count');
        
        const activeTags = [];
        
        // Agregar tags para filtros activos
        if (this.filters.search) {
            activeTags.push({
                label: `"${this.filters.search}"`,
                type: 'search'
            });
        }
        
        if (this.filters.subregion) {
            activeTags.push({
                label: this.filters.subregion,
                type: 'subregion'
            });
        }
        
        if (this.filters.municipio) {
            activeTags.push({
                label: this.filters.municipio,
                type: 'municipio'
            });
        }
        
        if (this.filters.minValue !== null || this.filters.maxValue !== null) {
            let rangeLabel = '';
            if (this.filters.minValue !== null && this.filters.maxValue !== null) {
                rangeLabel += `${this.formatCurrencyShort(this.filters.minValue)} - ${this.formatCurrencyShort(this.filters.maxValue)}`;
            } else if (this.filters.minValue !== null) {
                rangeLabel += `≥ ${this.formatCurrencyShort(this.filters.minValue)}`;
            } else {
                rangeLabel += `≤ ${this.formatCurrencyShort(this.filters.maxValue)}`;
            }
            
            activeTags.push({
                label: rangeLabel,
                type: 'range'
            });
        }
        
        // Mostrar/ocultar contenedor de filtros activos
        if (activeTags.length > 0) {
            activeFiltersContainer.style.display = 'flex';
            filterTagsContainer.innerHTML = activeTags.map(tag => `
                <div class="filter-tag">
                    <span>${tag.label}</span>
                    <button class="remove-tag" onclick="filtersManager.removeFilter('${tag.type}')">×</button>
                </div>
            `).join('');
        } else {
            activeFiltersContainer.style.display = 'none';
        }
        
        // Actualizar contador de resultados
        if (resultCount) {
            resultCount.textContent = `${this.filteredData.length} de ${this.data.length}`;
        }
    }
    
    // Formatear moneda de forma corta para tags
    formatCurrencyShort(value) {
        if (value >= 1000000000) {
            return `$${(value / 1000000000).toFixed(1)}B`;
        } else if (value >= 1000000) {
            return `$${(value / 1000000).toFixed(1)}M`;
        } else if (value >= 1000) {
            return `$${(value / 1000).toFixed(0)}K`;
        } else {
            return `$${value.toLocaleString()}`;
        }
    }
    
    // Remover filtro específico
    removeFilter(type) {
        switch (type) {
            case 'search':
                this.filters.search = '';
                document.getElementById('search-filter').value = '';
                break;
            case 'subregion':
                this.filters.subregion = '';
                document.getElementById('subregion-filter').value = '';
                this.updateMunicipioOptions('');
                break;
            case 'municipio':
                this.filters.municipio = '';
                document.getElementById('municipio-filter').value = '';
                break;
            case 'range':
                this.filters.minValue = null;
                this.filters.maxValue = null;
                document.getElementById('min-value-filter').value = '';
                document.getElementById('max-value-filter').value = '';
                break;
        }
        
        this.applyFilters();
    }
    
    // Limpiar todos los filtros
    clearFilters() {
        this.filters = {
            subregion: '',
            municipio: '',
            search: '',
            minValue: null,
            maxValue: null,
            alcanceMin: null,
            alcanceMax: null
        };
        
        // Limpiar inputs
        document.getElementById('search-filter').value = '';
        document.getElementById('subregion-filter').value = '';
        document.getElementById('municipio-filter').value = '';
        document.getElementById('min-value-filter').value = '';
        document.getElementById('max-value-filter').value = '';
        
        this.updateMunicipioOptions('');
        this.applyFilters();
        
        console.log('🧹 Filtros limpiados');
    }
    
    // Exportar datos filtrados
    exportFilteredData() {
        const csvContent = this.convertToCSV(this.filteredData);
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `datos_jac_filtrados_${new Date().toISOString().slice(0, 10)}.csv`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        console.log('📤 Datos exportados:', this.filteredData.length, 'registros');
    }
    
    // Convertir a CSV
    convertToCSV(data) {
        if (!data.length) return '';
        
        const headers = Object.keys(data[0]);
        const csvContent = [
            headers.join(','),
            ...data.map(row => 
                headers.map(header => {
                    const value = row[header];
                    return typeof value === 'string' && value.includes(',') 
                        ? `"${value.replace(/"/g, '""')}"` 
                        : value;
                }).join(',')
            )
        ].join('\n');
        
        return '\ufeff' + csvContent; // BOM para Excel
    }
    
    // Debounce para actualizaciones
    debounceUpdate() {
        if (this.updateTimeout) {
            clearTimeout(this.updateTimeout);
        }
        
        this.updateTimeout = setTimeout(() => {
            this.applyFilters();
        }, 300);
    }
    
    // Formatear moneda
    formatCurrency(value) {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(value);
    }
    
    // Conectar con otros managers
    connectManagers(managers) {
        this.mapManager = managers.mapManager || null;
        this.tableManager = managers.tableManager || null;
        this.chartsManager = managers.chartsManager || null;
        this.cardsManager = managers.cardsManager || null;
        
        console.log('🔗 FiltersManager conectado con otros componentes');
    }
    
    // Abrir modal del mapa
    openMapModal() {
        this.createMapModal();
    }
    
    // Abrir modal de gráficas
    openChartsModal() {
        this.createChartsModal();
    }
    
    // Crear modal del mapa
    createMapModal() {
        const modal = document.createElement('div');
        modal.className = 'fullscreen-modal map-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Vista Completa del Mapa</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <div id="fullscreen-map" style="width: 100%; height: 100%;"></div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Crear mapa fullscreen
        setTimeout(() => {
            const fullscreenMap = L.map('fullscreen-map', {
                center: [7.140596, -75.450447],
                zoom: 8,
                zoomControl: true
            });
            
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors'
            }).addTo(fullscreenMap);
            
            // Copiar capas del mapa original
            if (this.mapManager && this.mapManager.polygonLayer) {
                this.mapManager.polygonLayer.addTo(fullscreenMap);
            }
            
            // Event listener para cerrar
            modal.querySelector('.modal-close').onclick = () => {
                document.body.removeChild(modal);
            };
            
            modal.onclick = (e) => {
                if (e.target === modal) {
                    document.body.removeChild(modal);
                }
            };
            
        }, 100);
        
        this.addModalStyles();
    }
    
    // Crear modal de gráficas
    createChartsModal() {
        const modal = document.createElement('div');
        modal.className = 'fullscreen-modal charts-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Vista Detallada de Gráficas</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="charts-grid">
                        <div class="chart-item" id="modal-subregion-chart">
                            <h4>Proyectos por Subregión</h4>
                            <div class="chart-container"></div>
                        </div>
                        <div class="chart-item" id="modal-municipality-chart">
                            <h4>Top 10 Municipios</h4>
                            <div class="chart-container"></div>
                        </div>
                        <div class="chart-item" id="modal-value-chart">
                            <h4>Distribución de Valores</h4>
                            <div class="chart-container"></div>
                        </div>
                        <div class="chart-item" id="modal-summary-stats">
                            <h4>Estadísticas Resumidas</h4>
                            <div class="stats-container"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Generar gráficas en el modal
        this.generateModalCharts();
        
        // Event listeners para cerrar
        modal.querySelector('.modal-close').onclick = () => {
            document.body.removeChild(modal);
        };
        
        modal.onclick = (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        };
        
        this.addModalStyles();
    }
    
    // Generar gráficas para el modal
    generateModalCharts() {
        // Estadísticas resumidas
        const stats = this.calculateStats(this.filteredData);
        const statsContainer = document.querySelector('#modal-summary-stats .stats-container');
        
        statsContainer.innerHTML = `
            <div class="stat-grid">
                <div class="stat-item">
                    <span class="stat-label">Total Proyectos</span>
                    <span class="stat-value">${stats.totalProjects}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">Valor Total</span>
                    <span class="stat-value">${this.formatCurrency(stats.totalValue)}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">Valor Promedio</span>
                    <span class="stat-value">${this.formatCurrency(stats.avgValue)}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">Alcance Total</span>
                    <span class="stat-value">${stats.totalLength.toLocaleString()} m</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">Subregiones</span>
                    <span class="stat-value">${stats.subregions}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">Municipios</span>
                    <span class="stat-value">${stats.municipalities}</span>
                </div>
            </div>
        `;
    }
    
    // Calcular estadísticas
    calculateStats(data) {
        return {
            totalProjects: data.length,
            totalValue: data.reduce((sum, item) => sum + item.valorTotal, 0),
            avgValue: data.length ? data.reduce((sum, item) => sum + item.valorTotal, 0) / data.length : 0,
            totalLength: data.reduce((sum, item) => sum + (item.alcance || 0), 0),
            subregions: new Set(data.map(item => item.subregion)).size,
            municipalities: new Set(data.map(item => item.municipio)).size
        };
    }
    
    // Agregar estilos de modal
    addModalStyles() {
        const styleId = 'modal-styles';
        if (document.getElementById(styleId)) return;

        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = `
            .fullscreen-modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.8);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10000;
                backdrop-filter: blur(5px);
            }
            
            .fullscreen-modal .modal-content {
                background: white;
                border-radius: 12px;
                width: 95%;
                height: 90%;
                display: flex;
                flex-direction: column;
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
            }
            
            .fullscreen-modal .modal-header {
                padding: 20px;
                border-bottom: 1px solid #e0e0e0;
                display: flex;
                justify-content: space-between;
                align-items: center;
                background: linear-gradient(135deg, #1a7a5e 0%, #2fa87a 100%);
                color: white;
                border-radius: 12px 12px 0 0;
            }
            
            .fullscreen-modal .modal-header h3 {
                margin: 0;
                font-size: 24px;
            }
            
            .fullscreen-modal .modal-close {
                background: none;
                border: none;
                font-size: 32px;
                cursor: pointer;
                color: white;
                opacity: 0.8;
                transition: opacity 0.3s;
            }
            
            .fullscreen-modal .modal-close:hover {
                opacity: 1;
            }
            
            .fullscreen-modal .modal-body {
                flex: 1;
                padding: 20px;
                overflow: auto;
            }
            
            .charts-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 20px;
                height: 100%;
            }
            
            .chart-item {
                background: #f8f9fa;
                border-radius: 8px;
                padding: 20px;
                display: flex;
                flex-direction: column;
            }
            
            .chart-item h4 {
                margin: 0 0 15px 0;
                color: #1a7a5e;
                text-align: center;
            }
            
            .chart-container {
                flex: 1;
                min-height: 200px;
            }
            
            .stat-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 15px;
                height: 100%;
            }
            
            .stat-item {
                background: white;
                padding: 20px;
                border-radius: 8px;
                box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                display: flex;
                flex-direction: column;
                align-items: center;
                text-align: center;
            }
            
            .stat-label {
                font-size: 14px;
                color: #666;
                margin-bottom: 8px;
            }
            
            .stat-value {
                font-size: 24px;
                font-weight: bold;
                color: #1a7a5e;
            }
            
            @media (max-width: 768px) {
                .charts-grid {
                    grid-template-columns: 1fr;
                }
                
                .stat-grid {
                    grid-template-columns: 1fr 1fr;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// Exportar para uso global
window.FiltersManager = FiltersManager;