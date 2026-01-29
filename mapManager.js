// mapManager.js - Módulo para gestionar el mapa con GeoJSON
class MapManager {
    constructor(containerId, geojsonPath) {
        this.containerId = containerId;
        this.geojsonPath = geojsonPath;
        this.map = null;
        this.geojsonLayer = null;
        this.polygonLayer = null;
        this.additionalLayers = {};
        this.markers = [];
        this.useFitBounds = false;
        this.init();
    }

    async init() {
        this.createMapContainer();
        await this.initializeMap();
        await this.loadGeoJSON();
    }

    createMapContainer() {
        const container = document.getElementById(this.containerId);
        container.innerHTML = `
            <div id="map" style="width: 100%; height: 100%; border-radius: 8px;"></div>
        `;
    }

    async initializeMap() {
        // Inicializar el mapa centrado en Antioquia, Colombia
        // Coordenadas del centro geográfico de Antioquia ajustadas
        this.map = L.map('map', {
            center: [7.140596, -75.450447], // Centro personalizado
            zoom: 7.75, // Zoom personalizado
            zoomControl: false,
            attributionControl: false,
            scrollWheelZoom: true,
            wheelPxPerZoomLevel: 180,
            zoomSnap: 0.25,         
            zoomDelta: 0.25,
            maxZoom: 18,
            minZoom: 6
        });

        // === PANES PARA CONTROLAR ORDEN DE CAPAS ===
        this.map.createPane('polygonsPane');
        this.map.createPane('linesPane');
        this.map.createPane('pointsPane');

        // Orden visual (z-index)
        this.map.getPane('polygonsPane').style.zIndex = 400;
        this.map.getPane('linesPane').style.zIndex = 500;
        this.map.getPane('pointsPane').style.zIndex = 600;

        // Agregar capa base de CartoDB Light
        L.tileLayer('https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 18,
            minZoom: 6
        }).addTo(this.map);

        // Agregar control de escala
        L.control.scale({
            imperial: false,
            metric: true,
            position: 'bottomleft'
        }).addTo(this.map);

        // Event listeners para debugging - imprimir coordenadas y zoom en consola
        this.map.on('moveend', () => {
            const center = this.map.getCenter();
            const zoom = this.map.getZoom();
            console.log(`🗺️ Centro: [${center.lat.toFixed(6)}, ${center.lng.toFixed(6)}], Zoom: ${zoom}`);
        });

        this.map.on('zoomend', () => {
            const center = this.map.getCenter();
            const zoom = this.map.getZoom();
            console.log(`🔍 Zoom: ${zoom}, Centro: [${center.lat.toFixed(6)}, ${center.lng.toFixed(6)}]`);
        });

        // También imprimir al hacer click
        this.map.on('click', (e) => {
            const zoom = this.map.getZoom();
            console.log(`📍 Click en: [${e.latlng.lat.toFixed(6)}, ${e.latlng.lng.toFixed(6)}], Zoom actual: ${zoom}`);
        });
    }

    // Método para remover todas las capas base (fondo transparente)
    removeBaseLayers() {
        this.map.eachLayer((layer) => {
            if (layer instanceof L.TileLayer) {
                this.map.removeLayer(layer);
            }
        });
        
        const container = document.querySelector('.leaflet-container');
        if (container) {
            container.style.backgroundColor = 'transparent';
        }
        
        console.log('✅ Mapa base removido - Fondo transparente');
    }

    async loadGeoJSON() {
        try {
            const response = await fetch(this.geojsonPath);
            const geojsonData = await response.json();

            // Crear capa GeoJSON con estilos personalizados
            this.geojsonLayer = L.geoJSON(geojsonData, {
                pane: 'linesPane',
                style: (feature) => this.getFeatureStyle(feature),
                pointToLayer: (feature, latlng) => this.createMarker(feature, latlng),
                onEachFeature: (feature, layer) => this.bindPopup(feature, layer)
            }).addTo(this.map);

            // Mantener siempre la vista configurada inicialmente
            // No usar fitBounds para respetar el zoom y centro personalizados
            
        } catch (error) {
            console.error('Error cargando GeoJSON:', error);
            // En caso de error, usar vista por defecto
            document.getElementById('map').innerHTML = `
                <div style="display: flex; align-items: center; justify-content: center; height: 100%; color: #1a7a5e;">
                    <p>Error cargando el mapa. Verifica que el archivo GeoJSON esté disponible.</p>
                </div>
            `;
        }
    }

    getFeatureStyle(feature) {
        // Estilos para LineStrings (rutas)
        if (feature.geometry.type === 'LineString') {
            return {
                color: '#2fa87a',
                weight: 4,
                opacity: 0.8,
                dashArray: '5, 5'
            };
        }
        return {};
    }

    createMarker(feature, latlng) {
        // Crear marcadores personalizados para puntos
        const markerIcon = L.divIcon({
            className: 'custom-marker',
            html: `
                <div style="
                    background-color: #2fa87a;
                    border: 3px solid white;
                    border-radius: 50%;
                    width: 20px;
                    height: 20px;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.3);
                "></div>
            `,
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        });

        return L.marker(latlng, {
            icon: markerIcon,
            pane: 'pointsPane'
        });
    }

    bindPopup(feature, layer) {
        if (feature.properties) {
            const props = feature.properties;
            let popupContent = '<div style="font-family: Arial; max-width: 300px;">';
            
            if (props.source) {
                popupContent += `<strong style="color: #1a7a5e; font-size: 14px;">${props.source}</strong><br>`;
            }
            
            if (props.name) {
                popupContent += `<strong>Tramo:</strong> ${props.name}<br>`;
            }

            // Agregar coordenadas
            if (feature.geometry.type === 'Point') {
                const coords = feature.geometry.coordinates;
                popupContent += `<strong>Coordenadas:</strong><br>`;
                popupContent += `Lat: ${coords[1].toFixed(6)}<br>`;
                popupContent += `Lon: ${coords[0].toFixed(6)}<br>`;
            } else if (feature.geometry.type === 'LineString') {
                const coords = feature.geometry.coordinates;
                const length = this.calculateLineLength(coords);
                popupContent += `<strong>Longitud aprox:</strong> ${length.toFixed(2)} m<br>`;
            }

            popupContent += '</div>';
            
            layer.bindPopup(popupContent, {
                maxWidth: 300,
                className: 'custom-popup'
            });

            // Agregar efecto hover
            layer.on('mouseover', function(e) {
                if (feature.geometry.type === 'LineString') {
                    this.setStyle({
                        color: '#1a7a5e',
                        weight: 6
                    });
                }
            });

            layer.on('mouseout', function(e) {
                if (feature.geometry.type === 'LineString') {
                    this.setStyle({
                        color: '#2fa87a',
                        weight: 4
                    });
                }
            });
        }
    }

    calculateLineLength(coordinates) {
        // Calcular longitud aproximada de una línea en metros
        let length = 0;
        for (let i = 0; i < coordinates.length - 1; i++) {
            const p1 = L.latLng(coordinates[i][1], coordinates[i][0]);
            const p2 = L.latLng(coordinates[i + 1][1], coordinates[i + 1][0]);
            length += p1.distanceTo(p2);
        }
        return length;
    }

    addLegend() {
        const legend = L.control({ position: 'bottomright' });

        legend.onAdd = function(map) {
            const div = L.DomUtil.create('div', 'map-legend');
            div.innerHTML = `
                <div style="
                    background: white;
                    padding: 15px;
                    border-radius: 8px;
                    box-shadow: 0 2px 6px rgba(0,0,0,0.2);
                    border: 2px solid #2fa87a;
                ">
                    <h4 style="margin: 0 0 10px 0; color: #1a7a5e; font-size: 14px;">Leyenda</h4>
                    <div style="margin-bottom: 8px;">
                        <div style="display: inline-block; width: 20px; height: 4px; background: #2fa87a; margin-right: 8px; vertical-align: middle;"></div>
                        <span style="font-size: 12px;">Tramos viales</span>
                    </div>
                    <div>
                        <div style="display: inline-block; width: 12px; height: 12px; background: #2fa87a; border: 2px solid white; border-radius: 50%; margin-right: 8px; vertical-align: middle;"></div>
                        <span style="font-size: 12px;">Puntos de referencia</span>
                    </div>
                </div>
            `;
            return div;
        };

        legend.addTo(this.map);
    }

    // Método para ajustar la vista a los límites de Antioquia
    setAntioquiaView() {
        // Límites aproximados de Antioquia
        const antioquiaBounds = [
            [4.8, -77.2], // Suroeste
            [8.8, -73.8]  // Nordeste
        ];
        
        this.map.fitBounds(antioquiaBounds, {
            padding: [20, 20]
        });
    }

    // Método para agregar una polyline personalizada
    addPolyline(latlngs, options = {}) {
        const defaultOptions = {
            color: '#2fa87a',
            weight: 4,
            opacity: 0.8,
            smoothFactor: 1.0
        };

        const mergedOptions = { ...defaultOptions, ...options };
        const polyline = L.polyline(latlngs, mergedOptions).addTo(this.map);

        // Ajustar el mapa a los límites de la polyline
        if (options.fitBounds !== false) {
            this.map.fitBounds(polyline.getBounds());
        }

        return polyline;
    }

    // Método para agregar múltiples polylines
    addMultiPolyline(latlngsArray, options = {}) {
        const polylines = [];
        
        latlngsArray.forEach(latlngs => {
            const polyline = this.addPolyline(latlngs, { ...options, fitBounds: false });
            polylines.push(polyline);
        });

        // Ajustar el mapa para mostrar todas las polylines
        if (options.fitBounds !== false && polylines.length > 0) {
            const group = L.featureGroup(polylines);
            this.map.fitBounds(group.getBounds());
        }

        return polylines;
    }

    // Método para agregar polyline con popup
    addPolylineWithPopup(latlngs, popupContent, options = {}) {
        const polyline = this.addPolyline(latlngs, options);
        
        if (popupContent) {
            polyline.bindPopup(popupContent);
        }

        // Agregar tooltip opcional
        if (options.tooltip) {
            polyline.bindTooltip(options.tooltip, {
                permanent: false,
                direction: 'center'
            });
        }

        // Eventos de interacción
        polyline.on('mouseover', function(e) {
            this.setStyle({
                weight: options.hoverWeight || (options.weight || 4) + 2,
                opacity: 1
            });
        });

        polyline.on('mouseout', function(e) {
            this.setStyle({
                weight: options.weight || 4,
                opacity: options.opacity || 0.8
            });
        });

        return polyline;
    }

    // Método para eliminar todas las polylines
    clearPolylines() {
        this.map.eachLayer((layer) => {
            if (layer instanceof L.Polyline && !(layer instanceof L.Polygon)) {
                this.map.removeLayer(layer);
            }
        });
    }

    // Método para obtener el centro de una polyline
    getPolylineCenter(latlngs) {
        const polyline = L.polyline(latlngs);
        return polyline.getCenter();
    }

    // Método para calcular la longitud total de una polyline
    getPolylineLength(latlngs) {
        let totalLength = 0;
        for (let i = 0; i < latlngs.length - 1; i++) {
            const p1 = L.latLng(latlngs[i]);
            const p2 = L.latLng(latlngs[i + 1]);
            totalLength += p1.distanceTo(p2);
        }
        return totalLength;
    }

    // Método para filtrar por fuente (source)
    filterBySource(sourceName) {
        if (this.geojsonLayer) {
            this.map.removeLayer(this.geojsonLayer);
        }

        if (!sourceName || sourceName === '') {
            // Mostrar todas las features
            this.loadGeoJSON();
        } else {
            // Filtrar por fuente específica
            fetch(this.geojsonPath)
                .then(response => response.json())
                .then(data => {
                    const filtered = {
                        type: 'FeatureCollection',
                        features: data.features.filter(f => 
                            f.properties.source && f.properties.source.includes(sourceName)
                        )
                    };

                    this.geojsonLayer = L.geoJSON(filtered, {
                        style: (feature) => this.getFeatureStyle(feature),
                        pointToLayer: (feature, latlng) => this.createMarker(feature, latlng),
                        onEachFeature: (feature, layer) => this.bindPopup(feature, layer)
                    }).addTo(this.map);

                    if (this.geojsonLayer.getBounds().isValid()) {
                        this.map.fitBounds(this.geojsonLayer.getBounds(), {
                            padding: [50, 50]
                        });
                    }
                });
        }
    }

    // ============ MÉTODOS PARA POLÍGONOS (MUNICIPIOS) ============

    // Método para cargar GeoJSON de polígonos (municipios)
    async loadPolygonGeoJSON(geojsonPath, layerName = 'municipios', options = {}) {
        try {
            const response = await fetch(geojsonPath);
            const geojsonData = await response.json();

            const defaultOptions = {
                pane: 'polygonsPane',
                style: (feature) => this.getPolygonStyle(feature, options),
                onEachFeature: (feature, layer) => this.bindPolygonPopup(feature, layer, options)
            };

            const polygonLayer = L.geoJSON(geojsonData, defaultOptions).addTo(this.map);

            // Guardar referencia de la capa
            this.additionalLayers[layerName] = polygonLayer;

            // NO ajustar el mapa automáticamente - respetar configuración inicial
            // Solo si se solicita explícitamente
            if (options.fitBounds === true && polygonLayer.getBounds().isValid()) {
                this.map.fitBounds(polygonLayer.getBounds(), { padding: [20, 20] });
            }

            console.log(`Capa de polígonos '${layerName}' cargada exitosamente`);
            return polygonLayer;

        } catch (error) {
            console.error(`Error cargando polígonos de ${geojsonPath}:`, error);
            return null;
        }
    }

    // Estilos para polígonos (municipios)
    getPolygonStyle(feature, customOptions = {}) {
        const defaultStyle = {
            fillColor: '#2fa87a',
            fillOpacity: 0.15,
            color: '#1a7a5e',
            weight: 2,
            opacity: 0.6
        };

        // Permitir estilos personalizados por subregión
        if (customOptions.styleBySubregion && feature.properties.SUBREGION) {
            const subregionColors = {
                'ORIENTE': '#2fa87a',
                'OCCIDENTE': '#4a90e2',
                'NORTE': '#f39c12',
                'SUROESTE': '#e74c3c',
                'NORDESTE': '#9b59b6',
                'URABA': '#e67e22',
                'BAJO CAUCA': '#1abc9c',
                'MAGDALENA MEDIO': '#34495e',
                'VALLE DE ABURRA': '#27ae60'
            };
            
            const color = subregionColors[feature.properties.SUBREGION] || '#2fa87a';
            return {
                ...defaultStyle,
                fillColor: color,
                color: color,
                ...customOptions.style
            };
        }

        return { ...defaultStyle, ...customOptions.style };
    }

    // Bind popup para polígonos
    bindPolygonPopup(feature, layer, options = {}) {
        if (feature.properties) {
            const props = feature.properties;
            let popupContent = '<div style="font-family: Arial; max-width: 300px;">';
            
            // Recorre TODAS las propiedades disponibles
            Object.keys(props).forEach(key => {
                if (props[key] !== null && props[key] !== undefined && props[key] !== '') {
                    // Formatear el nombre de la propiedad
                    const label = key.replace(/_/g, ' ').toUpperCase();
                    const value = props[key];
                    
                    // Estilo especial para el nombre del municipio
                    if (key === 'MPIO_NOMBRE' || key === 'MUNICIPIO' || key === 'nombre') {
                        popupContent += `<strong style="color: #1a7a5e; font-size: 16px;">${value}</strong><br>`;
                    } else {
                        popupContent += `<strong>${label}:</strong> ${value}<br>`;
                    }
                }
            });

            popupContent += '</div>';
            
            layer.bindPopup(popupContent, {
                maxWidth: 300,
                className: 'custom-popup'
            });

            const municipioNombre =
                props.mpio_nombr ||
                props.MPIO_NOMBR ||
                props.MPIO_NOMBRE ||
                props.municipio ||
                props.nombre ||
                'Sin nombre';

            layer.bindTooltip(municipioNombre, {
                permanent: false,
                direction: 'center',
                className: 'municipio-tooltip',
                opacity: 0.9
            });

            // Efecto hover para polígonos
            layer.on('mouseover', function(e) {
                this.setStyle({
                    fillOpacity: 0.4,
                    weight: 3
                });
            });

            layer.on('mouseout', function(e) {
                const originalStyle = options.style || {};
                this.setStyle({
                    fillOpacity: originalStyle.fillOpacity || 0.15,
                    weight: originalStyle.weight || 2
                });
            });

            // Evento click personalizado
            if (options.onClick) {
                layer.on('click', (e) => options.onClick(feature, layer, e));
            }
        }
    }

    // Método para mostrar/ocultar capa de polígonos
    togglePolygonLayer(layerName = 'municipios', show = true) {
        const layer = this.additionalLayers[layerName];
        if (layer) {
            if (show) {
                this.map.addLayer(layer);
            } else {
                this.map.removeLayer(layer);
            }
        }
    }

    // Método para filtrar municipios por subregión
    filterMunicipiosBySubregion(subregion) {
        const layer = this.additionalLayers['municipios'];
        if (!layer) return;

        layer.eachLayer((municipioLayer) => {
            const props = municipioLayer.feature.properties;
            if (subregion === '' || props.SUBREGION === subregion) {
                municipioLayer.setStyle({ opacity: 0.6, fillOpacity: 0.15 });
            } else {
                municipioLayer.setStyle({ opacity: 0.1, fillOpacity: 0.05 });
            }
        });
    }

    // Método para resaltar un municipio específico
    highlightMunicipio(municipioNombre) {
        const layer = this.additionalLayers['municipios'];
        if (!layer) return;

        layer.eachLayer((municipioLayer) => {
            const props = municipioLayer.feature.properties;
            const nombre = props.MPIO_NOMBRE || props.MUNICIPIO || props.nombre;
            
            if (nombre && nombre.toUpperCase() === municipioNombre.toUpperCase()) {
                municipioLayer.setStyle({
                    fillColor: '#dc143c',
                    fillOpacity: 0.5,
                    weight: 4,
                    color: '#dc143c'
                });
                
                // Zoom al municipio
                this.map.fitBounds(municipioLayer.getBounds(), { padding: [50, 50] });
            } else {
                municipioLayer.setStyle({
                    fillOpacity: 0.1,
                    opacity: 0.3
                });
            }
        });
    }

    // Método para resetear estilos de municipios
    resetMunicipiosStyle() {
        const layer = this.additionalLayers['municipios'];
        if (!layer) return;

        layer.eachLayer((municipioLayer) => {
            municipioLayer.setStyle({
                fillColor: '#2fa87a',
                fillOpacity: 0.15,
                color: '#1a7a5e',
                weight: 2,
                opacity: 0.6
            });
        });
    }

    // Método para obtener lista de municipios
    getMunicipiosList() {
        const layer = this.additionalLayers['municipios'];
        if (!layer) return [];

        const municipios = [];
        layer.eachLayer((municipioLayer) => {
            const props = municipioLayer.feature.properties;
            municipios.push({
                nombre: props.MPIO_NOMBRE || props.MUNICIPIO || props.nombre,
                subregion: props.SUBREGION,
                codigo: props.COD_MPIO
            });
        });

        return municipios.sort((a, b) => a.nombre.localeCompare(b.nombre));
    }
}

// Estilos CSS adicionales para popups personalizados
const style = document.createElement('style');
style.textContent = `
    .custom-popup .leaflet-popup-content-wrapper {
        border-radius: 8px;
        border: 2px solid #2fa87a;
    }
    
    .custom-popup .leaflet-popup-tip {
        background-color: white;
    }
    
    .leaflet-container {
        font-family: Arial, sans-serif;
    }

    /* Estilos para tooltip de municipios */
    .municipio-tooltip {
        background-color: #1a7a5e !important;
        border: 2px solid white !important;
        border-radius: 6px !important;
        color: white !important;
        font-weight: bold !important;
        font-size: 14px !important;
        padding: 8px 12px !important;
        box-shadow: 0 3px 8px rgba(0,0,0,0.3) !important;
    }

    .municipio-tooltip::before {
        border-top-color: #1a7a5e !important;
    }
`;
document.head.appendChild(style);