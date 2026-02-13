/**
 * APLICACIÓN PRINCIPAL - Sistema de Reservas
 * Orquesta la lógica de negocio y la interfaz
 */

const App = {
    // ==================== INICIALIZACIÓN ====================

    /**
     * Inicia la aplicación
     */
    init() {
        console.log('🚀 Iniciando Sistema de Reservas...');

        // Verificar si hay usuario autenticado
        if (AuthManager.isAuthenticated()) {
            this.mostrarAplicacion();
        } else {
            this.mostrarLogin();
        }

        // Configurar event listeners globales
        this.configurarEventListeners();

        console.log('✓ Aplicación lista');
    },

    /**
     * Muestra la pantalla de login/registro
     */
    mostrarLogin() {
        UI.mostrarSeccionAuth();
        document.getElementById('loginForm').classList.remove('d-none');
        document.getElementById('registerForm').classList.add('d-none');
    },

    /**
     * Muestra la aplicación principal
     */
    mostrarAplicacion() {
        UI.mostrarSeccionPrincipal();
        UI.actualizarMenuPorRol();
        UI.actualizarNavbar();
        this.cargarReservas();
        
        // Ir a la sección por defecto
        if (AuthManager.isCliente()) {
            UI.mostrarSeccion('reservas');
        } else {
            UI.mostrarSeccion('reservas');
        }
    },

    // ==================== EVENT LISTENERS ====================

    /**
     * Configura todos los event listeners
     */
    configurarEventListeners() {
        // --- AUTENTICACIÓN ---
        document.getElementById('loginBtn')?.addEventListener('click', () => this.handleLogin());
        document.getElementById('registerBtn')?.addEventListener('click', () => this.handleRegister());
        document.getElementById('toRegisterBtn')?.addEventListener('click', () => UI.toggleAuthForms());
        document.getElementById('toLoginBtn')?.addEventListener('click', () => UI.toggleAuthForms());
        document.getElementById('logoutBtn')?.addEventListener('click', () => this.handleLogout());

        // --- NAVEGACIÓN ---
        document.querySelectorAll('[data-section]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.dataset.section;
                UI.mostrarSeccion(section);
                this.cargarSeccion(section);
            });
        });

        // --- RESERVAS ---
        // Usar event delegation para el botón guardar
        document.addEventListener('click', (e) => {
            console.log('📍 Click detectado en:', e.target?.id || e.target?.className);
            if (e.target?.id === 'guardarReservaBtn') {
                console.log('✅ onClick guardarReservaBtn capturado');
                e.preventDefault();
                e.stopPropagation();
                // Usar App.guardarReserva() directamente
                App.guardarReserva();
            }
        });
        
        document.getElementById('nuevaReservaForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.crearReservaRapida();
        });
        
        // Preparar modal cuando se abre para nueva reserva
        document.getElementById('reservaModal')?.addEventListener('show.bs.modal', (e) => {
            const reservaId = document.getElementById('reservaId').value;
            if (!reservaId) {
                UI.prepararModalNuevaReserva();
            }
        });

        // --- USUARIOS ---
        document.getElementById('crearUsuarioBtn')?.addEventListener('click', () => this.crearUsuario());

        // --- AGENDA ---
        document.getElementById('agendaFecha')?.addEventListener('change', (e) => {
            this.cargarAgenda(e.target.value);
        });

        // Establecer fecha de hoy en agenda
        const agendaFecha = document.getElementById('agendaFecha');
        if (agendaFecha) {
            agendaFecha.value = new Date().toISOString().split('T')[0];
        }
    },

    // ==================== AUTENTICACIÓN ====================

    /**
     * Maneja el login
     */
    handleLogin() {
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;

        try {
            if (!email || !password) {
                throw new Error(CONFIG.MENSAJES.ERROR.CAMPOS_REQUERIDOS);
            }

            const user = AuthManager.login(email, password);
            UI.mostrarExito(`¡Bienvenido ${user.nombre}!`);
            
            // Limpiar formularios
            document.getElementById('loginEmail').value = '';
            document.getElementById('loginPassword').value = '';

            // Mostrar aplicación
            setTimeout(() => this.mostrarAplicacion(), 500);
        } catch (error) {
            UI.mostrarError(error.message);
            console.error('Error en login:', error);
        }
    },

    /**
     * Maneja el registro de nuevo usuario
     */
    handleRegister() {
        const nombre = document.getElementById('regName').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const password = document.getElementById('regPassword').value;
        const teléfono = document.getElementById('regPhone').value.trim();

        try {
            if (!nombre || !email || !password || !teléfono) {
                throw new Error(CONFIG.MENSAJES.ERROR.CAMPOS_REQUERIDOS);
            }

            AuthManager.register({
                nombre,
                email,
                password,
                teléfono
            });

            UI.mostrarExito(CONFIG.MENSAJES.EXITO.REGISTRO_EXITOSO);

            // Limpiar y volver a login
            document.getElementById('registerForm').reset();
            setTimeout(() => UI.toggleAuthForms(), 500);
        } catch (error) {
            UI.mostrarError(error.message);
            console.error('Error en registro:', error);
        }
    },

    /**
     * Maneja el logout
     */
    handleLogout() {
        if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
            AuthManager.logout();
            UI.mostrarExito('Sesión cerrada correctamente');
            setTimeout(() => {
                this.mostrarLogin();
                document.getElementById('loginForm').reset();
                document.getElementById('registerForm').reset();
            }, 500);
        }
    },

    // ==================== RESERVAS ====================

    /**
     * Carga la lista de reservas
     */
    cargarReservas() {
        try {
            const reservas = Reservas.obtenerReservas();
            UI.renderizarReservas(reservas);
        } catch (error) {
            UI.mostrarError(error.message);
            console.error('Error al cargar reservas:', error);
        }
    },

    /**
     * Crea una reserva rápida desde el formulario
     */
    crearReservaRapida() {
        const form = document.getElementById('nuevaReservaForm');
        const fecha = document.getElementById('formFecha').value;
        const hora = document.getElementById('formHora').value;
        const servicio = document.getElementById('formServicio').value;
        const notas = document.getElementById('formNotas').value;

        try {
            const reserva = Reservas.crearReserva({
                fecha,
                hora,
                servicio,
                notas
            });

            UI.mostrarExito(CONFIG.MENSAJES.EXITO.RESERVA_CREADA);
            form.reset();
            this.cargarReservas();

            // Si es cliente, cambiar a vista de reservas
            if (AuthManager.isCliente()) {
                UI.mostrarSeccion('reservas');
            }
        } catch (error) {
            UI.mostrarError(error.message);
            console.error('Error al crear reserva:', error);
        }
    },

    /**
     * Abre el modal para editar una reserva
     * @param {string} reservaId - ID de la reserva
     */
    editarReserva(reservaId) {
        try {
            const reserva = Reservas.obtenerReserva(reservaId);
            if (!reserva) throw new Error(CONFIG.MENSAJES.ERROR.RESERVA_NO_ENCONTRADA);

            // Llenar el select de horas
            const horaSelect = document.getElementById('resHora');
            horaSelect.innerHTML = '<option value="">Seleccionar...</option>';
            CONFIG.HORAS_DISPONIBLES.forEach(hora => {
                const option = document.createElement('option');
                option.value = hora;
                option.textContent = hora;
                horaSelect.appendChild(option);
            });

            // Llenar el formulario modal
            document.getElementById('reservaId').value = reserva.id;
            document.getElementById('resFecha').value = reserva.fecha;
            document.getElementById('resHora').value = reserva.hora;
            document.getElementById('resServicio').value = reserva.servicio;
            document.getElementById('resNotas').value = reserva.notas;

            // Mostrar selector de estado solo si es admin u operador
            const estadoWrapper = document.getElementById('estadoWrapper');
            if (AuthManager.isAdmin() || AuthManager.isOperador()) {
                estadoWrapper.style.display = 'block';
                document.getElementById('resEstado').value = reserva.estado;
            } else {
                estadoWrapper.style.display = 'none';
            }

            document.getElementById('reservaModalTitle').textContent = 'Editar Reserva';

            // Mostrar modal
            const modal = new bootstrap.Modal(document.getElementById('reservaModal'));
            modal.show();
        } catch (error) {
            UI.mostrarError(error.message);
        }
    },

    /**
     * Guarda los cambios de una reserva (nueva o existente)
     */
    guardarReserva() {
        console.log('🔍 guardarReserva() ejecutándose...');
        
        try {
            // Capturar valores del formulario
            const reservaId = document.getElementById('reservaId')?.value?.trim();
            const fecha = document.getElementById('resFecha')?.value?.trim();
            const hora = document.getElementById('resHora')?.value?.trim();
            const servicio = document.getElementById('resServicio')?.value?.trim();
            const notas = document.getElementById('resNotas')?.value?.trim() || '';
            const estado = document.getElementById('resEstado')?.value?.trim();

            console.log('📋 Datos capturados:', { reservaId, fecha, hora, servicio, notas, estado });

            // Validación de campos requeridos
            if (!fecha) {
                throw new Error('Por favor selecciona una fecha');
            }
            if (!hora) {
                throw new Error('Por favor selecciona una hora');
            }
            if (!servicio) {
                throw new Error('Por favor selecciona un servicio');
            }

            console.log('✅ Validación básica pasada');

            // Si reservaId está vacío es una NUEVA reserva
            if (!reservaId) {
                console.log('📝 Creando NUEVA reserva...');
                const reserva = Reservas.crearReserva({
                    fecha,
                    hora,
                    servicio,
                    notas
                });
                console.log('✅ Reserva creada exitosamente:', reserva);
                UI.mostrarExito(CONFIG.MENSAJES.EXITO.RESERVA_CREADA);
            } else {
                // Si existe ID es una EDICIÓN
                console.log('📝 Editando reserva existente:', reservaId);
                const updates = {
                    fecha,
                    hora,
                    servicio,
                    notas
                };

                // Agregar estado si el usuario tiene permisos
                if (estado && (AuthManager.isAdmin() || AuthManager.isOperador())) {
                    updates.estado = estado;
                    console.log('📝 Actualizando estado a:', estado);
                }

                Reservas.actualizarReserva(reservaId, updates);
                console.log('✅ Reserva actualizada exitosamente');
                UI.mostrarExito(CONFIG.MENSAJES.EXITO.RESERVA_ACTUALIZADA);
            }

            // Cerrar modal y recargar
            console.log('🔄 Cerrando modal y recargando reservas...');
            const modalElement = document.getElementById('reservaModal');
            const modalInstance = bootstrap.Modal.getInstance(modalElement);
            if (modalInstance) {
                modalInstance.hide();
            }
            
            // Usar App.cargarReservas() para mantener contexto
            setTimeout(() => {
                App.cargarReservas();
            }, 500);
            
        } catch (error) {
            console.error('❌ Error al guardar reserva:', error.message);
            console.error('Stack:', error.stack);
            UI.mostrarError(error.message || 'Error desconocido al guardar la reserva');
        }
    },

    /**
     * Confirma una reserva
     * @param {string} reservaId - ID de la reserva
     */
    confirmarReserva(reservaId) {
        try {
            Reservas.confirmarReserva(reservaId);
            UI.mostrarExito('Reserva confirmada exitosamente');
            this.cargarReservas();
            
            // Recargar la sección actual
            const seccionActiva = document.querySelector('.section-content:not(.d-none)');
            if (seccionActiva?.id.includes('agenda')) {
                const fecha = document.getElementById('agendaFecha').value;
                this.cargarAgenda(fecha);
            }
        } catch (error) {
            UI.mostrarError(error.message);
        }
    },

    /**
     * Cancela una reserva
     * @param {string} reservaId - ID de la reserva
     */
    cancelarReserva(reservaId) {
        if (confirm('¿Estás seguro de que deseas cancelar esta reserva?')) {
            try {
                Reservas.cancelarReserva(reservaId);
                UI.mostrarExito(CONFIG.MENSAJES.EXITO.RESERVA_CANCELADA);
                this.cargarReservas();
            } catch (error) {
                UI.mostrarError(error.message);
            }
        }
    },

    /**
     * Elimina una reserva
     * @param {string} reservaId - ID de la reserva
     */
    eliminarReserva(reservaId) {
        if (confirm('¿Estás seguro de que deseas eliminar esta reserva? Esta acción no se puede deshacer.')) {
            try {
                Reservas.eliminarReserva(reservaId);
                UI.mostrarExito('Reserva eliminada exitosamente');
                this.cargarReservas();
            } catch (error) {
                UI.mostrarError(error.message);
            }
        }
    },

    // ==================== SECCIONES ====================

    /**
     * Carga el contenido de una sección específica
     * @param {string} sectionId - ID de la sección
     */
    cargarSeccion(sectionId) {
        switch (sectionId) {
            case 'reservas':
                this.cargarReservas();
                break;
            case 'allReservas':
                this.cargarTodasLasReservas();
                break;
            case 'estadisticas':
                UI.renderizarEstadisticas();
                break;
            case 'usuarios':
                this.cargarUsuarios();
                break;
            case 'agenda':
                const fecha = new Date().toISOString().split('T')[0];
                document.getElementById('agendaFecha').value = fecha;
                this.cargarAgenda(fecha);
                break;
            case 'porConfirmar':
                this.cargarPorConfirmar();
                break;
            case 'historial':
                this.cargarHistorial();
                break;
            case 'nuevaReserva':
                // La sección ya está lista para el formulario
                break;
        }
    },

    /**
     * Carga todas las reservas (Admin)
     */
    cargarTodasLasReservas() {
        try {
            const reservas = StorageManager.getAllReservas();
            UI.renderizarTablaReservas(reservas);
        } catch (error) {
            UI.mostrarError(error.message);
        }
    },

    /**
     * Carga la agenda diaria (Operador)
     * @param {string} fecha - Fecha en formato YYYY-MM-DD
     */
    cargarAgenda(fecha) {
        try {
            const reservas = Reservas.obtenerAgenda(fecha);
            UI.renderizarAgenda(reservas, fecha);
        } catch (error) {
            UI.mostrarError(error.message);
        }
    },

    /**
     * Carga reservas por confirmar (Operador)
     */
    cargarPorConfirmar() {
        try {
            const reservas = Reservas.obtenerReservasPorEstado(CONFIG.ESTADOS.PENDIENTE);
            const container = document.getElementById('porConfirmarContainer');
            
            if (reservas.length === 0) {
                container.innerHTML = `
                    <div class="col-12">
                        <div class="alert alert-info">No hay reservas pendientes de confirmar</div>
                    </div>
                `;
                return;
            }

            UI.renderizarReservas(reservas, 'porConfirmarContainer');
        } catch (error) {
            UI.mostrarError(error.message);
        }
    },

    /**
     * Carga el historial de un cliente
     */
    cargarHistorial() {
        try {
            const user = AuthManager.getCurrentUser();
            if (!user) throw new Error('Usuario no autenticado');

            const reservas = Reservas.obtenerHistorico(user.id);
            UI.renderizarHistorial(reservas);
        } catch (error) {
            UI.mostrarError(error.message);
        }
    },

    // ==================== USUARIOS ====================

    /**
     * Carga la lista de usuarios (Admin)
     */
    cargarUsuarios() {
        try {
            const usuarios = StorageManager.getAllUsers();
            UI.renderizarTablaUsuarios(usuarios);
        } catch (error) {
            UI.mostrarError(error.message);
        }
    },

    /**
     * Crea un nuevo usuario
     */
    crearUsuario() {
        const nombre = document.getElementById('nuevoNombre').value.trim();
        const email = document.getElementById('nuevoEmail').value.trim();
        const password = document.getElementById('nuevoPassword').value;
        const rol = document.getElementById('nuevoRol').value;

        try {
            if (!nombre || !email || !password || !rol) {
                throw new Error(CONFIG.MENSAJES.ERROR.CAMPOS_REQUERIDOS);
            }

            const usuario = StorageManager.createUser({
                nombre,
                email,
                password,
                teléfono: '',
                rol
            });

            UI.mostrarExito(CONFIG.MENSAJES.EXITO.USUARIO_CREADO);
            document.getElementById('nuevoUsuarioForm').reset();
            bootstrap.Modal.getInstance(document.getElementById('nuevoUsuarioModal')).hide();
            this.cargarUsuarios();
        } catch (error) {
            UI.mostrarError(error.message);
            console.error('Error al crear usuario:', error);
        }
    },

    /**
     * Edita un usuario
     * @param {string} userId - ID del usuario
     */
    editarUsuario(userId) {
        try {
            const usuario = StorageManager.getUserById(userId);
            if (!usuario) throw new Error('Usuario no encontrado');

            const nuevoRol = prompt(`Nuevo rol para ${usuario.nombre}:`, usuario.rol);
            if (nuevoRol) {
                StorageManager.updateUser(userId, { rol: nuevoRol });
                UI.mostrarExito('Usuario actualizado');
                this.cargarUsuarios();
            }
        } catch (error) {
            UI.mostrarError(error.message);
        }
    },

    /**
     * Elimina un usuario
     * @param {string} userId - ID del usuario
     */
    eliminarUsuario(userId) {
        if (confirm('¿Estás seguro de que deseas eliminar este usuario?')) {
            try {
                StorageManager.deleteUser(userId);
                UI.mostrarExito('Usuario eliminado');
                this.cargarUsuarios();
            } catch (error) {
                UI.mostrarError(error.message);
            }
        }
    }
};

// ==================== INICIALIZACIÓN AL CARGAR ====================
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});

// Exportar como global
window.App = App;
