# TripBalance - Gestión de Gastos de Viajes

Aplicación web para gestionar gastos de viajes entre amigos, construida con Next.js y organizada siguiendo **Arquitectura Hexagonal**.

## 🏗️ Arquitectura del Proyecto

Este proyecto sigue el patrón de **Arquitectura Hexagonal** (Ports & Adapters) para mantener una separación clara de responsabilidades:

```
src/
├── 🎯 domain/              # Lógica de negocio pura
│   └── models/            # Entidades del dominio
│
├── 🔧 application/         # Casos de uso
│   ├── services/          # Servicios de aplicación
│   └── utils/             # Utilidades
│
├── 🔌 infrastructure/      # Adaptadores externos
│   ├── database/          # Conexión a MongoDB
│   └── web/api/           # API REST endpoints
│
└── 🎨 presentation/        # Interfaz de usuario
    ├── components/        # Componentes React
    ├── pages/             # Páginas Next.js
    ├── styles/            # Estilos CSS
    └── icons/             # Recursos SVG
```

### 📚 Documentación Completa

Para entender en detalle la arquitectura del proyecto, consulta:
- **[ARQUITECTURA_HEXAGONAL.md](./ARQUITECTURA_HEXAGONAL.md)** - Guía completa de la arquitectura

## 🚀 Inicio Rápido

### Prerrequisitos

- Node.js 16+ 
- MongoDB (local o Atlas)
- npm o yarn

### Instalación

1. Clona el repositorio:
```bash
git clone <repository-url>
cd Arquitectura-master
```

2. Instala las dependencias:
```bash
npm install
```

3. Configura las variables de entorno:
```bash
# Crea un archivo .env.local
MONGODB_URI=tu_conexion_mongodb
```

4. Ejecuta el servidor de desarrollo:
```bash
npm run dev
```

5. Abre [http://localhost:3000](http://localhost:3000) en tu navegador

## 🎯 Características

- ✅ Autenticación de usuarios
- ✅ Creación y gestión de viajes
- ✅ Registro de gastos por categorías (Alojamiento, Salidas, Transporte)
- ✅ División automática de gastos entre participantes
- ✅ Invitación de amigos a viajes
- ✅ Códigos únicos para unirse a viajes

## 🛠️ Tecnologías

- **Frontend**: Next.js 14, React 18
- **Backend**: Next.js API Routes
- **Base de Datos**: MongoDB con Mongoose
- **Estilos**: CSS Modules, Bootstrap 5
- **Iconos**: Tabler Icons, SVG personalizados

## 📁 Estructura de Capas

### Domain (Dominio)
Contiene la lógica de negocio pura y las entidades:
- `models/User.js` - Modelo de usuario

### Application (Aplicación)
Orquesta la lógica de negocio:
- `services/authService.js` - Servicios de autenticación
- `utils/tokenUtils.js` - Utilidades para tokens

### Infrastructure (Infraestructura)
Implementa adaptadores para sistemas externos:
- `database/mongodb.js` - Conexión a MongoDB
- `web/api/` - Endpoints de la API REST

### Presentation (Presentación)
Interfaz de usuario:
- `components/` - Componentes React reutilizables
- `pages/` - Páginas de la aplicación
- `styles/` - Estilos CSS
- `icons/` - Recursos SVG

## 🔄 Flujo de Datos

```
Usuario → Presentation → Application → Domain
              ↓              ↓
         Infrastructure ← ← ←
              ↓
         Base de Datos
```

## 📝 Scripts Disponibles

```bash
npm run dev      # Inicia servidor de desarrollo
npm run build    # Construye para producción
npm start        # Inicia servidor de producción
npm run lint     # Ejecuta el linter
```

## 🔐 Seguridad

- Las contraseñas se almacenan en texto plano (⚠️ **Pendiente**: implementar bcrypt)
- Validación de datos en múltiples capas
- **Pendiente**: Implementar JWT para autenticación

## 🎨 Patrones de Diseño Implementados

Este proyecto implementa **4 patrones de diseño** fundamentales:

### 1. **Builder Pattern** 🏗️
- **Ubicación**: `src/domain/builders/`
- **Propósito**: Construcción segura de objetos complejos (Trip, User)
- **Archivos**: `TripBuilder.js`, `UserBuilder.js`

### 2. **Adapter Pattern** 🔌
- **Ubicación**: `src/infrastructure/adapters/`
- **Propósito**: Abstracción de fuentes de datos (localStorage ↔ MongoDB)
- **Archivos**: `StorageAdapter.js`, `LocalStorageAdapter.js`, `MongoDBAdapter.js`

### 3. **Observer Pattern** 👁️
- **Ubicación**: `src/application/observers/`
- **Propósito**: Notificaciones automáticas de cambios en viajes
- **Archivos**: `TripSubject.js`, `ParticipantObserver.js`, `ExpenseObserver.js`

### 4. **Strategy Pattern** 🎯
- **Ubicación**: `src/application/strategies/`
- **Propósito**: Diferentes algoritmos de cálculo de gastos
- **Archivos**: `EqualSplitStrategy.js`, `PercentageSplitStrategy.js`, `CustomSplitStrategy.js`

📖 **Documentación completa**: Ver [DESIGN_PATTERNS.md](./DESIGN_PATTERNS.md)

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📋 Próximas Mejoras

- [ ] Implementar bcrypt para hash de contraseñas
- [ ] Agregar JWT para autenticación
- [ ] Tests unitarios por capa
- [ ] Manejo de errores centralizado
- [ ] Logging de aplicación
- [ ] Paginación de viajes
- [ ] Exportar reportes de gastos

## 📖 Recursos

- [Next.js Documentation](https://nextjs.org/docs)
- [Arquitectura Hexagonal](https://alistair.cockburn.us/hexagonal-architecture/)
- [MongoDB Documentation](https://docs.mongodb.com/)

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

## 👥 Autores

Desarrollado con ❤️ para facilitar la gestión de gastos en viajes grupales.

---

**Nota**: Para más detalles sobre la arquitectura del proyecto, consulta [ARQUITECTURA_HEXAGONAL.md](./ARQUITECTURA_HEXAGONAL.md)
