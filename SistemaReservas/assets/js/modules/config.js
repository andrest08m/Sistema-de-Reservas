/**
 * MÓDULO DE CONFIGURACIÓN
 * Define constantes y configuraciones globales del sistema
 */

const CONFIG = {
    // Claves de localStorage
    STORAGE_KEYS: {
        USERS: 'sys_users',
        RESERVAS: 'sys_reservas',
        CURRENT_USER: 'sys_current_user',
        SESSIONS: 'sys_sessions'
    },

    // Roles del sistema
    ROLES: {
        ADMIN: 'admin',
        OPERADOR: 'operador',
        CLIENTE: 'cliente'
    },

    // Estados de reservas
    ESTADOS: {
        PENDIENTE: 'pendiente',
        CONFIRMADA: 'confirmada',
        CANCELADA: 'cancelada'
    },

    // Tipos de servicios
    SERVICIOS: [
        { id: 'consulta', nombre: 'Consulta Médica', duracion: 30 },
        { id: 'limpieza', nombre: 'Limpieza Dental', duracion: 45 },
        { id: 'radiografia', nombre: 'Radiografía', duracion: 20 },
        { id: 'tratamiento', nombre: 'Tratamiento', duracion: 60 }
    ],

    // Horas disponibles para reservas
    HORAS_DISPONIBLES: [
        '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30',
        '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00',
        '18:30', '19:00', '19:30', '20:00', '20:30'
    ],

    // Directivas de validación
    VALIDACIONES: {
        EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        PASSWORD_MIN_LENGTH: 6,
        PHONE_REGEX: /^\d{7,}$/,
        NOMBRE_MIN_LENGTH: 3
    },

    // Mensajes del sistema
    MENSAJES: {
        EXITO: {
            RESERVA_CREADA: 'Reserva creada exitosamente',
            RESERVA_ACTUALIZADA: 'Reserva actualizada exitosamente',
            RESERVA_CANCELADA: 'Reserva cancelada exitosamente',
            USUARIO_CREADO: 'Usuario creado exitosamente',
            LOGIN_EXITOSO: 'Sesión iniciada correctamente',
            REGISTRO_EXITOSO: 'Registro completado, por favor inicia sesión'
        },
        ERROR: {
            EMAIL_EXISTENTE: 'Este email ya está registrado',
            CREDENCIALES_INVALIDAS: 'Email o contraseña incorrectos',
            CAMPOS_REQUERIDOS: 'Por favor completa todos los campos requeridos',
            FECHA_INVALIDA: 'La fecha seleccionada no es válida',
            HORA_NO_DISPONIBLE: 'La hora seleccionada no está disponible',
            ACCESO_DENEGADO: 'No tienes permisos para esta acción',
            RESERVA_NO_ENCONTRADA: 'Reserva no encontrada',
            ERROR_VALIDACION: 'Por favor revisa los datos ingresados'
        }
    },

    // Colores por estado
    COLORES_ESTADO: {
        pendiente: '#ffc107',
        confirmada: '#198754',
        cancelada: '#dc3545'
    },

    // Colores por rol
    COLORES_ROL: {
        admin: '#0d6efd',
        operador: '#0dcaf0',
        cliente: '#198754'
    },

    // Datos demo iniciales
    DEMO_USERS: [
        {
            id: '1',
            nombre: 'Administrador',
            email: 'admin@app.com',
            password: 'admin123',
            teléfono: '3001000000',
            rol: 'admin',
            estado: 'activo',
            fechaCreacion: new Date().toISOString()
        },
        {
            id: '2',
            nombre: 'Operador Sistema',
            email: 'operador@app.com',
            password: 'operador123',
            teléfono: '3002000000',
            rol: 'operador',
            estado: 'activo',
            fechaCreacion: new Date().toISOString()
        },
        {
            id: '3',
            nombre: 'Cliente Test',
            email: 'cliente@app.com',
            password: 'cliente123',
            teléfono: '3003000000',
            rol: 'cliente',
            estado: 'activo',
            fechaCreacion: new Date().toISOString()
        }
    ]
};

// Exportar en ambiente no-módulo (para uso con script tags)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}
