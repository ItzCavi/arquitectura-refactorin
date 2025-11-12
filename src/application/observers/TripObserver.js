/**
 * PATRÓN OBSERVER: TripObserver (Clase Base)
 * 
 * Propósito: Define la interfaz para los observadores que reaccionan a cambios en viajes.
 * 
 * El patrón Observer permite que múltiples objetos (observers) sean notificados
 * automáticamente cuando el estado de un objeto (subject) cambia.
 * 
 * Ventajas:
 * - Desacoplamiento entre el subject y los observers
 * - Notificaciones automáticas de cambios
 * - Fácil agregar nuevos observers sin modificar el subject
 * - Sincronización de datos en tiempo real
 * 
 * Uso:
 * class MyObserver extends TripObserver {
 *   update(event, data) {
 *     console.log('Trip changed:', event, data);
 *   }
 * }
 * 
 * Arquitectura Hexagonal - Capa de Aplicación
 */

class TripObserver {
    /**
     * Constructor del observer
     * @param {string} name - Nombre identificador del observer
     */
    constructor(name = 'Observer') {
        this.name = name;
        this.isActive = true;
    }

    /**
     * Método que se llama cuando el subject notifica un cambio
     * Este método debe ser implementado por las subclases
     * 
     * @param {string} event - Tipo de evento (TRIP_CREATED, TRIP_UPDATED, etc.)
     * @param {Object} data - Datos relacionados con el evento
     */
    update(event, data) {
        throw new Error('Method update() must be implemented by subclass');
    }

    /**
     * Activa el observer para recibir notificaciones
     */
    activate() {
        this.isActive = true;
    }

    /**
     * Desactiva el observer temporalmente
     */
    deactivate() {
        this.isActive = false;
    }

    /**
     * Verifica si el observer está activo
     * @returns {boolean}
     */
    isObserverActive() {
        return this.isActive;
    }

    /**
     * Obtiene el nombre del observer
     * @returns {string}
     */
    getName() {
        return this.name;
    }
}

/**
 * Tipos de eventos que pueden ser observados
 */
export const TripEvents = {
    // Eventos de viaje
    TRIP_CREATED: 'TRIP_CREATED',
    TRIP_UPDATED: 'TRIP_UPDATED',
    TRIP_DELETED: 'TRIP_DELETED',
    TRIP_COMPLETED: 'TRIP_COMPLETED',
    TRIP_CANCELLED: 'TRIP_CANCELLED',
    
    // Eventos de participantes
    PARTICIPANT_ADDED: 'PARTICIPANT_ADDED',
    PARTICIPANT_REMOVED: 'PARTICIPANT_REMOVED',
    PARTICIPANT_JOINED: 'PARTICIPANT_JOINED',
    
    // Eventos de gastos
    EXPENSE_ADDED: 'EXPENSE_ADDED',
    EXPENSE_UPDATED: 'EXPENSE_UPDATED',
    EXPENSE_DELETED: 'EXPENSE_DELETED',
    
    // Eventos de cálculos
    BALANCE_CALCULATED: 'BALANCE_CALCULATED',
    SPLIT_CALCULATED: 'SPLIT_CALCULATED'
};

export default TripObserver;
