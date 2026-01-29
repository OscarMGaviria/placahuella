// tableManager.js - Módulo simplificado para gestionar la tabla de JACs
class TableManager {
    constructor(containerId, data) {
        this.container = document.getElementById(containerId);
        this.data = data;
        this.filteredData = [...data];
        
        this.init();
        this.createTableStyles();
    }

    init() {
        this.render();
    }

    // Crear estilos modernos para la tabla
    createTableStyles() {
        const styleId = 'table-manager-styles';
        if (document.getElementById(styleId)) return;

        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = `
            /* Wrapper de la tabla con efecto glassmorphism */
            .table-wrapper {
                flex: 1;
                overflow: hidden;
                background: rgba(255, 255, 255, 0.6);
                backdrop-filter: blur(12px);
                border: 1px solid rgba(255, 255, 255, 0.3);
                border-radius: 16px;
                box-shadow: 
                    0 4px 16px rgba(26, 122, 94, 0.1),
                    0 1px 4px rgba(0, 0, 0, 0.05),
                    inset 0 1px 0 rgba(255, 255, 255, 0.6);
                position: relative;
            }

            /* Efecto de cristal en el fondo */
            .table-wrapper::before {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: linear-gradient(
                    135deg,
                    rgba(255, 255, 255, 0.3) 0%,
                    rgba(255, 255, 255, 0.1) 50%,
                    rgba(26, 122, 94, 0.05) 100%
                );
                border-radius: 16px;
                z-index: -1;
            }

            /* Contenedor scrollable */
            .table-scroll-container {
                overflow: auto;
                height: 100%;
                border-radius: 16px;
                scrollbar-width: thin;
                scrollbar-color: rgba(47, 168, 122, 0.3) transparent;
            }

            .table-scroll-container::-webkit-scrollbar {
                width: 8px;
                height: 8px;
            }

            .table-scroll-container::-webkit-scrollbar-track {
                background: rgba(255, 255, 255, 0.1);
                border-radius: 4px;
            }

            .table-scroll-container::-webkit-scrollbar-thumb {
                background: rgba(47, 168, 122, 0.3);
                border-radius: 4px;
            }

            .table-scroll-container::-webkit-scrollbar-thumb:hover {
                background: rgba(47, 168, 122, 0.5);
            }

            /* Tabla principal */
            .data-table {
                width: 100%;
                border-collapse: collapse;
                font-size: 12px;
                background: transparent;
            }

            /* Header de la tabla */
            .data-table thead {
                position: sticky;
                top: 0;
                z-index: 10;
                background: linear-gradient(135deg, 
                    rgba(26, 122, 94, 0.95) 0%, 
                    rgba(47, 168, 122, 0.90) 100%);
                backdrop-filter: blur(15px);
            }

            .data-table th {
                padding: 14px 12px;
                text-align: left;
                font-weight: 700;
                white-space: nowrap;
                color: white;
                text-transform: uppercase;
                font-size: 10px;
                letter-spacing: 0.8px;
                border-right: 1px solid rgba(255, 255, 255, 0.2);
                text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
                position: relative;
            }

            .data-table th:last-child {
                border-right: none;
            }

            /* Efecto hover en headers */
            .data-table th:hover {
                background: rgba(255, 255, 255, 0.1);
            }

            /* Filas de la tabla */
            .data-table tbody tr {
                border-bottom: 1px solid rgba(26, 122, 94, 0.1);
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                background: rgba(255, 255, 255, 0.3);
            }

            .data-table tbody tr:nth-child(even) {
                background: rgba(248, 252, 250, 0.4);
            }

            .data-table tbody tr:hover {
                background: rgba(47, 168, 122, 0.1);
                backdrop-filter: blur(8px);
                transform: translateX(4px);
                box-shadow: 0 2px 8px rgba(47, 168, 122, 0.15);
            }

            /* Celdas */
            .data-table td {
                padding: 12px;
                border-right: 1px solid rgba(26, 122, 94, 0.08);
                color: #1a7a5e;
                font-weight: 500;
                position: relative;
                
                /* Truncar texto en una sola línea */
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                max-width: 200px;
            }

            .data-table td:last-child {
                border-right: none;
            }

            /* Estilos específicos para tipos de celdas */
            .text-cell {
                max-width: 250px;
                font-size: 11px;
                line-height: 1.3;
            }

            .number-cell {
                text-align: right;
                font-weight: 600;
                font-family: 'Monaco', 'Menlo', monospace;
                color: #2fa87a;
            }

            .currency-cell {
                text-align: right;
                font-weight: 700;
                font-family: 'Monaco', 'Menlo', monospace;
                color: #1a7a5e;
                text-shadow: 0 1px 2px rgba(255, 255, 255, 0.8);
            }

            .contact-cell {
                font-family: 'Monaco', 'Menlo', monospace;
                font-size: 10px;
                color: #5a6c75;
            }

            /* Estado de carga */
            .no-data {
                text-align: center;
                padding: 40px !important;
                color: rgba(26, 122, 94, 0.6);
                font-style: italic;
                font-size: 14px;
                background: rgba(248, 252, 250, 0.5);
            }

            /* Tooltip para contenido truncado */
            .data-table td[title] {
                cursor: help;
            }

            .data-table td[title]:hover::after {
                content: attr(title);
                position: absolute;
                bottom: 100%;
                left: 50%;
                transform: translateX(-50%);
                background: rgba(26, 122, 94, 0.95);
                color: white;
                padding: 8px 12px;
                border-radius: 8px;
                font-size: 11px;
                white-space: nowrap;
                z-index: 1000;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
                backdrop-filter: blur(8px);
                max-width: 300px;
                word-wrap: break-word;
                white-space: normal;
            }

            /* Indicador de contenido truncado */
            .truncated::after {
                content: '';
                position: absolute;
                right: 8px;
                top: 50%;
                transform: translateY(-50%);
                width: 4px;
                height: 4px;
                background: rgba(47, 168, 122, 0.5);
                border-radius: 50%;
            }

            /* Animaciones de entrada */
            .data-table tbody tr {
                opacity: 0;
                animation: fadeInUp 0.4s ease-out forwards;
            }

            .data-table tbody tr:nth-child(1) { animation-delay: 0.05s; }
            .data-table tbody tr:nth-child(2) { animation-delay: 0.1s; }
            .data-table tbody tr:nth-child(3) { animation-delay: 0.15s; }
            .data-table tbody tr:nth-child(4) { animation-delay: 0.2s; }
            .data-table tbody tr:nth-child(5) { animation-delay: 0.25s; }

            @keyframes fadeInUp {
                from {
                    opacity: 0;
                    transform: translateY(20px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }

            /* Responsive */
            @media (max-width: 768px) {
                .data-table {
                    font-size: 10px;
                }
                
                .data-table th {
                    padding: 10px 8px;
                    font-size: 9px;
                }
                
                .data-table td {
                    padding: 8px;
                    max-width: 120px;
                }
                
                .text-cell {
                    max-width: 150px;
                }
            }

            @media (max-width: 480px) {
                .data-table th {
                    padding: 8px 6px;
                    font-size: 8px;
                }
                
                .data-table td {
                    padding: 6px;
                    max-width: 100px;
                    font-size: 10px;
                }
            }
        `;
        document.head.appendChild(style);
    }

    render() {
        this.container.innerHTML = `
            <div class="table-wrapper">
                <div class="table-scroll-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                ${this.renderTableHeaders()}
                            </tr>
                        </thead>
                        <tbody>
                            ${this.renderTableRows()}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    renderTableHeaders() {
        const headers = {
            items: 'ITEMS',
            subregion: 'SUBREGIÓN',
            municipio: 'MUNICIPIO',
            nombreJac: 'NOMBRE JAC',
            numeroConvenio: 'NUMERO DE CONVENIO',
            objeto: 'OBJETO',
            rut: 'RUT',
            alcance: 'ALCANCE (m)',
            valorTotal: 'VALOR TOTAL',
            valorAporteGobernacion: 'APORTE GOBERNACIÓN',
            valorAporteJac: 'APORTE JAC',
            responsableCae: 'RESPONSABLE CAE',
            supervisor: 'SUPERVISOR',
            cedulaSupervisor: 'CÉDULA SUPERVISOR',
            nombrePresidente: 'PRESIDENTE JAC',
            contacto: 'CONTACTO'
        };

        return Object.entries(headers)
            .map(([key, label]) => `<th data-column="${key}">${label}</th>`)
            .join('');
    }

    renderTableRows() {
        if (this.filteredData.length === 0) {
            const colCount = 16; // Número total de columnas
            return `<tr><td colspan="${colCount}" class="no-data">No se encontraron registros</td></tr>`;
        }

        return this.filteredData.map((row, index) => `
            <tr style="animation-delay: ${Math.min(index * 0.05, 1)}s;">
                <td class="number-cell">${row.items}</td>
                <td class="text-cell" ${this.shouldTruncate(row.subregion) ? `title="${row.subregion}" class="truncated"` : ''}>${this.truncateText(row.subregion, 20)}</td>
                <td class="text-cell" ${this.shouldTruncate(row.municipio) ? `title="${row.municipio}" class="truncated"` : ''}>${this.truncateText(row.municipio, 20)}</td>
                <td class="text-cell" ${this.shouldTruncate(row.nombreJac) ? `title="${row.nombreJac}" class="truncated"` : ''}>${this.truncateText(row.nombreJac, 35)}</td>
                <td class="text-cell">${row.numeroConvenio}</td>
                <td class="text-cell" ${this.shouldTruncate(row.objeto) ? `title="${row.objeto}" class="truncated"` : ''}>${this.truncateText(row.objeto, 50)}</td>
                <td class="text-cell">${row.rut}</td>
                <td class="number-cell">${row.alcance}</td>
                <td class="currency-cell">${this.formatCurrency(row.valorTotal)}</td>
                <td class="currency-cell">${this.formatCurrency(row.valorAporteGobernacion)}</td>
                <td class="currency-cell">${this.formatCurrency(row.valorAporteJac)}</td>
                <td class="text-cell" ${this.shouldTruncate(row.responsableCae) ? `title="${row.responsableCae}" class="truncated"` : ''}>${this.truncateText(row.responsableCae, 30)}</td>
                <td class="text-cell" ${this.shouldTruncate(row.supervisor) ? `title="${row.supervisor}" class="truncated"` : ''}>${this.truncateText(row.supervisor, 25)}</td>
                <td class="text-cell">${row.cedulaSupervisor}</td>
                <td class="text-cell" ${this.shouldTruncate(row.nombrePresidente) ? `title="${row.nombrePresidente}" class="truncated"` : ''}>${this.truncateText(row.nombrePresidente, 25)}</td>
                <td class="contact-cell" ${this.shouldTruncate(row.contacto) ? `title="${row.contacto}" class="truncated"` : ''}>${this.truncateText(row.contacto, 15)}</td>
            </tr>
        `).join('');
    }

    // Función para truncar texto
    truncateText(text, maxLength) {
        if (!text || text.toString().length <= maxLength) {
            return text || '';
        }
        return text.toString().substring(0, maxLength) + '...';
    }

    // Verificar si el texto necesita ser truncado
    shouldTruncate(text, maxLength = 50) {
        return text && text.toString().length > maxLength;
    }

    formatCurrency(value) {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(value);
    }

    // Métodos para mantener compatibilidad con el sistema existente
    applyFilters(filteredData) {
        this.filteredData = filteredData || this.data;
        this.updateTable();
    }

    updateTable() {
        const tbody = this.container.querySelector('tbody');
        if (tbody) {
            tbody.innerHTML = this.renderTableRows();
        }
    }

    updateData(newData) {
        this.data = newData;
        this.filteredData = [...newData];
        this.render();
    }

    // Método para obtener datos filtrados (compatibilidad)
    get filteredData() {
        return this._filteredData;
    }

    set filteredData(data) {
        this._filteredData = data;
    }
}

// Exportar para uso global
window.TableManager = TableManager;