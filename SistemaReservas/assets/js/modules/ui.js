/**
 * MÓDULO DE INTERFAZ DE USUARIO
 * Gestiona la actualización dinámica de la UI según el rol y estado
 */

class UIManager {
    // ==================== VISIBILIDAD Y NAVEGACIÓN ====================

    /**
     * Alterna entre login y registro
     */
    static toggleAuthForms() {
        document.getElementById('loginForm').classList.toggle('d-none');
        document.getElementById('registerForm').classList.toggle('d-none');
    }

    /**
     * Muestra la sección principal de la aplicación
     */
    static mostrarSeccionPrincipal() {
        document.getElementById('authSection').classList.add('d-none');
        document.getElementById('mainSection').classList.remove('d-none');
    }

    /**
     * Muestra la sección de autenticación
     */
    static mostrarSeccionAuth() {
        document.getElementById('authSection').classList.remove('d-none');
        document.getElementById('mainSection').classList.add('d-none');
    }

    /**
     * Actualiza la interfaz según el rol del usuario
     */
    static actualizarMenuPorRol() {
        const adminMenu = document.getElementById('adminMenu');
        const operadorMenu = document.getElementById('operadorMenu');
        const clienteMenu = document.getElementById('clienteMenu');

        // Ocultar todos los menús
        adminMenu.classList.add('d-none');
        operadorMenu.classList.add('d-none');
        clienteMenu.classList.add('d-none');

        // Mostrar menú según rol
        if (AuthManager.isAdmin()) {
            adminMenu.classList.remove('d-none');
        } else if (AuthManager.isOperador()) {
            operadorMenu.classList.remove('d-none');
        } else if (AuthManager.isCliente()) {
            clienteMenu.classList.remove('d-none');
        }
    }

    /**
     * Actualiza la información del usuario en navbar
     */
    static actualizarNavbar() {
        const user = AuthManager.getCurrentUser();
        if (!user) return;

        document.getElementById('userDisplayName').textContent = user.nombre;
        
        const roleDisplay = document.getElementById('roleDisplay');
        roleDisplay.textContent = user.rol.toUpperCase();
        roleDisplay.className = `badge bg-${this.getColorRol(user.rol)} ms-2`;
    }

    /**
     * Obtiene el color Bootstrap para un rol
     * @param {string} rol - Rol del usuario
     * @returns {string} Color Bootstrap
     */
    static getColorRol(rol) {
        const colores = {
            admin: 'danger',
            operador: 'info',
            cliente: 'success'
        };
        return colores[rol] || 'secondary';
    }

    // ==================== SECCIONES DE CONTENIDO ====================

    /**
     * Cambia la sección visible
     * @param {string} sectionId - ID de la sección a mostrar
     */
    static mostrarSeccion(sectionId) {
        // Ocultar todas las secciones
        document.querySelectorAll('.section-content').forEach(section => {
            section.classList.add('d-none');
        });

        // Mostrar la sección solicitada
        const section = document.getElementById(`section-${sectionId}`);
        if (section) {
            section.classList.remove('d-none');
        }

        // Marcar item del menu como activo
        document.querySelectorAll('.list-group-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-section="${sectionId}"]`)?.classList.add('active');
    }

    // ==================== NOTIFICACIONES ====================

    /**
     * Muestra una notificación de éxito
     * @param {string} mensaje - Mensaje a mostrar
     */
    static mostrarExito(mensaje) {
        this.mostrarNotificacion(mensaje, 'success');
    }

    /**
     * Muestra una notificación de error
     * @param {string} mensaje - Mensaje a mostrar
     */
    static mostrarError(mensaje) {
        this.mostrarNotificacion(mensaje, 'danger');
    }

    /**
     * Muestra una notificación de información
     * @param {string} mensaje - Mensaje a mostrar
     */
    static mostrarInfo(mensaje) {
        this.mostrarNotificacion(mensaje, 'info');
    }

    /**
     * Muestra una notificación genérica
     * @param {string} mensaje - Mensaje
     * @param {string} tipo - Tipo de alerta (success, danger, warning, info)
     */
    static mostrarNotificacion(mensaje, tipo = 'info') {
        // Crear elemento de alerta
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${tipo} alert-dismissible fade show`;
        alertDiv.innerHTML = `
            ${mensaje}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

        // Insertar al inicio del contenedor principal
        const container = document.querySelector('.container-fluid');
        if (container) {
            container.insertBefore(alertDiv, container.firstChild);

            // Auto cerrar después de 4 segundos
            setTimeout(() => {
                alertDiv.remove();
            }, 4000);
        }
    }

    // ==================== RENDERIZADO DE RESERVAS ====================

    /**
     * Renderiza las tarjetas de reservas
     * @param {Array} reservas - Array de reservas a renderizar
     * @param {string} containerId - ID del contenedor
     */
    static renderizarReservas(reservas, containerId = 'reservasContainer') {
        const container = document.getElementById(containerId);
        if (!container) return;

        // Limpiar contenedor
        container.innerHTML = '';

        if (reservas.length === 0) {
            container.innerHTML = `
                <div class="col-12">
                    <div class="alert alert-info text-center">
                        <i class="fas fa-info-circle me-2"></i>
                        No hay reservas para mostrar
                    </div>
                </div>
            `;
            return;
        }

        // Renderizar cada reserva
        reservas.forEach(reserva => {
            const cliente = StorageManager.getUserById(reserva.clienteId);
            const cardHTML = this.crearTarjetaReserva(reserva, cliente);
            container.innerHTML += cardHTML;
        });

        // Agregar event listeners
        this.configurarEventosReservas();
    }

    /**
     * Crea el HTML de una tarjeta de reserva
     * @param {Object} reserva - Objeto reserva
     * @param {Object} cliente - Objeto cliente
     * @returns {string} HTML de la tarjeta
     */
    static crearTarjetaReserva(reserva, cliente) {
        const estadoBadge = this.crearBadgeEstado(reserva.estado);
        const servicio = Reservas.obtenerNombreServicio(reserva.servicio);
        const canEdit = AuthManager.canEditReserva(reserva);
        const canCancel = AuthManager.canCancelReserva(reserva);
        const canConfirm = AuthManager.canConfirmReserva(reserva);
        const canDelete = AuthManager.canDeleteReserva(reserva);

        let botonesAcciones = '';
        
        if (canEdit) {
            botonesAcciones += `
                <button class="btn btn-sm btn-warning me-1" onclick="App.editarReserva('${reserva.id}')">
                    <i class="fas fa-edit"></i>
                </button>
            `;
        }

        if (canConfirm) {
            botonesAcciones += `
                <button class="btn btn-sm btn-success me-1" onclick="App.confirmarReserva('${reserva.id}')">
                    <i class="fas fa-check"></i>
                </button>
            `;
        }

        if (canCancel) {
            botonesAcciones += `
                <button class="btn btn-sm btn-danger me-1" onclick="App.cancelarReserva('${reserva.id}')">
                    <i class="fas fa-times"></i>
                </button>
            `;
        }

        if (canDelete) {
            botonesAcciones += `
                <button class="btn btn-sm btn-outline-danger" onclick="App.eliminarReserva('${reserva.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            `;
        }

        return `
            <div class="col-md-6 col-lg-4">
                <div class="card reserva-card">
                    <div class="reserva-card-header">
                        ${servicio}
                    </div>
                    <div class="reserva-card-body">
                        <div class="reserva-info">
                            <i class="fas fa-user"></i>
                            <span class="label">Cliente:</span>
                            <span class="value">${cliente?.nombre || 'Desconocido'}</span>
                        </div>
                        <div class="reserva-info">
                            <i class="fas fa-calendar"></i>
                            <span class="label">Fecha:</span>
                            <span class="value">${new Date(reserva.fecha).toLocaleDateString('es-ES')}</span>
                        </div>
                        <div class="reserva-info">
                            <i class="fas fa-clock"></i>
                            <span class="label">Hora:</span>
                            <span class="value">${reserva.hora}</span>
                        </div>
                        <div class="reserva-info">
                            <i class="fas fa-info-circle"></i>
                            <span class="label">Estado:</span>
                            <span class="value">${estadoBadge}</span>
                        </div>
                        ${reserva.notas ? `
                            <div class="reserva-info mt-3">
                                <i class="fas fa-sticky-note"></i>
                                <span class="label">Notas:</span>
                                <span class="value text-truncate-2">${reserva.notas}</span>
                            </div>
                        ` : ''}
                        <div class="mt-3">
                            ${botonesAcciones}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Crea un badge con el estado de la reserva
     * @param {string} estado - Estado
     * @returns {string} HTML del badge
     */
    static crearBadgeEstado(estado) {
        const clases = {
            pendiente: 'badge-pendiente',
            confirmada: 'badge-confirmada',
            cancelada: 'badge-cancelada'
        };

        const textos = {
            pendiente: 'Pendiente',
            confirmada: 'Confirmada',
            cancelada: 'Cancelada'
        };

        return `<span class="badge-estado ${clases[estado]}">${textos[estado]}</span>`;
    }

    // ==================== TABLA DE RESERVAS ====================

    /**
     * Renderiza la tabla de todas las reservas (Admin)
     * @param {Array} reservas - Array de reservas
     */
    static renderizarTablaReservas(reservas) {
        const tbody = document.getElementById('allReservasTable');
        if (!tbody) return;

        tbody.innerHTML = '';

        if (reservas.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-muted">No hay reservas</td>
                </tr>
            `;
            return;
        }

        reservas.forEach(reserva => {
            const cliente = StorageManager.getUserById(reserva.clienteId);
            const servicio = Reservas.obtenerNombreServicio(reserva.servicio);
            const estadoBadge = this.crearBadgeEstado(reserva.estado);

            const row = `
                <tr>
                    <td>${reserva.id}</td>
                    <td>${cliente?.nombre || 'Desconocido'}</td>
                    <td>${new Date(reserva.fecha).toLocaleDateString('es-ES')}</td>
                    <td>${reserva.hora}</td>
                    <td>${estadoBadge}</td>
                    <td>
                        <button class="btn btn-sm btn-primary" onclick="App.editarReserva('${reserva.id}')">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="App.eliminarReserva('${reserva.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
            tbody.innerHTML += row;
        });
    }

    // ==================== TABLA DE USUARIOS ====================

    /**
     * Renderiza la tabla de usuarios (Admin)
     * @param {Array} usuarios - Array de usuarios
     */
    static renderizarTablaUsuarios(usuarios) {
        const tbody = document.getElementById('usuariosTable');
        if (!tbody) return;

        tbody.innerHTML = '';

        usuarios.forEach(usuario => {
            const rolBadge = this.crearBadgeRol(usuario.rol);
            const estadoBadge = usuario.estado === 'activo' 
                ? '<span class="badge bg-success">Activo</span>' 
                : '<span class="badge bg-danger">Inactivo</span>';

            const row = `
                <tr>
                    <td>${usuario.id}</td>
                    <td>${usuario.nombre}</td>
                    <td>${usuario.email}</td>
                    <td>${rolBadge}</td>
                    <td>${estadoBadge}</td>
                    <td>
                        <button class="btn btn-sm btn-warning" onclick="App.editarUsuario('${usuario.id}')">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="App.eliminarUsuario('${usuario.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
            tbody.innerHTML += row;
        });
    }

    /**
     * Crea un badge de rol
     * @param {string} rol - Rol
     * @returns {string} HTML del badge
     */
    static crearBadgeRol(rol) {
        const colores = {
            admin: 'danger',
            operador: 'info',
            cliente: 'success'
        };

        return `<span class="badge bg-${colores[rol] || 'secondary'}">${rol.toUpperCase()}</span>`;
    }

    // ==================== ESTADÍSTICAS ====================

    /**
     * Renderiza el panel de estadísticas
     */
    static renderizarEstadisticas() {
        const stats = Reservas.obtenerEstadisticas();
        const container = document.getElementById('statsContainer');
        if (!container) return;

        const tarjetas = [
            {
                icono: 'fa-calendar-check',
                valor: stats.totalReservas,
                texto: 'Total de Reservas',
                color: 'primary'
            },
            {
                icono: 'fa-hourglass-half',
                valor: stats.reservasPendientes,
                texto: 'Pendientes',
                color: 'warning'
            },
            {
                icono: 'fa-check-circle',
                valor: stats.reservasConfirmadas,
                texto: 'Confirmadas',
                color: 'success'
            },
            {
                icono: 'fa-times-circle',
                valor: stats.reservasCanceladas,
                texto: 'Canceladas',
                color: 'danger'
            },
            {
                icono: 'fa-users',
                valor: stats.totalUsuarios,
                texto: 'Total de Usuarios',
                color: 'info'
            },
            {
                icono: 'fa-user',
                valor: stats.totalClientes,
                texto: 'Clientes',
                color: 'success'
            }
        ];

        container.innerHTML = tarjetas.map(t => `
            <div class="col-md-6 col-lg-4">
                <div class="stat-card bg-${t.color} bg-opacity-10 border border-${t.color} border-opacity-25">
                    <div class="stat-card-icon text-${t.color}">
                        <i class="fas ${t.icono}"></i>
                    </div>
                    <div class="stat-card-value text-${t.color}">
                        ${t.valor}
                    </div>
                    <div class="stat-card-label">
                        ${t.texto}
                    </div>
                </div>
            </div>
        `).join('');
    }

    // ==================== AGENDA ====================

    /**
     * Renderiza la agenda diaria
     * @param {Array} reservas - Reservas del día
     * @param {string} fecha - Fecha seleccionada
     */
    static renderizarAgenda(reservas, fecha) {
        const container = document.getElementById('agendaContainer');
        if (!container) return;

        if (reservas.length === 0) {
            container.innerHTML = `
                <div class="alert alert-info">
                    <i class="fas fa-calendar-times"></i> No hay reservas para este día
                </div>
            `;
            return;
        }

        container.innerHTML = reservas.map(r => {
            const cliente = StorageManager.getUserById(r.clienteId);
            const servicio = Reservas.obtenerNombreServicio(r.servicio);
            return `
                <div class="agenda-slot">
                    <div class="agenda-hora"><i class="fas fa-clock"></i> ${r.hora}</div>
                    <div class="agenda-titulo">${servicio}</div>
                    <div class="agenda-cliente"><i class="fas fa-user"></i> ${cliente?.nombre || 'Desconocido'}</div>
                    <div class="mt-2">
                        <button class="btn btn-sm btn-primary" onclick="App.editarReserva('${r.id}')">
                            <i class="fas fa-edit"></i> Editar
                        </button>
                        <button class="btn btn-sm btn-success" onclick="App.confirmarReserva('${r.id}')">
                            <i class="fas fa-check"></i> Confirmar
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    // ==================== HISTORIAL ====================

    /**
     * Renderiza el historial de reservas
     * @param {Array} reservas - Reservas del historial
     */
    static renderizarHistorial(reservas) {
        const container = document.getElementById('historialContainer');
        if (!container) return;

        if (reservas.length === 0) {
            container.innerHTML = `
                <div class="alert alert-info text-center">
                    <i class="fas fa-history"></i> No hay historial de reservas
                </div>
            `;
            return;
        }

        let html = '<div class="timeline">';
        
        reservas.forEach(r => {
            const servicio = Reservas.obtenerNombreServicio(r.servicio);
            const estadoClase = `badge-${r.estado}`;
            html += `
                <div class="card mb-3">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start">
                            <div>
                                <h5 class="card-title">${servicio}</h5>
                                <p class="card-text">
                                    <i class="fas fa-calendar"></i> ${new Date(r.fecha).toLocaleDateString('es-ES')} 
                                    <i class="fas fa-clock ms-2"></i> ${r.hora}
                                </p>
                                ${r.notas ? `<p class="card-text small text-muted">${r.notas}</p>` : ''}
                            </div>
                            <span class="badge-estado badge-${r.estado}">${r.estado.charAt(0).toUpperCase() + r.estado.slice(1)}</span>
                        </div>
                    </div>
                </div>
            `;
        });

        html += '</div>';
        container.innerHTML = html;
    }

    // ==================== FORMULARIOS ====================

    /**
     * Limpia y prepara el modal de reserva para crear una nueva
     */
    static prepararModalNuevaReserva() {
        document.getElementById('reservaModalTitle').textContent = 'Nueva Reserva';
        document.getElementById('reservaId').value = '';
        document.getElementById('reservaForm').reset();
        document.getElementById('estadoWrapper').style.display = 'none';
        
        // Establecer fecha mínima como hoy
        const hoy = new Date().toISOString().split('T')[0];
        document.getElementById('resFecha').min = hoy;

        // Llenar select de horas con horas disponibles
        const horaSelect = document.getElementById('resHora');
        horaSelect.innerHTML = '<option value="">Seleccionar...</option>';
        
        CONFIG.HORAS_DISPONIBLES.forEach(hora => {
            const option = document.createElement('option');
            option.value = hora;
            option.textContent = hora;
            horaSelect.appendChild(option);
        });
    }

    /**
     * Limpia el formulario de nuevos usuarios
     */
    static limpiarFormularioUsuario() {
        document.getElementById('nuevoUsuarioForm').reset();
    }

    // ==================== HELPERS ====================

    /**
     * Configura los event listeners para interacciones con reservas
     */
    static configurarEventosReservas() {
        // Los event listeners se agregan con onclick directo en los botones
    }

    /**
     * Obtiene el estado readable en español
     * @param {string} estado - Estado
     * @returns {string}
     */
    static getEstadoTexto(estado) {
        const textos = {
            pendiente: 'Pendiente de confirmación',
            confirmada: 'Confirmada',
            cancelada: 'Cancelada'
        };
        return textos[estado] || estado;
    }
}

// Exportar como objeto global
window.UI = UIManager;
