/**
 * MÓDULO DE AUTENTICACIÓN
 * Gestiona login, registro y validación de roles
 */

class AuthManager {
    /**
     * Constructor privado para patrón Singleton
     */
    constructor() {
        this.currentUser = StorageManager.getCurrentUser();
    }

    // ==================== AUTENTICACIÓN ====================

    /**
     * Intenta iniciar sesión con email y contraseña
     * @param {string} email - Email del usuario
     * @param {string} password - Contraseña
     * @returns {Object} Usuario autenticado
     * @throws {Error} Si las credenciales son inválidas
     */
    static login(email, password) {
        // Validar que los campos no estén vacíos
        if (!email || !password) {
            throw new Error(CONFIG.MENSAJES.ERROR.CAMPOS_REQUERIDOS);
        }

        // Buscar usuario por email
        const user = StorageManager.getUserByEmail(email);

        if (!user) {
            throw new Error(CONFIG.MENSAJES.ERROR.CREDENCIALES_INVALIDAS);
        }

        // Validar contraseña (en producción, usar bcrypt)
        if (user.password !== password) {
            throw new Error(CONFIG.MENSAJES.ERROR.CREDENCIALES_INVALIDAS);
        }

        // Validar que el usuario esté activo
        if (user.estado !== 'activo') {
            throw new Error('Usuario desactivado. Contacta al administrador.');
        }

        // Guardar usuario como actual
        StorageManager.setCurrentUser(user);
        console.log(`✓ Usuario autenticado: ${user.email} (${user.rol})`);
        return user;
    }

    /**
     * Registra un nuevo usuario
     * @param {Object} userData - Datos del usuario
     * @returns {Object} Usuario registrado
     * @throws {Error} Si los datos son inválidos
     */
    static register(userData) {
        // Validar campos requeridos
        if (!userData.nombre || !userData.email || !userData.password || !userData.teléfono) {
            throw new Error(CONFIG.MENSAJES.ERROR.CAMPOS_REQUERIDOS);
        }

        // Validar nombre
        if (userData.nombre.trim().length < CONFIG.VALIDACIONES.NOMBRE_MIN_LENGTH) {
            throw new Error(`El nombre debe tener al menos ${CONFIG.VALIDACIONES.NOMBRE_MIN_LENGTH} caracteres`);
        }

        // Validar email
        if (!CONFIG.VALIDACIONES.EMAIL_REGEX.test(userData.email)) {
            throw new Error('El email ingresado no es válido');
        }

        // Validar contraseña
        if (userData.password.length < CONFIG.VALIDACIONES.PASSWORD_MIN_LENGTH) {
            throw new Error(`La contraseña debe tener al menos ${CONFIG.VALIDACIONES.PASSWORD_MIN_LENGTH} caracteres`);
        }

        // Validar teléfono
        if (!CONFIG.VALIDACIONES.PHONE_REGEX.test(userData.teléfono.replace(/\D/g, ''))) {
            throw new Error('El teléfono debe tener al menos 7 dígitos');
        }

        // Crear usuario
        const newUser = StorageManager.createUser({
            nombre: userData.nombre.trim(),
            email: userData.email.toLowerCase(),
            password: userData.password, // En producción, usar bcrypt
            teléfono: userData.teléfono,
            rol: CONFIG.ROLES.CLIENTE
        });

        console.log(`✓ Usuario registrado: ${newUser.email}`);
        return newUser;
    }

    /**
     * Cierra la sesión actual
     */
    static logout() {
        const currentUser = StorageManager.getCurrentUser();
        StorageManager.clearCurrentUser();
        console.log(`✓ Sesión cerrada: ${currentUser?.email || 'desconocido'}`);
    }

    /**
     * Obtiene el usuario autenticado actual
     * @returns {Object|null} Usuario actual o null
     */
    static getCurrentUser() {
        return StorageManager.getCurrentUser();
    }

    /**
     * Verifica si hay un usuario autenticado
     * @returns {boolean} True si hay usuario autenticado
     */
    static isAuthenticated() {
        return StorageManager.getCurrentUser() !== null;
    }

    // ==================== ROLES Y PERMISOS ====================

    /**
     * Obtiene el rol del usuario actual
     * @returns {string|null} Rol del usuario o null
     */
    static getCurrentRole() {
        const user = this.getCurrentUser();
        return user ? user.rol : null;
    }

    /**
     * Verifica si el usuario actual tiene un rol específico
     * @param {string|Array} role - Rol o array de roles a verificar
     * @returns {boolean} True si el usuario tiene el rol
     */
    static hasRole(role) {
        const currentRole = this.getCurrentRole();
        if (!currentRole) return false;

        if (Array.isArray(role)) {
            return role.includes(currentRole);
        }
        return currentRole === role;
    }

    /**
     * Verifica si el usuario actual es administrador
     * @returns {boolean}
     */
    static isAdmin() {
        return this.hasRole(CONFIG.ROLES.ADMIN);
    }

    /**
     * Verifica si el usuario actual es operador
     * @returns {boolean}
     */
    static isOperador() {
        return this.hasRole(CONFIG.ROLES.OPERADOR);
    }

    /**
     * Verifica si el usuario actual es cliente
     * @returns {boolean}
     */
    static isCliente() {
        return this.hasRole(CONFIG.ROLES.CLIENTE);
    }

    // ==================== VALIDACIONES ====================

    /**
     * Valida que el usuario actual tenga permisos para ver una reserva
     * @param {Object} reserva - Reserva a validar
     * @returns {boolean} True si tiene permisos
     */
    static canViewReserva(reserva) {
        const user = this.getCurrentUser();
        if (!user) return false;

        // Admin puede ver todas
        if (this.isAdmin()) return true;

        // Operador puede ver todas
        if (this.isOperador()) return true;

        // Cliente solo puede ver sus propias
        if (this.isCliente()) {
            return reserva.clienteId === user.id;
        }

        return false;
    }

    /**
     * Valida que el usuario actual tenga permisos para editar una reserva
     * @param {Object} reserva - Reserva a validar
     * @returns {boolean} True si tiene permisos
     */
    static canEditReserva(reserva) {
        const user = this.getCurrentUser();
        if (!user) return false;

        // Admin puede editar todas
        if (this.isAdmin()) return true;

        // Operador puede editar todas
        if (this.isOperador()) return true;

        // Cliente solo puede editar sus reservas pendientes
        if (this.isCliente()) {
            return reserva.clienteId === user.id && reserva.estado === CONFIG.ESTADOS.PENDIENTE;
        }

        return false;
    }

    /**
     * Valida que el usuario actual tenga permisos para cancelar una reserva
     * @param {Object} reserva - Reserva a validar
     * @returns {boolean} True si tiene permisos
     */
    static canCancelReserva(reserva) {
        const user = this.getCurrentUser();
        if (!user) return false;

        // Admin puede cancelar todas
        if (this.isAdmin()) return true;

        // Operador puede cancelar todas
        if (this.isOperador()) return true;

        // Cliente solo puede cancelar sus reservas pendientes o confirmadas
        if (this.isCliente()) {
            return reserva.clienteId === user.id && 
                   (reserva.estado === CONFIG.ESTADOS.PENDIENTE || reserva.estado === CONFIG.ESTADOS.CONFIRMADA);
        }

        return false;
    }

    /**
     * Valida que el usuario actual tenga permisos para confirmar una reserva
     * @param {Object} reserva - Reserva a validar
     * @returns {boolean} True si tiene permisos
     */
    static canConfirmReserva(reserva) {
        const user = this.getCurrentUser();
        if (!user) return false;

        // Solo admin y operador pueden confirmar
        return (this.isAdmin() || this.isOperador()) && reserva.estado === CONFIG.ESTADOS.PENDIENTE;
    }

    /**
     * Valida que el usuario actual tenga permisos para reprogramar una reserva
     * @param {Object} reserva - Reserva a validar
     * @returns {boolean} True si tiene permisos
     */
    static canRescheduleReserva(reserva) {
        const user = this.getCurrentUser();
        if (!user) return false;

        // Admin y operador pueden reprogramar
        if (this.isAdmin() || this.isOperador()) return true;

        // Cliente solo puede reprogramar sus reservas pendientes
        if (this.isCliente()) {
            return reserva.clienteId === user.id && reserva.estado === CONFIG.ESTADOS.PENDIENTE;
        }

        return false;
    }

    /**
     * Valida que el usuario actual tenga permisos para eliminar una reserva
     * @param {Object} reserva - Reserva a validar
     * @returns {boolean} True si tiene permisos
     */
    static canDeleteReserva(reserva) {
        return this.isAdmin(); // Solo admin puede eliminar
    }
}

// Exportar como objeto singleton
window.AuthManager = AuthManager;
