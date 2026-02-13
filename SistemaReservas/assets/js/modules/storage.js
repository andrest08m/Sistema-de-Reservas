/**
 * MÓDULO DE ALMACENAMIENTO (Storage)
 * Gestiona todas las operaciones de persistencia en localStorage
 */

class StorageManager {
    /**
     * Inicializa el almacenamiento con datos demo si es necesario
     */
    static init() {
        // Verificar si ya existen datos
        if (!localStorage.getItem(CONFIG.STORAGE_KEYS.USERS)) {
            // Crear usuarios demo
            const usuarios = CONFIG.DEMO_USERS;
            localStorage.setItem(CONFIG.STORAGE_KEYS.USERS, JSON.stringify(usuarios));
            console.log('✓ Usuarios demo inicializados');
        }

        // Inicializar reservas si no existen
        if (!localStorage.getItem(CONFIG.STORAGE_KEYS.RESERVAS)) {
            localStorage.setItem(CONFIG.STORAGE_KEYS.RESERVAS, JSON.stringify([]));
            console.log('✓ Reservas inicializadas');
        }
    }

    // ==================== OPERACIONES GENERALES ====================

    /**
     * Guarda un item en localStorage
     * @param {string} key - Clave del item
     * @param {*} data - Datos a guardar
     */
    static setItem(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            console.log(`✓ Guardado: ${key}`);
            return true;
        } catch (error) {
            console.error(`✗ Error al guardar ${key}:`, error);
            return false;
        }
    }

    /**
     * Obtiene un item de localStorage
     * @param {string} key - Clave del item
     * @returns {*} Datos deserializados o null
     */
    static getItem(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error(`✗ Error al obtener ${key}:`, error);
            return null;
        }
    }

    /**
     * Elimina un item de localStorage
     * @param {string} key - Clave del item
     */
    static removeItem(key) {
        try {
            localStorage.removeItem(key);
            console.log(`✓ Eliminado: ${key}`);
            return true;
        } catch (error) {
            console.error(`✗ Error al eliminar ${key}:`, error);
            return false;
        }
    }

    /**
     * Limpia todo el localStorage
     */
    static clear() {
        try {
            localStorage.clear();
            console.log('✓ localStorage limpiado');
            return true;
        } catch (error) {
            console.error('✗ Error al limpiar localStorage:', error);
            return false;
        }
    }

    // ==================== OPERACIONES DE USUARIOS ====================

    /**
     * Obtiene todos los usuarios
     * @returns {Array} Array de usuarios
     */
    static getAllUsers() {
        const users = this.getItem(CONFIG.STORAGE_KEYS.USERS) || [];
        return Array.isArray(users) ? users : [];
    }

    /**
     * Obtiene un usuario por ID
     * @param {string} userId - ID del usuario
     * @returns {Object|null} Usuario o null
     */
    static getUserById(userId) {
        const users = this.getAllUsers();
        return users.find(u => u.id === userId) || null;
    }

    /**
     * Obtiene un usuario por email
     * @param {string} email - Email del usuario
     * @returns {Object|null} Usuario o null
     */
    static getUserByEmail(email) {
        const users = this.getAllUsers();
        return users.find(u => u.email === email.toLowerCase()) || null;
    }

    /**
     * Crea un nuevo usuario
     * @param {Object} userData - Datos del usuario
     * @returns {Object} Usuario creado con ID
     */
    static createUser(userData) {
        // Validar que no exista otro usuario con el mismo email
        if (this.getUserByEmail(userData.email)) {
            throw new Error(CONFIG.MENSAJES.ERROR.EMAIL_EXISTENTE);
        }

        const users = this.getAllUsers();
        const newUser = {
            id: Date.now().toString(),
            nombre: userData.nombre,
            email: userData.email.toLowerCase(),
            password: userData.password, // En producción, esto debe estar hasheado
            teléfono: userData.teléfono || '',
            rol: userData.rol || CONFIG.ROLES.CLIENTE,
            estado: 'activo',
            fechaCreacion: new Date().toISOString()
        };

        users.push(newUser);
        this.setItem(CONFIG.STORAGE_KEYS.USERS, users);
        return newUser;
    }

    /**
     * Actualiza un usuario
     * @param {string} userId - ID del usuario
     * @param {Object} updates - Campos a actualizar
     * @returns {Object} Usuario actualizado
     */
    static updateUser(userId, updates) {
        const users = this.getAllUsers();
        const userIndex = users.findIndex(u => u.id === userId);

        if (userIndex === -1) {
            throw new Error('Usuario no encontrado');
        }

        // No permitir cambiar email a uno que ya existe
        if (updates.email && updates.email !== users[userIndex].email) {
            if (this.getUserByEmail(updates.email)) {
                throw new Error(CONFIG.MENSAJES.ERROR.EMAIL_EXISTENTE);
            }
        }

        users[userIndex] = {
            ...users[userIndex],
            ...updates,
            id: users[userIndex].id, // No permitir cambiar el ID
            fechaCreacion: users[userIndex].fechaCreacion // No permitir cambiar fecha de creación
        };

        this.setItem(CONFIG.STORAGE_KEYS.USERS, users);
        return users[userIndex];
    }

    /**
     * Elimina un usuario
     * @param {string} userId - ID del usuario
     */
    static deleteUser(userId) {
        const users = this.getAllUsers();
        const filteredUsers = users.filter(u => u.id !== userId);
        this.setItem(CONFIG.STORAGE_KEYS.USERS, filteredUsers);
    }

    // ==================== OPERACIONES DE RESERVAS ====================

    /**
     * Obtiene todas las reservas
     * @returns {Array} Array de reservas
     */
    static getAllReservas() {
        const reservas = this.getItem(CONFIG.STORAGE_KEYS.RESERVAS) || [];
        return Array.isArray(reservas) ? reservas : [];
    }

    /**
     * Obtiene una reserva por ID
     * @param {string} reservaId - ID de la reserva
     * @returns {Object|null} Reserva o null
     */
    static getReservaById(reservaId) {
        const reservas = this.getAllReservas();
        return reservas.find(r => r.id === reservaId) || null;
    }

    /**
     * Obtiene reservas de un cliente
     * @param {string} clienteId - ID del cliente
     * @returns {Array} Array de reservas del cliente
     */
    static getReservasByClienteId(clienteId) {
        const reservas = this.getAllReservas();
        return reservas.filter(r => r.clienteId === clienteId);
    }

    /**
     * Obtiene reservas por fecha
     * @param {string} fecha - Fecha en formato YYYY-MM-DD
     * @returns {Array} Array de reservas para esa fecha
     */
    static getReservasByFecha(fecha) {
        const reservas = this.getAllReservas();
        return reservas.filter(r => r.fecha === fecha);
    }

    /**
     * Obtiene reservas por estado
     * @param {string} estado - Estado de la reserva
     * @returns {Array} Array de reservas con ese estado
     */
    static getReservasByEstado(estado) {
        const reservas = this.getAllReservas();
        return reservas.filter(r => r.estado === estado);
    }

    /**
     * Crea una nueva reserva
     * @param {Object} reservaData - Datos de la reserva
     * @returns {Object} Reserva creada
     */
    static createReserva(reservaData) {
        const reservas = this.getAllReservas();
        const newReserva = {
            id: Date.now().toString(),
            clienteId: reservaData.clienteId,
            fecha: reservaData.fecha,
            hora: reservaData.hora,
            servicio: reservaData.servicio,
            notas: reservaData.notas || '',
            estado: CONFIG.ESTADOS.PENDIENTE,
            fechaCreacion: new Date().toISOString(),
            ultimaModificacion: new Date().toISOString()
        };

        reservas.push(newReserva);
        this.setItem(CONFIG.STORAGE_KEYS.RESERVAS, reservas);
        return newReserva;
    }

    /**
     * Actualiza una reserva
     * @param {string} reservaId - ID de la reserva
     * @param {Object} updates - Campos a actualizar
     * @returns {Object} Reserva actualizada
     */
    static updateReserva(reservaId, updates) {
        const reservas = this.getAllReservas();
        const reservaIndex = reservas.findIndex(r => r.id === reservaId);

        if (reservaIndex === -1) {
            throw new Error(CONFIG.MENSAJES.ERROR.RESERVA_NO_ENCONTRADA);
        }

        reservas[reservaIndex] = {
            ...reservas[reservaIndex],
            ...updates,
            id: reservas[reservaIndex].id, // No permitir cambiar el ID
            clienteId: reservas[reservaIndex].clienteId, // No permitir cambiar cliente
            fechaCreacion: reservas[reservaIndex].fechaCreacion, // No permitir cambiar fecha de creación
            ultimaModificacion: new Date().toISOString()
        };

        this.setItem(CONFIG.STORAGE_KEYS.RESERVAS, reservas);
        return reservas[reservaIndex];
    }

    /**
     * Elimina una reserva
     * @param {string} reservaId - ID de la reserva
     */
    static deleteReserva(reservaId) {
        const reservas = this.getAllReservas();
        const filteredReservas = reservas.filter(r => r.id !== reservaId);
        this.setItem(CONFIG.STORAGE_KEYS.RESERVAS, filteredReservas);
    }

    /**
     * Obtiene estadísticas del sistema
     * @returns {Object} Objeto con estadísticas
     */
    static getEstadisticas() {
        const reservas = this.getAllReservas();
        const usuarios = this.getAllUsers();

        return {
            totalReservas: reservas.length,
            reservasPendientes: reservas.filter(r => r.estado === CONFIG.ESTADOS.PENDIENTE).length,
            reservasConfirmadas: reservas.filter(r => r.estado === CONFIG.ESTADOS.CONFIRMADA).length,
            reservasCanceladas: reservas.filter(r => r.estado === CONFIG.ESTADOS.CANCELADA).length,
            totalUsuarios: usuarios.length,
            totalClientes: usuarios.filter(u => u.rol === CONFIG.ROLES.CLIENTE).length,
            totalOperadores: usuarios.filter(u => u.rol === CONFIG.ROLES.OPERADOR).length,
            totalAdmins: usuarios.filter(u => u.rol === CONFIG.ROLES.ADMIN).length
        };
    }

    // ==================== OPERACIONES DE SESIÓN ====================

    /**
     * Establece el usuario actual
     * @param {Object} user - Objeto del usuario
     */
    static setCurrentUser(user) {
        this.setItem(CONFIG.STORAGE_KEYS.CURRENT_USER, user);
    }

    /**
     * Obtiene el usuario actual
     * @returns {Object|null} Usuario actual o null
     */
    static getCurrentUser() {
        return this.getItem(CONFIG.STORAGE_KEYS.CURRENT_USER);
    }

    /**
     * Limpia el usuario actual
     */
    static clearCurrentUser() {
        this.removeItem(CONFIG.STORAGE_KEYS.CURRENT_USER);
    }
}

// Inicializar almacenamiento al cargar
// Inicializar StorageManager
StorageManager.init();

// Exportar como global
window.StorageManager = StorageManager;
