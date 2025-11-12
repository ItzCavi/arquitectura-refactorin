/**
 * SERVICIO DE NOTIFICACIONES DE VIAJES
 * 
 * Propósito: Gestionar notificaciones de cambios en viajes usando el patrón Observer.
 * 
 * Este servicio actúa como punto central para:
 * - Registrar observers
 * - Notificar cambios en viajes
 * - Gestionar eventos de participantes y gastos
 * 
 * Ventajas:
 * - Centralización de notificaciones
 * - Fácil integración con componentes React
 * - Sincronización automática de datos
 * - Extensible con nuevos observers
 * 
 * Uso:
 * import tripNotificationService from '@/application/services/tripNotificationService';
 * 
 * // Registrar observers
 * tripNotificationService.initialize();
 * 
 * // Notificar cambios
 * tripNotificationService.notifyTripCreated(tripData);
 * 
 * Arquitectura Hexagonal - Capa de Aplicación
 */

import TripSubject, { TripEvents } from '../observers/TripSubject';
import ParticipantObserver from '../observers/ParticipantObserver';
import ExpenseObserver from '../observers/ExpenseObserver';

class TripNotificationService {
    constructor() {
        // Subject principal que gestiona los observers
        this.subject = new TripSubject();
        
        // Observers predefinidos
        this.participantObserver = null;
        this.expenseObserver = null;
        
        // Estado de inicialización
        this.initialized = false;
    }

    /**
     * Inicializa el servicio con observers predefinidos
     */
    initialize() {
        if (this.initialized) {
            console.warn('TripNotificationService already initialized');
            return;
        }

        // Crear y registrar observer de participantes
        this.participantObserver = new ParticipantObserver('MainParticipantObserver');
        this.subject.attach(this.participantObserver);

        // Crear y registrar observer de gastos
        this.expenseObserver = new ExpenseObserver('MainExpenseObserver');
        this.subject.attach(this.expenseObserver);

        this.initialized = true;
        console.log('TripNotificationService initialized with default observers');
    }

    /**
     * Asegura que el servicio esté inicializado
     * @private
     */
    _ensureInitialized() {
        if (!this.initialized) {
            this.initialize();
        }
    }

    // ==================== MÉTODOS DE NOTIFICACIÓN ====================

    /**
     * Notifica la creación de un viaje
     * @param {Object} trip - Datos del viaje creado
     */
    notifyTripCreated(trip) {
        this._ensureInitialized();
        this.subject.notify(TripEvents.TRIP_CREATED, { trip });
    }

    /**
     * Notifica la actualización de un viaje
     * @param {string} tripCode - Código del viaje
     * @param {Object} trip - Datos actualizados del viaje
     */
    notifyTripUpdated(tripCode, trip) {
        this._ensureInitialized();
        this.subject.notify(TripEvents.TRIP_UPDATED, { tripCode, trip });
    }

    /**
     * Notifica la eliminación de un viaje
     * @param {string} tripCode - Código del viaje eliminado
     */
    notifyTripDeleted(tripCode) {
        this._ensureInitialized();
        this.subject.notify(TripEvents.TRIP_DELETED, { tripCode });
    }

    /**
     * Notifica que un viaje fue completado
     * @param {string} tripCode - Código del viaje
     * @param {Object} trip - Datos del viaje
     */
    notifyTripCompleted(tripCode, trip) {
        this._ensureInitialized();
        this.subject.notify(TripEvents.TRIP_COMPLETED, { tripCode, trip });
    }

    /**
     * Notifica que un viaje fue cancelado
     * @param {string} tripCode - Código del viaje
     * @param {Object} trip - Datos del viaje
     */
    notifyTripCancelled(tripCode, trip) {
        this._ensureInitialized();
        this.subject.notify(TripEvents.TRIP_CANCELLED, { tripCode, trip });
    }

    /**
     * Notifica que se agregó un participante
     * @param {string} tripCode - Código del viaje
     * @param {string} participantEmail - Email del participante
     * @param {string} addedBy - Email de quien agregó al participante
     * @param {Object} trip - Datos actualizados del viaje
     */
    notifyParticipantAdded(tripCode, participantEmail, addedBy, trip) {
        this._ensureInitialized();
        this.subject.notify(TripEvents.PARTICIPANT_ADDED, {
            tripCode,
            participantEmail,
            addedBy,
            trip
        });
    }

    /**
     * Notifica que se removió un participante
     * @param {string} tripCode - Código del viaje
     * @param {string} participantEmail - Email del participante
     * @param {string} removedBy - Email de quien removió al participante
     * @param {Object} trip - Datos actualizados del viaje
     */
    notifyParticipantRemoved(tripCode, participantEmail, removedBy, trip) {
        this._ensureInitialized();
        this.subject.notify(TripEvents.PARTICIPANT_REMOVED, {
            tripCode,
            participantEmail,
            removedBy,
            trip
        });
    }

    /**
     * Notifica que un participante se unió al viaje
     * @param {string} tripCode - Código del viaje
     * @param {string} participantEmail - Email del participante
     * @param {Object} trip - Datos actualizados del viaje
     */
    notifyParticipantJoined(tripCode, participantEmail, trip) {
        this._ensureInitialized();
        this.subject.notify(TripEvents.PARTICIPANT_JOINED, {
            tripCode,
            participantEmail,
            trip
        });
    }

    /**
     * Notifica que se agregó un gasto
     * @param {string} tripCode - Código del viaje
     * @param {string} category - Categoría del gasto (RENT, OUTINGS, TRANSPORT)
     * @param {Object} expense - Datos del gasto
     * @param {Object} trip - Datos actualizados del viaje
     */
    notifyExpenseAdded(tripCode, category, expense, trip) {
        this._ensureInitialized();
        this.subject.notify(TripEvents.EXPENSE_ADDED, {
            tripCode,
            category,
            expense,
            trip
        });
    }

    /**
     * Notifica que se actualizó un gasto
     * @param {string} tripCode - Código del viaje
     * @param {string} category - Categoría del gasto
     * @param {string} expenseId - ID del gasto
     * @param {Object} updates - Actualizaciones del gasto
     * @param {Object} trip - Datos actualizados del viaje
     */
    notifyExpenseUpdated(tripCode, category, expenseId, updates, trip) {
        this._ensureInitialized();
        this.subject.notify(TripEvents.EXPENSE_UPDATED, {
            tripCode,
            category,
            expenseId,
            updates,
            trip
        });
    }

    /**
     * Notifica que se eliminó un gasto
     * @param {string} tripCode - Código del viaje
     * @param {string} category - Categoría del gasto
     * @param {string} expenseId - ID del gasto
     * @param {Object} trip - Datos actualizados del viaje
     */
    notifyExpenseDeleted(tripCode, category, expenseId, trip) {
        this._ensureInitialized();
        this.subject.notify(TripEvents.EXPENSE_DELETED, {
            tripCode,
            category,
            expenseId,
            trip
        });
    }

    /**
     * Notifica que se calculó el balance
     * @param {string} tripCode - Código del viaje
     * @param {Object} balance - Datos del balance calculado
     */
    notifyBalanceCalculated(tripCode, balance) {
        this._ensureInitialized();
        this.subject.notify(TripEvents.BALANCE_CALCULATED, {
            tripCode,
            balance
        });
    }

    /**
     * Notifica que se calculó la división de gastos
     * @param {string} tripCode - Código del viaje
     * @param {Object} split - Datos de la división
     */
    notifySplitCalculated(tripCode, split) {
        this._ensureInitialized();
        this.subject.notify(TripEvents.SPLIT_CALCULATED, {
            tripCode,
            split
        });
    }

    // ==================== GESTIÓN DE OBSERVERS ====================

    /**
     * Registra un observer personalizado
     * @param {TripObserver} observer - Observer a registrar
     * @returns {boolean}
     */
    attachObserver(observer) {
        this._ensureInitialized();
        return this.subject.attach(observer);
    }

    /**
     * Desregistra un observer
     * @param {TripObserver} observer - Observer a desregistrar
     * @returns {boolean}
     */
    detachObserver(observer) {
        this._ensureInitialized();
        return this.subject.detach(observer);
    }

    /**
     * Desregistra todos los observers
     */
    detachAllObservers() {
        this._ensureInitialized();
        this.subject.detachAll();
    }

    // ==================== CALLBACKS PERSONALIZADOS ====================

    /**
     * Establece un callback para cuando se agrega un participante
     * @param {Function} callback - Función a ejecutar
     */
    onParticipantAdded(callback) {
        this._ensureInitialized();
        if (this.participantObserver) {
            this.participantObserver.onParticipantAdded(callback);
        }
    }

    /**
     * Establece un callback para cuando se remueve un participante
     * @param {Function} callback - Función a ejecutar
     */
    onParticipantRemoved(callback) {
        this._ensureInitialized();
        if (this.participantObserver) {
            this.participantObserver.onParticipantRemoved(callback);
        }
    }

    /**
     * Establece un callback para cuando un participante se une
     * @param {Function} callback - Función a ejecutar
     */
    onParticipantJoined(callback) {
        this._ensureInitialized();
        if (this.participantObserver) {
            this.participantObserver.onParticipantJoined(callback);
        }
    }

    /**
     * Establece un callback para cuando se agrega un gasto
     * @param {Function} callback - Función a ejecutar
     */
    onExpenseAdded(callback) {
        this._ensureInitialized();
        if (this.expenseObserver) {
            this.expenseObserver.onExpenseAdded(callback);
        }
    }

    /**
     * Establece un callback para cuando se actualiza un gasto
     * @param {Function} callback - Función a ejecutar
     */
    onExpenseUpdated(callback) {
        this._ensureInitialized();
        if (this.expenseObserver) {
            this.expenseObserver.onExpenseUpdated(callback);
        }
    }

    /**
     * Establece un callback para cuando se elimina un gasto
     * @param {Function} callback - Función a ejecutar
     */
    onExpenseDeleted(callback) {
        this._ensureInitialized();
        if (this.expenseObserver) {
            this.expenseObserver.onExpenseDeleted(callback);
        }
    }

    /**
     * Establece un callback para cuando se calcula el balance
     * @param {Function} callback - Función a ejecutar
     */
    onBalanceCalculated(callback) {
        this._ensureInitialized();
        if (this.expenseObserver) {
            this.expenseObserver.onBalanceCalculated(callback);
        }
    }

    // ==================== INFORMACIÓN Y ESTADÍSTICAS ====================

    /**
     * Obtiene el historial de eventos
     * @param {number} limit - Número máximo de eventos
     * @returns {Array}
     */
    getEventHistory(limit = 10) {
        this._ensureInitialized();
        return this.subject.getEventHistory(limit);
    }

    /**
     * Obtiene eventos por tipo
     * @param {string} eventType - Tipo de evento
     * @param {number} limit - Número máximo de eventos
     * @returns {Array}
     */
    getEventsByType(eventType, limit = 10) {
        this._ensureInitialized();
        return this.subject.getEventsByType(eventType, limit);
    }

    /**
     * Obtiene el historial de participantes
     * @param {string} tripCode - Código del viaje (opcional)
     * @returns {Array}
     */
    getParticipantHistory(tripCode = null) {
        this._ensureInitialized();
        if (this.participantObserver) {
            return this.participantObserver.getParticipantHistory(tripCode);
        }
        return [];
    }

    /**
     * Obtiene el historial de gastos
     * @param {string} tripCode - Código del viaje (opcional)
     * @returns {Array}
     */
    getExpenseHistory(tripCode = null) {
        this._ensureInitialized();
        if (this.expenseObserver) {
            return this.expenseObserver.getExpenseHistory(tripCode);
        }
        return [];
    }

    /**
     * Obtiene el balance cacheado de un viaje
     * @param {string} tripCode - Código del viaje
     * @returns {Object|null}
     */
    getCachedBalance(tripCode) {
        this._ensureInitialized();
        if (this.expenseObserver) {
            return this.expenseObserver.getCachedBalance(tripCode);
        }
        return null;
    }

    /**
     * Obtiene estadísticas del servicio
     * @returns {Object}
     */
    getStats() {
        this._ensureInitialized();
        return {
            subject: this.subject.getStats(),
            participantObserver: this.participantObserver ? this.participantObserver.getStats() : null,
            expenseObserver: this.expenseObserver ? this.expenseObserver.getStats() : null
        };
    }

    /**
     * Limpia todos los historiales
     */
    clearAllHistory() {
        this._ensureInitialized();
        this.subject.clearHistory();
        if (this.participantObserver) {
            this.participantObserver.clearHistory();
        }
        if (this.expenseObserver) {
            this.expenseObserver.clearHistory();
        }
        console.log('All history cleared');
    }

    /**
     * Resetea el servicio
     */
    reset() {
        this.subject.detachAll();
        this.participantObserver = null;
        this.expenseObserver = null;
        this.initialized = false;
        console.log('TripNotificationService reset');
    }
}

// Exportar instancia singleton
const tripNotificationService = new TripNotificationService();

export default tripNotificationService;
export { TripEvents };
