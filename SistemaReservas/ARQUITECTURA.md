/**
 * GUÍA DE ARQUITECTURA Y DECISIONES DE DISEÑO
 * Explicación detallada de la estructura técnica del Sistema de Reservas
 */

/*
  ╔════════════════════════════════════════════════════════════════════╗
  ║           ARQUITECTURA DEL SISTEMA DE RESERVAS                    ║
  ║                                                                    ║
  ║  Frontend puro: HTML5 + CSS3 + JavaScript Vanilla + Bootstrap    ║
  ║  Persistencia: localStorage (sin servidor requerido)             ║
  ║  Patrón: MVC adaptado + Module Pattern + Singleton               ║
  ╚════════════════════════════════════════════════════════════════════╝
*/

// ═══════════════════════════════════════════════════════════════════
// 1. ESTRUCTURA DE CAPAS
// ═══════════════════════════════════════════════════════════════════

/*
  
  ┌─────────────────────────────────────────────────────┐
  │         PRESENTATION LAYER (UI)                     │
  │  - index.html (estructura HTML Bootstrap)           │
  │  - styles.css (estilos y diseño responsivo)         │
  │  - ui.js (renderizado dinámico)                     │
  └────┬──────────────────────────────────────────┬─────┘
       │                                          │
  ┌────▼─────────────────────────────────────────▼─────┐
  │         BUSINESS LOGIC LAYER                       │
  │  - app.js (orquestación y event listeners)         │
  │  - reservas.js (lógica de CRUD y validaciones)     │
  │  - auth.js (autenticación y autorización)          │
  └────┬──────────────────────────────────────────┬─────┘
       │                                          │
  ┌────▼─────────────────────────────────────────▼─────┐
  │         DATA LAYER                                 │
  │  - storage.js (operaciones localStorage)           │
  │  - config.js (constantes y configuración)          │
  └─────────────────────────────────────────────────────┘

*/

// ═══════════════════════════════════════════════════════════════════
// 2. FLUJO DE DATOS
// ═══════════════════════════════════════════════════════════════════

/*
  
  Ejemplo: Crear una reserva
  
  1. USUARIO (HTML)
     └─ Completa formulario y hace clic
  
  2. EVENT LISTENER (app.js)
     └─ handleCrearReserva() captura el evento
     └─ Extrae datos del DOM
  
  3. VALIDACIÓN (reservas.js)
     └─ validarDatosReserva() valida entrada
     └─ esHoraDisponible() verifica disponibilidad
  
  4. LÓGICA DE NEGOCIO (reservas.js)
     └─ crearReserva() ejecuta la lógica
     └─ verifica permisos con AuthManager
  
  5. PERSISTENCIA (storage.js)
     └─ StorageManager.createReserva()
     └─ Guarda en localStorage
  
  6. FEEDBACK (ui.js)
     └─ UI.renderizarReservas() actualiza vista
     └─ UI.mostrarExito() notifica usuario
  
  7. DOM (index.html)
     └─ Se renderiza la reserva en la interfaz

*/

// ═══════════════════════════════════════════════════════════════════
// 3. PATRONES DE DISEÑO UTILIZADOS
// ═══════════════════════════════════════════════════════════════════

/*
  
  A) MODULE PATTERN (Encapsulación)
  ──────────────────────────────────
  
  class StorageManager {
      // Métodos estáticos - no necesita instancia
      static getAllUsers() { ... }
      static createReserva() { ... }
  }
  
  Ventajas:
  - Encapsulación de funcionalidad
  - Evita contaminación del scope global
  - Fácil de probar unitariamente
  - Reutilizable

  
  B) SINGLETON PATTERN (Estado Global)
  ─────────────────────────────────────
  
  // Auth funciona como singleton
  AuthManager.getCurrentUser()  // Sin necesidad de new
  AuthManager.isAdmin()
  
  Ventajas:
  - Una única instancia de usuario loggeado
  - Acceso global consistente
  - No duplica estado


  C) OBSERVER PATTERN (Event-Driven)
  ─────────────────────────────────────
  
  document.getElementById('loginBtn').addEventListener('click', () => {
      App.handleLogin();
  });
  
  Ventajas:
  - Desacoplamiento entre componentes
  - Reactividad
  - Fácil de mantener


  D) MVC PATTERN (Separación de responsabilidades)
  ─────────────────────────────────────────────────

  MODEL (Datos):
  ├─ storage.js      → acceso a datos
  ├─ config.js       → definiciones
  └─ auth.js         → estado de usuario

  VIEW (Presentación):
  ├─ index.html      → estructura
  ├─ styles.css      → estilos
  └─ ui.js           → renderizado dinámico

  CONTROLLER (Lógica):
  ├─ app.js          → orquestación
  ├─ reservas.js     → reglas de negocio
  └─ auth.js         → autenticación

*/

// ═══════════════════════════════════════════════════════════════════
// 4. VALIDACIONES EN CAPAS
// ═══════════════════════════════════════════════════════════════════

/*
  
  CAPA 1: Validación HTML (Form Validation)
  ──────────────────────────────────────────
  <input type="email" required>
  <input type="date" required>
  
  - Primer filtro
  - UX rápida
  - No confiable para seguridad
  

  CAPA 2: Validación JavaScript (Business Logic)
  ───────────────────────────────────────────────
  validarDatosReserva() {
      // Verifica formato de email
      // Verifica rango de fechas
      // Verifica disponibilidad horaria
      // Verifica conflictos
  }
  
  - Lógica de negocio
  - Seguridad en cliente
  - Previene datos inválidos
  

  CAPA 3: Validación de Permisos (Authorization)
  ───────────────────────────────────────────────
  if (!AuthManager.canEditReserva(reserva)) {
      throw new Error("Acceso denegado");
  }
  
  - Control de acceso
  - Basado en roles
  - Protege operaciones sensibles

*/

// ═══════════════════════════════════════════════════════════════════
// 5. GESTIÓN DE ESTADO
// ═══════════════════════════════════════════════════════════════════

/*
  
  El estado en la aplicación se mantiene de dos formas:
  
  1. localStorage (Persistencia)
  ──────────────────────────────
  - Usuarios: SIEMPRE en localStorage
  - Reservas: SIEMPRE en localStorage
  - Usuario actual: leído de localStorage cuando se necesita
  
  VENTAJAS:
  ✓ Persiste entre sesiones
  ✓ No requiere servidor
  ✓ Rápido
  
  DESVENTAJAS:
  ✗ Limitado a ~5MB por dominio
  ✗ No encriptado
  ✗ En producción usar servidor seguro
  

  2. Variables en Memoria
  ──────────────────────
  - UI state (qué sección está visible)
  - Datos del formulario (mientras se completa)
  - Estado de modales (abiertos/cerrados)
  
  VENTAJAS:
  ✓ No requiere serialización
  ✓ Acceso inmediato
  
  DESVENTAJAS:
  ✗ Se pierde al recargar
  ✗ Debe ser pequeño

*/

// ═══════════════════════════════════════════════════════════════════
// 6. CONTROL DE ACCESO BASADO EN ROLES (RBAC)
// ═══════════════════════════════════════════════════════════════════

/*
  
  Matriz de Permisos:
  
  OPERACIÓN              │ ADMIN │ OPERADOR │ CLIENTE
  ──────────────────────┼───────┼──────────┼─────────
  Ver todas reservas     │  ✓    │    ✓     │   ✗
  Ver mis reservas       │  ✓    │    ✓     │   ✓
  Crear reserva          │  ✗    │    ✗     │   ✓
  Editar cualquiera      │  ✓    │    ✓     │   ✗
  Editar propia pendiente│  ✓    │    ✓     │   ✓
  Confirmar              │  ✓    │    ✓     │   ✗
  Cancelar cualquiera    │  ✓    │    ✓     │   ✗
  Cancelar propia        │  ✓    │    ✓     │   ✓
  Eliminar               │  ✓    │    ✗     │   ✗
  Ver usuarios           │  ✓    │    ✗     │   ✗
  Gestionar usuarios     │  ✓    │    ✗     │   ✗
  Ver estadísticas       │  ✓    │    ✗     │   ✗


  Implementación:
  
  static canEditReserva(reserva) {
      if (Admin) return true;
      if (Operador) return true;
      if (Cliente && es-suya && está-pendiente) return true;
      return false;
  }

*/

// ═══════════════════════════════════════════════════════════════════
// 7. FLUJOS PRINCIPAIS
// ═══════════════════════════════════════════════════════════════════

/*
  
  FLUJO 1: Registro de Cliente
  ────────────────────────────
  
  1. Usuario completa formulario de registro
  2. handleRegister() valida campos
  3. AuthManager.register() crea usuario
  4. StorageManager.createUser() guarda en localStorage
  5. UI.mostrarExito() notifica
  6. Usuario vuelve a login
  

  FLUJO 2: Crear Reserva
  ─────────────────────
  
  1. Cliente hace clic en "Nueva Reserva"
  2. Modal se abre con formulario
  3. Cliente completa datos
  4. handleCrearReserva() extrae datos
  5. Reservas.validarDatosReserva() valida
  6. Reservas.esHoraDisponible() verifica disponibilidad
  7. StorageManager.createReserva() guarda
  8. UI.renderizarReservas() actualiza vista
  9. UI.mostrarExito() muestra notificación
  

  FLUJO 3: Confirmar Reserva (Operador)
  ────────────────────────────────────
  
  1. Operador ve reservas pendientes
  2. Haz clic en botón confirmar
  3. confirmarReserva(id) ejecuta
  4. AuthManager verifica permisos
  5. Reservas.cambiarEstadoReserva()
  6. StorageManager.updateReserva()
  7. Estado cambia a "confirmada"
  8. UI se actualiza
  

  FLUJO 4: Cambiar rol de usuario (Admin)
  ──────────────────────────────────────
  
  1. Admin abre "Gestionar Usuarios"
  2. UI.renderizarTablaUsuarios() muestra tabla
  3. Admin hace clic en editar
  4. editarUsuario(id) abre prompt
  5. StorageManager.updateUser()
  6. Usuario tiene nuevo rol
  

  FLUJO 5: Logout
  ──────────────
  
  1. Usuario hace clic "Cerrar Sesión"
  2. handleLogout() muestra confirmación
  3. AuthManager.logout() limpia sesión
  4. StorageManager.clearCurrentUser()
  5. App.mostrarLogin() muestra formulario
  6. localStorage mantiene usuarios pero no "current user"

*/

// ═══════════════════════════════════════════════════════════════════
// 8. DETECCIÓN Y MANEJO DE ERRORES
// ═══════════════════════════════════════════════════════════════════

/*
  
  Estrategia de manejo de errores:
  
  NIVEL 1: Validación (Previene errores)
  ──────────────────────────────────────
  try {
      validarDatos(input);
  } catch(e) {
      return false;  // Impide que continúe
  }
  

  NIVEL 2: Try-Catch (Captura excepciones)
  ──────────────────────────────────────
  try {
      const reserva = Reservas.crearReserva(data);
  } catch(error) {
      UI.mostrarError(error.message);  // Muestra al usuario
      console.error(error);             // Log para debugging
  }
  

  NIVEL 3: Feedback Visual (Notifica usuario)
  ──────────────────────────────────────
  - Alertas de error (rojo)
  - Alertas de éxito (verde)
  - Alertas de info (azul)
  - Auto se cierran en 4 segundos


  TIPOS DE ERRORES:
  
  1. Validación
     └─ Email inválido
     └─ Fecha en pasado
     └─ Campos vacíos
  
  2. Seguridad
     └─ Acceso denegado
     └─ Usuario no autenticado
     └─ Permisos insuficientes
  
  3. Lógica
     └─ Recurso no encontrado
     └─ Hora no disponible
     └─ Conflicto de horarios

*/

// ═══════════════════════════════════════════════════════════════════
// 9. OPTIMIZACIONES
// ═══════════════════════════════════════════════════════════════════

/*
  
  Performance:
  ─────────────
  ✓ Métodos estáticos (no crea objetos)
  ✓ Array.find() es O(n) pero datos pequeños
  ✓ localStorage caché local (sin latencia de red)
  ✓ Event delegation podría reducir listeners
  ✓ CSS animaciones (GPU aceleradas)
  
  UX:
  ──
  ✓ Validación en cliente (respuesta inmediata)
  ✓ Modales reutilizables (menos HTML)
  ✓ Auto notificaciones (feedback inmediato)
  ✓ Animaciones suaves (transiciones CSS)
  ✓ Responsive design (funciona en móvil)
  
  Mantenibilidad:
  ────────────────
  ✓ Módulos claramente separados
  ✓ Código comentado
  ✓ Nombres descriptivos
  ✓ Funciones pequeñas y específicas
  ✓ Sin duplicación de código

*/

// ═══════════════════════════════════════════════════════════════════
// 10. CONSIDERACIONES PARA PRODUCCIÓN
// ═══════════════════════════════════════════════════════════════════

/*
  
  SEGURIDAD:
  ──────────
  
  ⚠️  ACTUAL (Prototipo)          →  PRODUCCIÓN
  ─────────────────────────────────────────────
  localStorage (sin encripción)  →  Base de datos + HTTPS
  Passwords en texto plano       →  Bcrypt hasheado
  Validación solo client-side    →  Validación server + client
  Sin autenticación real         →  JWT o similar
  Acceso público a localStorage  →  Backend con API autenticada
  
  
  MEJORAS TÉCNICAS:
  ─────────────────
  
  1. Backend
     └─ Node.js + Express
     └─ Base de datos (PostgreSQL/MongoDB)
     └─ Autenticación segura
  
  2. Frontend
     └─ Build tool (Webpack/Vite)
     └─ Minificación y bundling
     └─ TypeScript para type safety
     └─ Testing (Jest, Cypress)
  
  3. DevOps
     └─ CI/CD pipeline
     └─ Staging environment
     └─ Monitoring y logs
     └─ Backup automático
  
  4. Escalabilidad
     └─ API REST o GraphQL
     └─ Caché distribuida
     └─ Microservicios si es necesario
     └─ CDN para assets estáticos

*/

// ═══════════════════════════════════════════════════════════════════
// 11. EXTENSIBILIDAD
// ═══════════════════════════════════════════════════════════════════

/*
  
  Cómo agregar nuevas funcionalidades:
  
  EJEMPLO: Agregar "Recordatorios"
  
  1. Actualizar CONFIG.js
     └─ Agregar nuevas constantes
  
  2. Actualizar Storage
     └─ storage.js: agregar método getReminders()
     └─ Actualizar estructura de datos reserva
  
  3. Actualizar Lógica
     └─ reservas.js: crearRecordatorio()
     └─ reservas.js: obtenerRecordatorios()
  
  4. Actualizar UI
     └─ index.html: agregar sección para recordatorios
     └─ styles.css: agregar estilos
     └─ ui.js: renderizarRecordatorios()
  
  5. Actualizar App
     └─ app.js: agregar event listeners
     └─ app.js: cargarSeccion('recordatorios')
  
  6. Probar flujos
     └─ Crear recordatorio
     └─ Ver lista de recordatorios
     └─ Editar recordatorio
     └─ Eliminar recordatorio

*/

// ═══════════════════════════════════════════════════════════════════
// 12. TESTING MANUAL (Casos de Prueba)
// ═══════════════════════════════════════════════════════════════════

/*
  
  PRUEBAS DE REGISTRO:
  ────────────────────
  ✓ Registrar con datos válidos
  ✓ Intentar registrar email duplicado
  ✓ Errores en validación (campos vacíos)
  ✓ Contraseña muy corta
  ✓ Email inválido
  ✓ Teléfono sin dígitos suficientes
  

  PRUEBAS DE LOGIN:
  ─────────────────
  ✓ Login con credenciales correctas
  ✓ Login con email incorrecto
  ✓ Login con password incorrecto
  ✓ Login con campos vacíos
  ✓ Logout y sesión limpia
  ✓ Datos persisten en localStorage
  

  PRUEBAS DE RESERVAS (CLIENTE):
  ──────────────────────────────
  ✓ Crear reserva con datos válidos
  ✓ Crear reserva en fecha pasada (error)
  ✓ Crear reserva en hora no disponible (error)
  ✓ Editar reserva pendiente
  ✓ No poder editar reserva confirmada
  ✓ Cancelar reserva (pendiente/confirmada)
  ✓ Ver historial filtrado
  

  PRUEBAS DE ROLES (OPERADOR):
  ────────────────────────────
  ✓ Ver todas las reservas
  ✓ Ver agenda diaria
  ✓ Confirmar reserva
  ✓ Reprogramar fecha de reserva
  ✓ No poder crear reserva (acceso denegado)
  

  PRUEBAS DE ADMIN:
  ─────────────────
  ✓ Ver todas las reservas
  ✓ Ver estadísticas
  ✓ Crear nuevo usuario
  ✓ Editar usuario (cambiar rol)
  ✓ Eliminar usuario
  ✓ Cambiar estado de cualquier reserva
  ✓ Eliminar reserva
  

  PRUEBAS DE DATOS (localStorage):
  ────────────────────────────────
  ✓ Abrir DevTools > Application > Local Storage
  ✓ Verificar datos después de crear/editar
  ✓ Recargar página y verificar persistencia
  ✓ Limpiar localStorage y verificar reset
  

  PRUEBAS RESPONSIVAS:
  ────────────────────
  ✓ Desktop (1920px)
  ✓ Tablet (768px)
  ✓ Móvil (375px)
  ✓ Verificar que botones sean clickeables
  ✓ Verificar tablas se vean bien

*/

// ═══════════════════════════════════════════════════════════════════
// 13. ESTRUCTURA DE CLASES
// ═══════════════════════════════════════════════════════════════════

/*
  
  StorageManager
  ├─ init()
  ├─ setItem/getItem/removeItem/clear()
  ├─ getAllUsers()
  ├─ getUserById()
  ├─ getUserByEmail()
  ├─ createUser()
  ├─ updateUser()
  ├─ deleteUser()
  ├─ getAllReservas()
  ├─ getReservaById()
  ├─ getReservasByClienteId()
  ├─ getReservasByFecha()
  ├─ getReservasByEstado()
  ├─ createReserva()
  ├─ updateReserva()
  ├─ deleteReserva()
  ├─ getEstadisticas()
  ├─ setCurrentUser()
  ├─ getCurrentUser()
  └─ clearCurrentUser()
  
  AuthManager
  ├─ login()
  ├─ register()
  ├─ logout()
  ├─ getCurrentUser()
  ├─ isAuthenticated()
  ├─ getCurrentRole()
  ├─ hasRole()
  ├─ isAdmin()
  ├─ isOperador()
  ├─ isCliente()
  ├─ canViewReserva()
  ├─ canEditReserva()
  ├─ canCancelReserva()
  ├─ canConfirmReserva()
  ├─ canRescheduleReserva()
  └─ canDeleteReserva()
  
  ReservasManager
  ├─ validarDatosReserva()
  ├─ validarFecha()
  ├─ esEnPasado()
  ├─ esHoraDisponible()
  ├─ parseHora()
  ├─ crearReserva()
  ├─ obtenerReserva()
  ├─ obtenerReservas()
  ├─ actualizarReserva()
  ├─ cambiarEstadoReserva()
  ├─ cancelarReserva()
  ├─ confirmarReserva()
  ├─ eliminarReserva()
  ├─ obtenerReservasPorEstado()
  ├─ obtenerReservasPorFecha()
  ├─ obtenerAgenda()
  ├─ obtenerEstadisticas()
  ├─ obtenerNombreServicio()
  ├─ obtenerColorEstado()
  └─ obtenerHistorico()
  
  UIManager
  ├─ toggleAuthForms()
  ├─ mostrarSeccionPrincipal()
  ├─ mostrarSeccionAuth()
  ├─ actualizarMenuPorRol()
  ├─ actualizarNavbar()
  ├─ getColorRol()
  ├─ mostrarSeccion()
  ├─ mostrarExito()
  ├─ mostrarError()
  ├─ mostrarInfo()
  ├─ mostrarNotificacion()
  ├─ renderizarReservas()
  ├─ crearTarjetaReserva()
  ├─ crearBadgeEstado()
  ├─ renderizarTablaReservas()
  ├─ renderizarTablaUsuarios()
  ├─ crearBadgeRol()
  ├─ renderizarEstadisticas()
  ├─ renderizarAgenda()
  ├─ renderizarHistorial()
  ├─ prepararModalNuevaReserva()
  ├─ limpiarFormularioUsuario()
  ├─ configurarEventosReservas()
  └─ getEstadoTexto()
  
  App
  ├─ init()
  ├─ mostrarLogin()
  ├─ mostrarAplicacion()
  ├─ configurarEventListeners()
  ├─ handleLogin()
  ├─ handleRegister()
  ├─ handleLogout()
  ├─ cargarReservas()
  ├─ crearReservaRapida()
  ├─ editarReserva()
  ├─ guardarReserva()
  ├─ confirmarReserva()
  ├─ cancelarReserva()
  ├─ eliminarReserva()
  ├─ cargarSeccion()
  ├─ cargarTodasLasReservas()
  ├─ cargarAgenda()
  ├─ cargarPorConfirmar()
  ├─ cargarHistorial()
  ├─ cargarUsuarios()
  ├─ crearUsuario()
  ├─ editarUsuario()
  └─ eliminarUsuario()

*/

console.log('✓ Guía de Arquitectura cargada');
