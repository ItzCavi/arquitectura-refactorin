# Patrones de Diseño Implementados - TripBalance

Este documento describe los **4 patrones de diseño** implementados en el proyecto TripBalance, explicando dónde se encuentran, cómo funcionan y cómo utilizarlos.

---

## 📋 Tabla de Contenidos

1. [Patrón Builder](#1-patrón-builder-)
2. [Patrón Adapter](#2-patrón-adapter-)
3. [Patrón Observer](#3-patrón-observer-)
4. [Patrón Strategy](#4-patrón-strategy-)
5. [Diagrama de Arquitectura](#diagrama-de-arquitectura)
6. [Ejemplos de Uso Integrado](#ejemplos-de-uso-integrado)

---

## 1. Patrón Builder 🏗️

### Propósito
Construir objetos complejos paso a paso con validaciones, evitando constructores con muchos parámetros.

### Ubicación
```
src/domain/builders/
├── TripBuilder.js          # Constructor de viajes
└── UserBuilder.js          # Constructor de usuarios
```

### Implementación

#### TripBuilder
Construye objetos Trip con validaciones en cada paso:

```javascript
import TripBuilder from '@/domain/builders/TripBuilder';

// Crear un viaje paso a paso
const trip = new TripBuilder()
    .setName("Viaje a Cartagena")
    .setCurrency("COP")
    .setOrganizer("juan@example.com")
    .addParticipant("maria@example.com")
    .addParticipant("pedro@example.com")
    .build();
```

**Características:**
- ✅ Validación de nombre (3-100 caracteres)
- ✅ Validación de email (formato correcto)
- ✅ Generación automática de código único (ABC123)
- ✅ Validación de límite de participantes
- ✅ Prevención de duplicados

#### UserBuilder
Construye objetos User con validaciones:

```javascript
import UserBuilder from '@/domain/builders/UserBuilder';

// Crear un usuario
const user = new UserBuilder()
    .setName("Juan")
    .setLastName("Pérez")
    .setEmail("juan@example.com")
    .setPassword("SecurePass123!")
    .build();

// Para MongoDB (sin trips)
const userForDB = new UserBuilder()
    .setName("Juan")
    .setEmail("juan@example.com")
    .setPassword("password123")
    .buildForMongoDB();
```

**Características:**
- ✅ Validación de nombre (solo letras)
- ✅ Validación de email (formato RFC)
- ✅ Validación de contraseña (longitud mínima)
- ✅ Advertencias de seguridad de contraseña
- ✅ Métodos específicos para diferentes destinos (MongoDB, localStorage)

### Ventajas
- Código más legible y mantenible
- Validaciones centralizadas
- Construcción segura de objetos
- Fácil de testear

---

## 2. Patrón Adapter 🔌

### Propósito
Adaptar diferentes fuentes de datos (localStorage y MongoDB) a una interfaz común, permitiendo cambiar entre ellas sin modificar el código cliente.

### Ubicación
```
src/infrastructure/adapters/
├── StorageAdapter.js           # Interfaz base
├── LocalStorageAdapter.js      # Adaptador para localStorage
└── MongoDBAdapter.js           # Adaptador para MongoDB

src/application/services/
└── storageService.js           # Servicio que usa los adaptadores
```

### Implementación

#### Interfaz Común (StorageAdapter)
Define métodos que todos los adaptadores deben implementar:
- `save(key, data)` - Guardar elemento
- `find(key)` - Buscar por clave
- `findOne(criteria)` - Buscar por criterio
- `findAll(criteria)` - Buscar todos
- `update(key, data)` - Actualizar
- `delete(key)` - Eliminar
- `exists(key)` - Verificar existencia

#### LocalStorageAdapter
Implementa la interfaz para localStorage del navegador:

```javascript
import LocalStorageAdapter from '@/infrastructure/adapters/LocalStorageAdapter';

const storage = new LocalStorageAdapter('users');

// Guardar
await storage.save('juan@example.com', userData);

// Buscar
const user = await storage.find('juan@example.com');

// Buscar por criterio
const user = await storage.findOne({ email: 'juan@example.com' });

// Obtener todos
const allUsers = await storage.getAll();
```

#### MongoDBAdapter
Implementa la interfaz para MongoDB:

```javascript
import MongoDBAdapter from '@/infrastructure/adapters/MongoDBAdapter';
import User from '@/domain/models/User';

const storage = new MongoDBAdapter(User, 'email');

// Misma interfaz que LocalStorageAdapter
await storage.save('juan@example.com', userData);
const user = await storage.find('juan@example.com');
```

#### StorageService
Servicio que abstrae el uso de adaptadores:

```javascript
import { userStorageService, tripStorageService } from '@/application/services/storageService';

// Guardar usuario (usa el adaptador configurado)
await userStorageService.saveUser(userData);

// Buscar usuario
const user = await userStorageService.findUserByEmail('juan@example.com');

// Autenticar
const authenticatedUser = await userStorageService.authenticateUser(email, password);

// Operaciones de viajes
await tripStorageService.saveTrip(tripData);
const trip = await tripStorageService.findTripByCode('ABC123');
const userTrips = await tripStorageService.findUserTrips('juan@example.com');
```

### Configuración
El tipo de almacenamiento se configura en variables de entorno:

```env
# .env.local
NEXT_PUBLIC_STORAGE_TYPE=localStorage  # o 'mongodb'
```

### Ventajas
- Cambio transparente entre fuentes de datos
- Código cliente desacoplado de la implementación
- Fácil testing con mocks
- Cumple con el principio de inversión de dependencias

---

## 3. Patrón Observer 👁️

### Propósito
Notificar automáticamente a múltiples objetos cuando el estado de un viaje cambia, permitiendo sincronización en tiempo real.

### Ubicación
```
src/application/observers/
├── TripObserver.js             # Clase base Observer
├── TripSubject.js              # Subject que notifica
├── ParticipantObserver.js      # Observer de participantes
└── ExpenseObserver.js          # Observer de gastos

src/application/services/
└── tripNotificationService.js  # Servicio de notificaciones
```

### Implementación

#### Estructura del Patrón

**Subject (TripSubject):**
- Mantiene lista de observers
- Notifica cambios a todos los observers
- Gestiona registro/desregistro de observers

**Observers:**
- `ParticipantObserver`: Reacciona a cambios de participantes
- `ExpenseObserver`: Reacciona a cambios de gastos

#### Uso del Servicio de Notificaciones

```javascript
import tripNotificationService from '@/application/services/tripNotificationService';

// Inicializar el servicio (registra observers por defecto)
tripNotificationService.initialize();

// Notificar creación de viaje
tripNotificationService.notifyTripCreated(tripData);

// Notificar participante agregado
tripNotificationService.notifyParticipantAdded(
    tripCode, 
    participantEmail, 
    addedBy, 
    updatedTrip
);

// Notificar gasto agregado
tripNotificationService.notifyExpenseAdded(
    tripCode,
    'RENT',
    expenseData,
    updatedTrip
);

// Establecer callbacks personalizados
tripNotificationService.onParticipantAdded((data) => {
    console.log('Nuevo participante:', data.participantEmail);
    // Actualizar UI, enviar notificación, etc.
});

tripNotificationService.onExpenseAdded((data) => {
    console.log('Nuevo gasto:', data.expense);
    // Recalcular balance, actualizar UI, etc.
});
```

#### Eventos Disponibles

```javascript
import { TripEvents } from '@/application/observers/TripObserver';

// Eventos de viaje
TripEvents.TRIP_CREATED
TripEvents.TRIP_UPDATED
TripEvents.TRIP_DELETED
TripEvents.TRIP_COMPLETED
TripEvents.TRIP_CANCELLED

// Eventos de participantes
TripEvents.PARTICIPANT_ADDED
TripEvents.PARTICIPANT_REMOVED
TripEvents.PARTICIPANT_JOINED

// Eventos de gastos
TripEvents.EXPENSE_ADDED
TripEvents.EXPENSE_UPDATED
TripEvents.EXPENSE_DELETED

// Eventos de cálculos
TripEvents.BALANCE_CALCULATED
TripEvents.SPLIT_CALCULATED
```

#### Crear Observer Personalizado

```javascript
import TripObserver, { TripEvents } from '@/application/observers/TripObserver';

class CustomObserver extends TripObserver {
    constructor() {
        super('CustomObserver');
    }

    update(event, data) {
        if (!this.isActive) return;

        switch (event) {
            case TripEvents.EXPENSE_ADDED:
                console.log('Gasto agregado:', data);
                // Lógica personalizada
                break;
            // ... otros eventos
        }
    }
}

// Registrar el observer
const customObserver = new CustomObserver();
tripNotificationService.attachObserver(customObserver);
```

#### Características de los Observers

**ParticipantObserver:**
- Sincroniza cambios de participantes en localStorage
- Mantiene historial de cambios
- Callbacks personalizables

**ExpenseObserver:**
- Recalcula balances automáticamente
- Cachea resultados de cálculos
- Sincroniza gastos entre participantes
- Mantiene historial de gastos

### Ventajas
- Sincronización automática de datos
- Desacoplamiento entre componentes
- Fácil agregar nuevos observers
- Notificaciones en tiempo real
- Historial de eventos para debugging

---

## 4. Patrón Strategy 🎯

### Propósito
Definir diferentes algoritmos de cálculo de gastos y hacerlos intercambiables, permitiendo seleccionar la estrategia en tiempo de ejecución.

### Ubicación
```
src/application/strategies/
├── ExpenseCalculationStrategy.js   # Interfaz base
├── EqualSplitStrategy.js          # División equitativa
├── PercentageSplitStrategy.js     # División por porcentajes
└── CustomSplitStrategy.js         # División personalizada

src/application/services/
└── expenseCalculationService.js   # Servicio que usa estrategias
```

### Implementación

#### Estrategias Disponibles

**1. EqualSplitStrategy (División Equitativa)**

Divide el gasto en partes iguales entre todos los participantes.

```javascript
import expenseCalculationService, { StrategyTypes } from '@/application/services/expenseCalculationService';

const expense = {
    amount: 100,
    paidBy: 'juan@example.com',
    description: 'Cena',
    category: 'OUTINGS'
};

const participants = [
    'juan@example.com',
    'maria@example.com',
    'pedro@example.com'
];

// Calcular con división equitativa
const result = expenseCalculationService.calculateExpense(
    expense,
    participants,
    StrategyTypes.EQUAL
);

// Resultado:
// {
//   expense: { amount: 100, paidBy: 'juan@example.com', ... },
//   splits: {
//     'juan@example.com': 33.33,
//     'maria@example.com': 33.33,
//     'pedro@example.com': 33.34  // Absorbe el residuo
//   },
//   strategy: 'EqualSplit',
//   metadata: { participantCount: 3, amountPerPerson: 33.33, ... }
// }
```

**2. PercentageSplitStrategy (División por Porcentajes)**

Divide el gasto según porcentajes personalizados.

```javascript
const expense = {
    amount: 100,
    paidBy: 'juan@example.com',
    description: 'Alquiler',
    category: 'RENT'
};

const participants = [
    'juan@example.com',
    'maria@example.com',
    'pedro@example.com'
];

// Calcular con porcentajes personalizados
const result = expenseCalculationService.calculateExpense(
    expense,
    participants,
    StrategyTypes.PERCENTAGE,
    {
        percentages: {
            'juan@example.com': 50,    // 50% = $50
            'maria@example.com': 30,   // 30% = $30
            'pedro@example.com': 20    // 20% = $20
        }
    }
);

// Validar porcentajes antes de usar
const validation = expenseCalculationService.validateStrategyOptions(
    StrategyTypes.PERCENTAGE,
    { percentages: { ... } },
    participants
);

if (!validation.valid) {
    console.error('Errores:', validation.errors);
}
```

**3. CustomSplitStrategy (División Personalizada)**

Asigna montos específicos a cada participante.

```javascript
const expense = {
    amount: 100,
    paidBy: 'juan@example.com',
    description: 'Transporte',
    category: 'TRANSPORT'
};

const participants = [
    'juan@example.com',
    'maria@example.com',
    'pedro@example.com'
];

// Calcular con montos personalizados
const result = expenseCalculationService.calculateExpense(
    expense,
    participants,
    StrategyTypes.CUSTOM,
    {
        customAmounts: {
            'juan@example.com': 45,
            'maria@example.com': 35,
            'pedro@example.com': 20
        }
    }
);

// Validar montos personalizados
const validation = expenseCalculationService.validateStrategyOptions(
    StrategyTypes.CUSTOM,
    { customAmounts: { ... } },
    participants,
    100  // Total amount
);
```

#### Calcular Balance de Viaje

```javascript
// Calcular balance total del viaje
const balance = expenseCalculationService.calculateTripBalance(trip);

// Resultado:
// {
//   balances: {
//     'juan@example.com': { paid: 150, owes: 100, balance: 50 },
//     'maria@example.com': { paid: 50, owes: 100, balance: -50 },
//     'pedro@example.com': { paid: 100, owes: 100, balance: 0 }
//   },
//   settlements: [
//     { from: 'maria@example.com', to: 'juan@example.com', amount: 50 }
//   ],
//   totalExpenses: 300,
//   participantCount: 3,
//   expenseCount: 5,
//   strategy: 'EqualSplit'
// }

// Generar resumen legible
const summary = expenseCalculationService.generateBalanceSummary(trip);
console.log(summary);
```

#### Cambiar Estrategia en Tiempo de Ejecución

```javascript
// Establecer estrategia por defecto
expenseCalculationService.setStrategy(StrategyTypes.PERCENTAGE);

// Calcular usando la estrategia actual
const result = expenseCalculationService.calculateExpense(expense, participants, null, options);

// O especificar estrategia para un cálculo específico
const result = expenseCalculationService.calculateExpense(
    expense, 
    participants, 
    StrategyTypes.EQUAL  // Usa esta estrategia solo para este cálculo
);
```

#### Utilidades

```javascript
// Obtener estrategias disponibles
const strategies = expenseCalculationService.getAvailableStrategies();
// [
//   { type: 'EQUAL', name: 'EqualSplit', description: '...' },
//   { type: 'PERCENTAGE', name: 'PercentageSplit', description: '...' },
//   { type: 'CUSTOM', name: 'CustomSplit', description: '...' }
// ]

// Generar opciones por defecto
const defaultOptions = expenseCalculationService.generateDefaultOptions(
    StrategyTypes.PERCENTAGE,
    participants,
    100
);
// { percentages: { 'user1': 33.33, 'user2': 33.33, 'user3': 33.34 } }

// Convertir entre estrategias
const customOptions = expenseCalculationService.convertStrategyOptions(
    { percentages: { 'user1': 50, 'user2': 50 } },
    StrategyTypes.PERCENTAGE,
    StrategyTypes.CUSTOM,
    100
);
// { customAmounts: { 'user1': 50, 'user2': 50 } }
```

### Ventajas
- Diferentes formas de dividir gastos
- Fácil agregar nuevas estrategias
- Código cliente desacoplado de algoritmos
- Selección dinámica de estrategia
- Cumple con el principio Open/Closed

---

## Diagrama de Arquitectura

```
┌─────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                        │
│  (React Components, Pages)                                   │
│                                                               │
│  - Usa Builders para crear objetos                          │
│  - Usa StorageService para persistencia                     │
│  - Usa NotificationService para eventos                     │
│  - Usa CalculationService para cálculos                     │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│                   APPLICATION LAYER                          │
│                                                               │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │  Services   │  │  Observers   │  │  Strategies  │       │
│  │             │  │              │  │              │       │
│  │ • Storage   │  │ • Subject    │  │ • Equal      │       │
│  │ • Notif.    │  │ • Participant│  │ • Percentage │       │
│  │ • Calc.     │  │ • Expense    │  │ • Custom     │       │
│  └─────────────┘  └──────────────┘  └──────────────┘       │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│                     DOMAIN LAYER                             │
│                                                               │
│  ┌─────────────┐  ┌──────────────┐                          │
│  │  Builders   │  │   Models     │                          │
│  │             │  │              │                          │
│  │ • Trip      │  │ • User       │                          │
│  │ • User      │  │ • Trip       │                          │
│  └─────────────┘  └──────────────┘                          │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│                 INFRASTRUCTURE LAYER                         │
│                                                               │
│  ┌─────────────┐  ┌──────────────┐                          │
│  │  Adapters   │  │   Database   │                          │
│  │             │  │              │                          │
│  │ • Storage   │  │ • MongoDB    │                          │
│  │ • LocalStor.│  │ • Connect    │                          │
│  │ • MongoDB   │  │              │                          │
│  └─────────────┘  └──────────────┘                          │
└─────────────────────────────────────────────────────────────┘
```

---

## Ejemplos de Uso Integrado

### Ejemplo 1: Crear y Guardar un Viaje

```javascript
import TripBuilder from '@/domain/builders/TripBuilder';
import { tripStorageService } from '@/application/services/storageService';
import tripNotificationService from '@/application/services/tripNotificationService';

// 1. Construir el viaje con Builder
const trip = new TripBuilder()
    .setName("Viaje a Cartagena")
    .setCurrency("COP")
    .setOrganizer("juan@example.com")
    .addParticipant("maria@example.com")
    .build();

// 2. Guardar usando Adapter
await tripStorageService.saveTrip(trip);

// 3. Notificar usando Observer
tripNotificationService.notifyTripCreated(trip);
```

### Ejemplo 2: Agregar Gasto y Calcular Balance

```javascript
import expenseCalculationService, { StrategyTypes } from '@/application/services/expenseCalculationService';
import { tripStorageService } from '@/application/services/storageService';
import tripNotificationService from '@/application/services/tripNotificationService';

// 1. Obtener el viaje
const trip = await tripStorageService.findTripByCode('ABC123');

// 2. Crear el gasto
const expense = {
    description: 'Cena en restaurante',
    amount: 150000,
    paidBy: 'juan@example.com',
    category: 'OUTINGS',
    date: new Date()
};

// 3. Calcular división con Strategy
const participants = [trip.organizer, ...trip.participants];
const calculation = expenseCalculationService.calculateExpense(
    expense,
    participants,
    StrategyTypes.EQUAL
);

// 4. Agregar al viaje
await tripStorageService.addExpense(trip.code, 'OUTINGS', expense);

// 5. Notificar con Observer
tripNotificationService.notifyExpenseAdded(
    trip.code,
    'OUTINGS',
    expense,
    trip
);

// 6. Calcular balance total
const balance = expenseCalculationService.calculateTripBalance(trip);
console.log(expenseCalculationService.generateBalanceSummary(trip));
```

### Ejemplo 3: Sistema Completo de Registro

```javascript
import UserBuilder from '@/domain/builders/UserBuilder';
import { userStorageService } from '@/application/services/storageService';

// 1. Construir usuario con Builder
const user = new UserBuilder()
    .setName("María")
    .setLastName("García")
    .setEmail("maria@example.com")
    .setPassword("SecurePass123!")
    .build();

// 2. Guardar con Adapter (automáticamente usa localStorage o MongoDB)
await userStorageService.saveUser(user);

// 3. Autenticar
const authenticatedUser = await userStorageService.authenticateUser(
    "maria@example.com",
    "SecurePass123!"
);

if (authenticatedUser) {
    console.log('Login exitoso:', authenticatedUser);
}
```

---

## 🎓 Resumen de Beneficios

| Patrón | Beneficio Principal | Ubicación |
|--------|-------------------|-----------|
| **Builder** | Construcción segura de objetos complejos | `src/domain/builders/` |
| **Adapter** | Flexibilidad entre fuentes de datos | `src/infrastructure/adapters/` |
| **Observer** | Sincronización automática de cambios | `src/application/observers/` |
| **Strategy** | Diferentes algoritmos de cálculo | `src/application/strategies/` |

---

## 📚 Referencias

- [Design Patterns: Elements of Reusable Object-Oriented Software](https://en.wikipedia.org/wiki/Design_Patterns) - Gang of Four
- [Refactoring Guru - Design Patterns](https://refactoring.guru/design-patterns)
- [Arquitectura Hexagonal](https://alistair.cockburn.us/hexagonal-architecture/)

---

**Desarrollado con ❤️ para TripBalance**
