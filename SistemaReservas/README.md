# 📅 SISTEMA DE RESERVAS PRO
## Aplicación de gestión de reservas con HTML5, Bootstrap y JavaScript Vanilla

---

## 📋 Tabla de Contenidos
1. [Características](#características)
2. [Roles del Sistema](#roles-del-sistema)
3. [Estructura del Proyecto](#estructura-del-proyecto)
4. [Instalación](#instalación)
5. [Uso](#uso)
6. [Credenciales de Demo](#credenciales-de-demo)
7. [Funcionalidades Detalladas](#funcionalidades-detalladas)
8. [Arquitectura Técnica](#arquitectura-técnica)

---

## 🚀 Características

### ✅ Funcionalidades Obligatorias Implementadas

- **CRUD Completo de Reservas**: Crear, leer, actualizar y eliminar reservas
- **Manejo de Estados**: Pendiente, Confirmada, Cancelada
- **Validación de Fechas**: Validación de fechas pasadas y formato
- **Validación Completa**: Email, contraseña, teléfono, disponibilidad de horarios
- **Persistencia en localStorage**: Todos los datos se guardan localmente
- **Protección por Roles**: Control de acceso basado en roles
- **Interfaz Responsiva**: Compatible con desktop y mobile
- **UX Optimizada**: Notificaciones en tiempo real, modales intuitivos

### 🎯 Características Adicionales

- Sistema de autenticación con registro
- Confirmación de disponibilidad de horarios
- Panel de estadísticas con gráficos
- Agenda diaria para operadores
- Historial de reservas para clientes
- Gestión completa de usuarios para admins

---

## 👥 Roles del Sistema

### 👨‍💼 Administrador
- ✓ Visualizar todas las reservas
- ✓ Cambiar estado (pendiente, confirmada, cancelada)
- ✓ Eliminar reservas
- ✓ Acceder a panel estadístico
- ✓ Gestionar usuarios (crear, editar, eliminar)
- ✓ Ver todas las operaciones del sistema

**Credencial**: `admin@app.com` / `admin123`

### 👨‍💻 Operador
- ✓ Confirmar reservas pendientes
- ✓ Reprogramar fechas y horarios de reservas
- ✓ Consultar agenda diaria
- ✓ Ver todas las reservas del día
- ✓ Gestionar estado de reservas

**Credencial**: `operador@app.com` / `operador123`

### 👤 Cliente
- ✓ Registrarse y autenticarse
- ✓ Crear nuevas reservas
- ✓ Cancelar reservas propias (pendientes o confirmadas)
- ✓ Consultar historial de reservas
- ✓ Ver estado de sus reservas
- ✓ Modificar reservas pendientes

**Credencial**: `cliente@app.com` / `cliente123`

---

## 📁 Estructura del Proyecto

```
SistemaReservas/
├── index.html                  # Página principal
├── assets/
│   ├── css/
│   │   └── styles.css         # Estilos personalizados (Bootstrap +)
│   └── js/
│       ├── app.js             # Aplicación principal
│       └── modules/
│           ├── config.js      # Configuración y constantes
│           ├── storage.js     # Gestión de localStorage
│           ├── auth.js        # Autenticación y roles
│           ├── reservas.js    # Lógica de reservas (CRUD)
│           └── ui.js          # Actualización de interfaz
└── README.md                   # Este archivo
```

### Descripción de Archivos

| Archivo | Descripción |
|---------|-------------|
| **index.html** | Estructura HTML con Bootstrap, contiene todas las vistas |
| **config.js** | Constantes, configuración, datos demo |
| **storage.js** | Manager de localStorage, persistencia de datos |
| **auth.js** | Login, registro, validación de roles y permisos |
| **reservas.js** | Lógica de CRUD, validaciones, búsquedas |
| **ui.js** | Renderizado dinámico, actualización de vistas |
| **app.js** | Orquestación, event listeners, flujo de aplicación |
| **styles.css** | Estilos personalizados, variables CSS, animaciones |

---

## 📖 Instalación

### Requisitos Previos
- Navegador moderno (Chrome, Firefox, Safari, Edge)
- No requiere servidor web (funciona localmente con `file://`)

### Pasos de Instalación

1. **Descargar/Clonar el proyecto**
   ```bash
   # Si usas git
   git clone <url-del-repositorio>
   
   # O simplemente extrae la carpeta
   ```

2. **Abrir en el navegador**
   - Opción A: Haz doble clic en `index.html`
   - Opción B: Arrastra `index.html` a una ventana del navegador
   - Opción C: Usa un servidor local (recomendado para mejor rendimiento)

3. **Verificar que funciona**
   - Deberías ver la pantalla de login
   - Usa las credenciales de demo para iniciar sesión

### Configurar Servidor Local (Opcional pero Recomendado)

**Con Python:**
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

**Con Node.js:**
```bash
npm install -g http-server
http-server
```

Luego accede a: `http://localhost:8000`

---

## 🖥️ Uso

### Login y Registro

#### Iniciar Sesión
1. Ingresa email y contraseña
2. Haz clic en "Iniciar Sesión"
3. Serás redirigido a la aplicación

#### Crear Cuenta (Cliente)
1. Haz clic en "¿No tienes cuenta? Regístrate"
2. Completa: Nombre, Email, Contraseña, Teléfono
3. Haz clic en "Crear Cuenta"
4. Inicia sesión con tus credenciales

### Navegación Según Rol

#### Para Clientes
```
Cliente
├─ Nueva Reserva        → Crear nuevas reservas
├─ Mis Reservas         → Ver y gestionar reservas
└─ Historial            → Ver historial completo
```

#### Para Operadores
```
Operador
├─ Mis Reservas         → Ver reservas
├─ Agenda Diaria        → Ver agenda del día
└─ Por Confirmar        → Gestionar pendientes
```

#### Para Administradores
```
Administrador
├─ Mis Reservas         → Ver todas las reservas
├─ Todas las Reservas   → Tabla completa
├─ Estadísticas         → Panel de estadísticas
└─ Gestionar Usuarios   → CRUD de usuarios
```

---

## 🔐 Credenciales de Demo

Usa estas credenciales para probar la aplicación:

| Rol | Email | Contraseña |
|-----|-------|------------|
| **Administrador** | admin@app.com | admin123 |
| **Operador** | operador@app.com | operador123 |
| **Cliente** | cliente@app.com | cliente123 |

> ⚠️ **Nota**: Puedes registrar nuevos clientes usando el formulario de registro.

---

## 🎯 Funcionalidades Detalladas

### 📅 Gestión de Reservas

#### Crear Reserva (Cliente)
1. Haz clic en "Nueva Reserva"
2. Selecciona:
   - Servicio (Consulta, Limpieza, Radiografía, Tratamiento)
   - Fecha (no puede ser en el pasado)
   - Hora (de horas disponibles)
3. Agrega notas opcionales
4. Haz clic en "Crear Reserva"

#### Editar Reserva
1. Desde la tarjeta/tabla, haz clic en el icono ✏️
2. Modifica los campos
3. Haz clic en "Guardar"

#### Cambiar Estado (Admin/Operador)
1. Abre la reserva para editar
2. Selecciona el nuevo estado en el dropdown
3. Guarda los cambios

#### Cancelar Reserva
1. Haz clic en el icono ✕
2. Confirma la cancelación
3. La reserva cambiará a "Cancelada"

#### Confirmar Reserva (Operador)
1. Desde "Por Confirmar", haz clic en ✓
2. La reserva pasará a "Confirmada"

### 👥 Gestión de Usuarios (Admin)

#### Ver Usuarios
- Accede a "Gestionar Usuarios"
- Tabla con todos los usuarios del sistema

#### Crear Usuario
1. Haz clic en "+ Nuevo Usuario"
2. Completa: Nombre, Email, Contraseña, Rol
3. Haz clic en "Crear"

#### Editar Usuario
- Haz clic en el icono de editar
- Modifica el rol si es necesario

#### Eliminar Usuario
- Haz clic en el icono de eliminar
- Confirma la eliminación

### 📊 Estadísticas (Admin)

Panel con métricas:
- Total de reservas
- Reservas pendientes
- Reservas confirmadas
- Reservas canceladas
- Total de usuarios
- Total de clientes

### 📅 Agenda Diaria (Operador)

1. Selecciona una fecha
2. Visualiza todas las reservas de ese día
3. Puedes confirmar o editar desde la agenda

---

## 🏗️ Arquitectura Técnica

### Tecnologías Utilizadas

| Tecnología | Versión | Uso |
|-----------|---------|-----|
| HTML5 | Estándar | Estructura |
| CSS3 | Estándar | Estilos |
| JavaScript Vanilla | ES6+ | Lógica |
| Bootstrap | 5.3.0 | Framework UI |
| Font Awesome | 6.4.0 | Iconos |
| localStorage | Nativo | Persistencia |

### Patrones de Diseño Implementados

#### 1. **Module Pattern**
```javascript
// Cada módulo es auto-contenido
class StorageManager { ... }
class AuthManager { ... }
class ReservasManager { ... }
```

#### 2. **Singleton Pattern**
- AuthManager funciona como singleton
- Acceso global mediante `window.Auth`

#### 3. **Observer Pattern**
- Event listeners para cambios de estado
- Actualización reactiva de UI

#### 4. **MVC (Adaptado)**
- **Model**: Storage.js, Config.js
- **View**: UI.js
- **Controller**: App.js

### Flujo de Datos

```
┌─────────────────────────────────────────┐
│        USER INTERACTION (HTML)          │
└──────────────┬──────────────────────────┘
               │
               ↓
┌─────────────────────────────────────────┐
│         EVENT LISTENERS (App.js)        │
└──────────────┬──────────────────────────┘
               │
               ↓
┌─────────────────────────────────────────┐
│    BUSINESS LOGIC (Reservas/Auth)       │
└──────────────┬──────────────────────────┘
               │
               ↓
┌─────────────────────────────────────────┐
│      DATA PERSISTENCE (Storage.js)      │
│          ↓ localStorage ↓               │
└─────────────────────────────────────────┘
               │
               ↓
┌─────────────────────────────────────────┐
│        UI UPDATE (UI.js)                │
└──────────────┬──────────────────────────┘
               │
               ↓
┌─────────────────────────────────────────┐
│        RENDER IN DOM (HTML)             │
└─────────────────────────────────────────┘
```

### Validaciones Implementadas

#### Autenticación
- ✓ Email válido
- ✓ Contraseña mínimo 6 caracteres
- ✓ Nombre mínimo 3 caracteres
- ✓ Teléfono mínimo 7 dígitos
- ✓ No permite emails duplicados

#### Reservas
- ✓ Fecha no puede ser pasada
- ✓ Hora debe estar disponible
- ✓ No solapamiento de horarios
- ✓ Servicio válido
- ✓ Campos requeridos completos

#### Permisos
- ✓ Cliente solo ve sus reservas
- ✓ Cliente no puede editar confirmadas
- ✓ Operador puede confirmar
- ✓ Admin puede todo
- ✓ Protección de vistas según rol

### Optimizaciones

#### Performance
- Event delegation para reducir listeners
- Defer loading de scripts
- CSS minificable
- LocalStorage caché local (sin servidor)

#### UX
- Notificaciones en tiempo real
- Modales reutilizables
- Validación en cliente
- Mensajes de error específicos
- Animaciones suaves

#### Seguridad (Nota)
⚠️ **En producción**:
- Usar bcrypt para contraseñas
- Implementar backend con autenticación segura
- HTTPS obligatorio
- CSRF tokens
- Rate limiting

---

## 🔧 Configuración Avanzada

### Modificar Horarios Disponibles

Edita en `config.js`:
```javascript
HORAS_DISPONIBLES: [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00'
]
```

### Modificar Servicios

Edita en `config.js`:
```javascript
SERVICIOS: [
    { id: 'consulta', nombre: 'Consulta Médica', duracion: 30 },
    { id: 'limpieza', nombre: 'Limpieza Dental', duracion: 45 },
    // Agrega más servicios aquí
]
```

### Modificar Colores

Edita en `styles.css`:
```css
:root {
    --primary-color: #0d6efd;
    --secondary-color: #6c757d;
    --success-color: #198754;
    /* etc */
}
```

---

## 🐛 Solución de Problemas

### La aplicación no carga
- ✓ Verifica que todos los archivos estén en la carpeta correcta
- ✓ Abre la consola (F12) para ver errores
- ✓ Intenta recargar la página (Ctrl+F5)

### Las reservas no se guardan
- ✓ Verifica que localStorage no esté deshabilitado
- ✓ Abre DevTools → Application → Local Storage
- ✓ Verifica que haya espacio disponible

### No puedo iniciar sesión
- ✓ Verifica que escribiste bien el email
- ✓ Las credenciales son sensibles a mayúsculas
- ✓ Intenta con las credenciales de demo

### Los estilos se ven raros
- ✓ Limpia el caché del navegador
- ✓ Descarga Bootstrap CDN de nuevo
- ✓ Verifica conexión a internet

---

## 📝 Código Comentado

Todos los archivos incluyen comentarios detallados sobre:
- **Funcionalidad**: Qué hace cada función
- **Parámetros**: Qué espera cada parámetro
- **Retorno**: Qué devuelve la función
- **Errores**: Qué excepciones puede lanzar
- **Ejemplos**: Cómo usar las funciones

Ejemplo:
```javascript
/**
 * Crea una nueva reserva
 * @param {Object} data - Datos de la reserva
 * @returns {Object} Reserva creada
 * @throws {Error} Si hay errores de validación
 */
static crearReserva(data) {
    // Implementación...
}
```

---

## 🎓 Aprendizajes Clave

### Conceptos Implementados

1. **localStorage API**: Persistencia sin servidor
2. **Event Driven Design**: Interactividad reactiva
3. **Validación de Datos**: Seguridad en cliente
4. **Control de Acceso**: RBAC (Role-Based Access Control)
5. **Responsive Design**: Mobile-first con Bootstrap
6. **Component Architecture**: Modularidad y reutilización
7. **State Management**: Gestión de estado con localStorage

---

## 📞 Soporte y Contacto

Para preguntas o mejoras:
1. Revisa el código comentado
2. Consulta la documentación en los comentarios
3. Verifica los ejemplos en las funciones documentadas

---

## 📄 Licencia

Este proyecto es de código abierto y puede ser usado libremente en propósitos educativos y comerciales.

---

## ✨ Características Futuras

Posibles mejoras:
- [ ] Integración con API backend
- [ ] Autenticación OAuth
- [ ] Exportar reportes a PDF
- [ ] Notificaciones por email
- [ ] Sistema de calificaciones
- [ ] Sincronización en tiempo real (WebSockets)
- [ ] Pruebas automatizadas
- [ ] PWA para instalar en móvil
- [ ] Soporte múltiples idiomas

---

**Desarrollado con ❤️ usando HTML5, CSS3, JavaScript Vanilla y Bootstrap**

*Última actualización: Febrero 2026*
