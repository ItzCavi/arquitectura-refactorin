# Arquitectura Hexagonal - TripBalance

## 📋 Descripción General

Este proyecto ha sido organizado siguiendo los principios de **Arquitectura Hexagonal** (también conocida como Ports & Adapters), que separa la lógica de negocio de las dependencias externas, facilitando el mantenimiento, testing y escalabilidad.

## 🏗️ Estructura del Proyecto

```
src/
├── domain/                    # Capa de Dominio (Núcleo)
│   └── models/               # Entidades del dominio
│       └── User.js           # Modelo de Usuario
│
├── application/              # Capa de Aplicación
│   ├── services/            # Servicios de aplicación
│   │   └── authService.js   # Lógica de autenticación
│   └── utils/               # Utilidades de aplicación
│       └── tokenUtils.js    # Manejo de tokens
│
├── infrastructure/           # Capa de Infraestructura
│   ├── database/            # Adaptadores de base de datos
│   │   ├── mongodb.js       # Conexión a MongoDB
│   │   └── connect.js       # Configuración de conexión
│   └── web/                 # Adaptadores web
│       └── api/             # API REST
│           └── api/         # Endpoints
│               ├── login.js
│               ├── signup.js
│               ├── test.js
│               └── auth/
│                   ├── login.js
│                   └── register.js
│
└── presentation/             # Capa de Presentación
    ├── components/          # Componentes React
    │   └── components/
    │       ├── form.js
    │       ├── header.js
    │       ├── footer.js
    │       └── ...
    ├── pages/               # Páginas Next.js
    │   ├── index.js
    │   ├── signUp.js
    │   ├── tripList.js
    │   ├── tripDetails.js
    │   └── expensesDetails.js
    ├── styles/              # Estilos CSS
    │   ├── globals.css
    │   └── Home.module.css
    └── icons/               # Recursos SVG
        └── *.svg
```

## 🎯 Capas de la Arquitectura

### 1. **Domain (Dominio)** 🎯
**Propósito**: Contiene la lógica de negocio pura y las entidades del dominio.

- **Ubicación**: `src/domain/`
- **Responsabilidades**:
  - Definir modelos de datos (entidades)
  - Reglas de negocio fundamentales
  - No depende de ninguna otra capa

**Ejemplo**:
```javascript
// src/domain/models/User.js
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
});

export default mongoose.models.User || mongoose.model("User", userSchema);
```

### 2. **Application (Aplicación)** 🔧
**Propósito**: Orquesta la lógica de negocio y coordina las operaciones.

- **Ubicación**: `src/application/`
- **Responsabilidades**:
  - Servicios de aplicación (casos de uso)
  - Utilidades y helpers
  - Coordinación entre dominio e infraestructura

**Ejemplo**:
```javascript
// src/application/services/authService.js
export const authenticateUser = async (email, password) => {
    // Lógica de autenticación
};
```

### 3. **Infrastructure (Infraestructura)** 🔌
**Propósito**: Implementa los adaptadores para comunicarse con sistemas externos.

- **Ubicación**: `src/infrastructure/`
- **Responsabilidades**:
  - Conexiones a bases de datos
  - APIs externas
  - Servicios de terceros
  - Implementaciones técnicas

**Ejemplo**:
```javascript
// src/infrastructure/database/mongodb.js
import mongoose from 'mongoose';

async function connectToDatabase() {
    if (cached.conn) return cached.conn;
    cached.conn = await mongoose.connect(MONGODB_URI);
    return cached.conn;
}
```

### 4. **Presentation (Presentación)** 🎨
**Propósito**: Interfaz de usuario y componentes visuales.

- **Ubicación**: `src/presentation/`
- **Responsabilidades**:
  - Componentes React
  - Páginas Next.js
  - Estilos y recursos visuales
  - Interacción con el usuario

**Ejemplo**:
```javascript
// src/presentation/pages/index.js
import Form from '@/presentation/components/form';

export default function IndexPage() {
    // Lógica de presentación
}
```

## 🔄 Flujo de Datos

```
Usuario → Presentation → Application → Domain
                ↓            ↓
         Infrastructure ← ← ←
```

1. **Usuario** interactúa con la **Presentación** (UI)
2. **Presentación** llama a los servicios de **Aplicación**
3. **Aplicación** utiliza el **Dominio** y la **Infraestructura**
4. **Infraestructura** se comunica con sistemas externos (DB, APIs)
5. Los datos fluyen de vuelta al usuario

## 📦 Importaciones y Alias

El proyecto utiliza alias de importación configurados en `jsconfig.json`:

```javascript
// Importaciones correctas
import User from '@/domain/models/User';
import { authService } from '@/application/services/authService';
import connectDB from '@/infrastructure/database/mongodb';
import Form from '@/presentation/components/form';
import styles from '@/presentation/styles/Home.module.css';
```

## ✅ Ventajas de esta Arquitectura

1. **Separación de Responsabilidades**: Cada capa tiene un propósito claro
2. **Testabilidad**: Fácil de probar cada capa de forma independiente
3. **Mantenibilidad**: Cambios en una capa no afectan a las demás
4. **Escalabilidad**: Fácil agregar nuevas funcionalidades
5. **Flexibilidad**: Cambiar tecnologías sin afectar la lógica de negocio
6. **Independencia**: El dominio no depende de frameworks o librerías externas

## 🚀 Tecnologías Utilizadas

- **Frontend**: Next.js, React
- **Backend**: Next.js API Routes
- **Base de Datos**: MongoDB con Mongoose
- **Estilos**: CSS Modules, Bootstrap
- **Iconos**: Tabler Icons, SVG personalizados

## 📝 Convenciones de Código

1. **Nombres de archivos**: camelCase para componentes, kebab-case para utilidades
2. **Importaciones**: Usar alias `@/` para rutas absolutas
3. **Componentes**: Un componente por archivo
4. **Estilos**: CSS Modules para estilos específicos de componentes

## 🔐 Seguridad

- Las contraseñas deben ser hasheadas antes de almacenarse (pendiente implementar bcrypt)
- Validación de datos en múltiples capas
- Tokens JWT para autenticación (pendiente implementar)

## 📚 Recursos Adicionales

- [Arquitectura Hexagonal - Alistair Cockburn](https://alistair.cockburn.us/hexagonal-architecture/)
- [Clean Architecture - Robert C. Martin](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [Next.js Documentation](https://nextjs.org/docs)

---

**Nota**: Esta arquitectura facilita el crecimiento del proyecto y la incorporación de nuevos desarrolladores al equipo.
