/**
 * MÓDULO DE RESERVAS
 * Lógica de negocio para CRUD de reservas y validaciones
 */

class ReservasManager {
    // ==================== VALIDACIONES ====================

    /**
     * Valida los datos necesarios para crear una reserva
     * @param {Object} data - Datos a validar
     * @throws {Error} Si los datos no son válidos
     */
    static validarDatosReserva(data) {
        // Validar campos requeridos
        if (!data.fecha || !data.hora || !data.servicio) {
            throw new Error(CONFIG.MENSAJES.ERROR.CAMPOS_REQUERIDOS);
        }

        // Validar formato de fecha
        if (!this.validarFecha(data.fecha)) {
            throw new Error(CONFIG.MENSAJES.ERROR.FECHA_INVALIDA);
        }

        // Validar que la fecha no sea en el pasado
        if (this.esEnPasado(data.fecha)) {
            throw new Error('No puedes crear reservas en fechas pasadas');
        }

        // Validar que la hora esté disponible
        if (!CONFIG.HORAS_DISPONIBLES.includes(data.hora)) {
            throw new Error(CONFIG.MENSAJES.ERROR.HORA_NO_DISPONIBLE);
        }

        // Validar que el servicio exista
        if (!CONFIG.SERVICIOS.find(s => s.id === data.servicio)) {
            throw new Error('Servicio no válido');
        }
    }

    /**
     * Valida si una fecha es válida
     * @param {string} fecha - Fecha en formato YYYY-MM-DD
     * @returns {boolean}
     */
    static validarFecha(fecha) {
        const regex = /^\d{4}-\d{2}-\d{2}$/;
        if (!regex.test(fecha)) return false;

        const date = new Date(fecha + 'T00:00:00');
        return date instanceof Date && !isNaN(date);
    }

    /**
     * Verifica si una fecha está en el pasado
     * @param {string} fecha - Fecha en formato YYYY-MM-DD
     * @returns {boolean}
     */
    static esEnPasado(fecha) {
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);

        const date = new Date(fecha + 'T00:00:00');
        return date < hoy;
    }

    /**
     * Verifica si una hora está disponible para una fecha y servicio específico
     * @param {string} fecha - Fecha en formato YYYY-MM-DD
     * @param {string} hora - Hora en formato HH:mm
     * @param {string} servicio - ID del servicio
     * @returns {boolean}
     */
    static esHoraDisponible(fecha, hora, servicio) {
        const reservasEnFecha = StorageManager.getReservasByFecha(fecha);
        
        // Filtrar solo reservas confirmadas o pendientes
        const reservasActivas = reservasEnFecha.filter(r => 
            r.estado !== CONFIG.ESTADOS.CANCELADA && 
            r.servicio === servicio
        );

        // Si no hay reservas, la hora está disponible
        if (reservasActivas.length === 0) return true;

        // Verificar que no haya conflicto de horario
        const horaDate = this.parseHora(hora);
        
        for (const reserva of reservasActivas) {
            const reservaHora = this.parseHora(reserva.hora);
            const servicioDuracion = CONFIG.SERVICIOS.find(s => s.id === servicio)?.duracion || 30;

            // Calcular ventanas de tiempo
            const reservaFin = new Date(reservaHora.getTime() + servicioDuracion * 60000);
            const nuevaFin = new Date(horaDate.getTime() + servicioDuracion * 60000);

            // Verificar si hay solapamiento
            if (horaDate < reservaFin && nuevaFin > reservaHora) {
                return false;
            }
        }

        return true;
    }

    /**
     * Convierte una hora en formato HH:mm a objeto Date
     * @param {string} hora - Hora en formato HH:mm
     * @returns {Date}
     */
    static parseHora(hora) {
        const [horas, minutos] = hora.split(':');
        const date = new Date();
        date.setHours(parseInt(horas), parseInt(minutos), 0, 0);
        return date;
    }

    // ==================== CRUD OPERACIONES ====================

    /**
     * Crea una nueva reserva
     * @param {Object} data - Datos de la reserva
     * @returns {Object} Reserva creada
     * @throws {Error} Si hay errores de validación
     */
    static crearReserva(data) {
        // Validar datos
        this.validarDatosReserva(data);

        // Validar disponibilidad de hora
        if (!this.esHoraDisponible(data.fecha, data.hora, data.servicio)) {
            throw new Error('La hora seleccionada no está disponible para este servicio');
        }

        // Obtener usuario actual
        const user = AuthManager.getCurrentUser();
        if (!user) {
            throw new Error('Usuario no autenticado');
        }

        // Crear reserva
        const reserva = StorageManager.createReserva({
            clienteId: user.id,
            fecha: data.fecha,
            hora: data.hora,
            servicio: data.servicio,
            notas: data.notas || ''
        });

        console.log(`✓ Reserva creada: ${reserva.id}`);
        return reserva;
    }

    /**
     * Obtiene una reserva por ID
     * @param {string} reservaId - ID de la reserva
     * @returns {Object|null} Reserva o null
     */
    static obtenerReserva(reservaId) {
        const reserva = StorageManager.getReservaById(reservaId);

        if (reserva && !AuthManager.canViewReserva(reserva)) {
            throw new Error(CONFIG.MENSAJES.ERROR.ACCESO_DENEGADO);
        }

        return reserva;
    }

    /**
     * Obtiene todas las reservas accesibles para el usuario actual
     * @returns {Array} Array de reservas
     */
    static obtenerReservas() {
        const user = AuthManager.getCurrentUser();
        if (!user) return [];

        let reservas = [];

        if (AuthManager.isAdmin() || AuthManager.isOperador()) {
            // Admin y operador ven todas
            reservas = StorageManager.getAllReservas();
        } else if (AuthManager.isCliente()) {
            // Cliente solo ve las suyas
            reservas = StorageManager.getReservasByClienteId(user.id);
        }

        return reservas.sort((a, b) => new Date(b.fechaCreacion) - new Date(a.fechaCreacion));
    }

    /**
     * Actualiza una reserva
     * @param {string} reservaId - ID de la reserva
     * @param {Object} updates - Campos a actualizar
     * @returns {Object} Reserva actualizada
     * @throws {Error} Si hay errores de validación o permisos
     */
    static actualizarReserva(reservaId, updates) {
        const reserva = StorageManager.getReservaById(reservaId);

        if (!reserva) {
            throw new Error(CONFIG.MENSAJES.ERROR.RESERVA_NO_ENCONTRADA);
        }

        if (!AuthManager.canEditReserva(reserva)) {
            throw new Error(CONFIG.MENSAJES.ERROR.ACCESO_DENEGADO);
        }

        // Validar nuevos datos si se proporcionan
        if (updates.fecha || updates.hora || updates.servicio) {
            const nuevosFecha = updates.fecha || reserva.fecha;
            const nuevaHora = updates.hora || reserva.hora;
            const nuevoServicio = updates.servicio || reserva.servicio;

            this.validarDatosReserva({
                fecha: nuevosFecha,
                hora: nuevaHora,
                servicio: nuevoServicio
            });

            // Verificar disponibilidad (excluyendo la reserva actual)
            const reservasEnFecha = StorageManager.getReservasByFecha(nuevosFecha)
                .filter(r => r.id !== reservaId);

            if (reservasEnFecha.length > 0 && !this.esHoraDisponible(nuevosFecha, nuevaHora, nuevoServicio)) {
                throw new Error('La hora seleccionada no está disponible');
            }
        }

        const reservaActualizada = StorageManager.updateReserva(reservaId, updates);
        console.log(`✓ Reserva actualizada: ${reservaId}`);
        return reservaActualizada;
    }

    /**
     * Cambia el estado de una reserva
     * @param {string} reservaId - ID de la reserva
     * @param {string} nuevoEstado - Nuevo estado
     * @returns {Object} Reserva actualizada
     * @throws {Error} Si el estado no es válido o no hay permisos
     */
    static cambiarEstadoReserva(reservaId, nuevoEstado) {
        const reserva = StorageManager.getReservaById(reservaId);

        if (!reserva) {
            throw new Error(CONFIG.MENSAJES.ERROR.RESERVA_NO_ENCONTRADA);
        }

        // Validar que el nuevo estado sea válido
        if (!Object.values(CONFIG.ESTADOS).includes(nuevoEstado)) {
            throw new Error('Estado no válido');
        }

        // Validar permisos según el tipo de cambio
        if (nuevoEstado === CONFIG.ESTADOS.CONFIRMADA) {
            if (!AuthManager.canConfirmReserva(reserva)) {
                throw new Error(CONFIG.MENSAJES.ERROR.ACCESO_DENEGADO);
            }
        } else if (nuevoEstado === CONFIG.ESTADOS.CANCELADA) {
            if (!AuthManager.canCancelReserva(reserva)) {
                throw new Error(CONFIG.MENSAJES.ERROR.ACCESO_DENEGADO);
            }
        } else if (!AuthManager.isAdmin() && !AuthManager.isOperador()) {
            throw new Error(CONFIG.MENSAJES.ERROR.ACCESO_DENEGADO);
        }

        const reservaActualizada = StorageManager.updateReserva(reservaId, {
            estado: nuevoEstado
        });

        console.log(`✓ Reserva ${reservaId} cambió estado a: ${nuevoEstado}`);
        return reservaActualizada;
    }

    /**
     * Cancela una reserva
     * @param {string} reservaId - ID de la reserva
     * @param {string} motivo - Motivo de la cancelación (opcional)
     * @returns {Object} Reserva cancelada
     */
    static cancelarReserva(reservaId, motivo = '') {
        return this.cambiarEstadoReserva(reservaId, CONFIG.ESTADOS.CANCELADA);
    }

    /**
     * Confirma una reserva
     * @param {string} reservaId - ID de la reserva
     * @returns {Object} Reserva confirmada
     */
    static confirmarReserva(reservaId) {
        return this.cambiarEstadoReserva(reservaId, CONFIG.ESTADOS.CONFIRMADA);
    }

    /**
     * Elimina una reserva
     * @param {string} reservaId - ID de la reserva
     * @throws {Error} Si no hay permisos
     */
    static eliminarReserva(reservaId) {
        const reserva = StorageManager.getReservaById(reservaId);

        if (!reserva) {
            throw new Error(CONFIG.MENSAJES.ERROR.RESERVA_NO_ENCONTRADA);
        }

        if (!AuthManager.canDeleteReserva(reserva)) {
            throw new Error(CONFIG.MENSAJES.ERROR.ACCESO_DENEGADO);
        }

        StorageManager.deleteReserva(reservaId);
        console.log(`✓ Reserva eliminada: ${reservaId}`);
    }

    // ==================== BÚSQUEDAS Y FILTROS ====================

    /**
     * Obtiene reservas por estado
     * @param {string} estado - Estado a filtrar
     * @returns {Array} Reservas filtradas
     */
    static obtenerReservasPorEstado(estado) {
        let reservas = this.obtenerReservas();
        return reservas.filter(r => r.estado === estado);
    }

    /**
     * Obtiene reservas por fecha
     * @param {string} fecha - Fecha en formato YYYY-MM-DD
     * @returns {Array} Reservas de esa fecha
     */
    static obtenerReservasPorFecha(fecha) {
        let reservas = this.obtenerReservas();
        return reservas.filter(r => r.fecha === fecha);
    }

    /**
     * Obtiene la agenda de un día
     * @param {string} fecha - Fecha en formato YYYY-MM-DD
     * @returns {Array} Reservas ordenadas por hora
     */
    static obtenerAgenda(fecha) {
        const reservas = StorageManager.getReservasByFecha(fecha);
        return reservas
            .filter(r => r.estado !== CONFIG.ESTADOS.CANCELADA)
            .sort((a, b) => a.hora.localeCompare(b.hora));
    }

    /**
     * Obtiene estadísticas de reservas
     * @returns {Object} Estadísticas
     */
    static obtenerEstadisticas() {
        return StorageManager.getEstadisticas();
    }

    /**
     * Obtiene el nombre del servicio por ID
     * @param {string} servicioId - ID del servicio
     * @returns {string} Nombre del servicio
     */
    static obtenerNombreServicio(servicioId) {
        const servicio = CONFIG.SERVICIOS.find(s => s.id === servicioId);
        return servicio ? servicio.nombre : 'Desconocido';
    }

    /**
     * Obtiene el color del estado
     * @param {string} estado - Estado
     * @returns {string} Código de color
     */
    static obtenerColorEstado(estado) {
        return CONFIG.COLORES_ESTADO[estado] || '#6c757d';
    }

    /**
     * Obtiene historial de reservas de un usuario
     * @param {string} userId - ID del usuario
     * @returns {Array} Historial filtrado
     */
    static obtenerHistorico(userId) {
        const reservas = StorageManager.getReservasByClienteId(userId);
        return reservas.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
    }
}

// Exportar como objeto global
window.Reservas = ReservasManager;
window.ReservasManager = ReservasManager;
