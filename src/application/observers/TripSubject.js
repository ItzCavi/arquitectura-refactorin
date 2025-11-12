/**
 * PATRÓN OBSERVER: TripSubject
 * 
 * Propósito: Mantiene una lista de observers y los notifica cuando hay cambios.
 * 
 * El Subject es el objeto que es observado. Cuando su estado cambia,
 * notifica automáticamente a todos los observers registrados.
 * 
 * Ventajas:
 * - Gestión centralizada de notificaciones
 * - Permite agregar/remover observers dinámicamente
 * - Notificación automática a múltiples observers
 * - Historial de eventos para debugging
 * 
 * Uso:
 * const subject = new TripSubject();
 * subject.attach(observer1);
 * subject.attach(observer2);
 * subject.notify(TripEvents.TRIP_CREATED, tripData);
 * 
 * Arquitectura Hexagonal - Capa de Aplicación
 */

import { TripEvents } from './TripObserver';

class TripSubject {
    constructor() {
        // Lista de observers registrados
        this.observers = [];
        
        // Historial de eventos (útil para debugging)
        this.eventHistory = [];
        
        // Límite de eventos en el historial
        this.maxHistorySize = 100;
    }

    /**
     * Registra un observer para recibir notificaciones
     * @param {TripObserver} observer - Observer a registrar
     * @returns {boolean} - true si se registró correctamente
     */
    attach(observer) {
        if (!observer) {
            console.error('Cannot attach null observer');
            return false;
        }

        // Verificar que el observer tenga el método update
        if (typeof observer.update !== 'function') {
            console.error('Observer must implement update() method');
            return false;
        }

        // Verificar que no esté ya registrado
        const isAlreadyAttached = this.observers.some(
            obs => obs === observer || obs.getName() === observer.getName()
        );

        if (isAlreadyAttached) {
            console.warn(`Observer ${observer.getName()} is already attached`);
            return false;
        }

        this.observers.push(observer);
        console.log(`Observer ${observer.getName()} attached. Total observers: ${this.observers.length}`);
        return true;
    }

    /**
     * Desregistra un observer
     * @param {TripObserver} observer - Observer a desregistrar
     * @returns {boolean} - true si se desregistró correctamente
     */
    detach(observer) {
        if (!observer) {
            return false;
        }

        const initialLength = this.observers.length;
        
        // Filtrar el observer por referencia o por nombre
        this.observers = this.observers.filter(
            obs => obs !== observer && obs.getName() !== observer.getName()
        );

        const wasDetached = this.observers.length < initialLength;
        
        if (wasDetached) {
            console.log(`Observer ${observer.getName()} detached. Total observers: ${this.observers.length}`);
        }

        return wasDetached;
    }

    /**
     * Desregistra todos los observers
     */
    detachAll() {
        const count = this.observers.length;
        this.observers = [];
        console.log(`All ${count} observers detached`);
    }

    /**
     * Notifica a todos los observers sobre un evento
     * @param {string} event - Tipo de evento (usar TripEvents)
     * @param {Object} data - Datos relacionados con el evento
     */
    notify(event, data = {}) {
        if (!event) {
            console.error('Event type is required for notification');
            return;
        }

        // Agregar timestamp al evento
        const eventData = {
            event,
            data,
            timestamp: new Date().toISOString()
        };

        // Agregar al historial
        this._addToHistory(eventData);

        // Notificar a todos los observers activos
        let notifiedCount = 0;
        
        this.observers.forEach(observer => {
            try {
                // Solo notificar si el observer está activo
                if (observer.isObserverActive && observer.isObserverActive()) {
                    observer.update(event, data);
                    notifiedCount++;
                }
            } catch (error) {
                console.error(`Error notifying observer ${observer.getName()}:`, error);
            }
        });

        console.log(`Event ${event} notified to ${notifiedCount} observers`);
    }

    /**
     * Notifica de forma asíncrona a todos los observers
     * @param {string} event - Tipo de evento
     * @param {Object} data - Datos del evento
     * @returns {Promise<void>}
     */
    async notifyAsync(event, data = {}) {
        if (!event) {
            console.error('Event type is required for notification');
            return;
        }

        const eventData = {
            event,
            data,
            timestamp: new Date().toISOString()
        };

        this._addToHistory(eventData);

        const notifications = this.observers
            .filter(observer => observer.isObserverActive && observer.isObserverActive())
            .map(async observer => {
                try {
                    await observer.update(event, data);
                } catch (error) {
                    console.error(`Error notifying observer ${observer.getName()}:`, error);
                }
            });

        await Promise.all(notifications);
        console.log(`Event ${event} notified asynchronously to ${notifications.length} observers`);
    }

    /**
     * Agrega un evento al historial
     * @param {Object} eventData - Datos del evento
     * @private
     */
    _addToHistory(eventData) {
        this.eventHistory.push(eventData);

        // Mantener el historial dentro del límite
        if (this.eventHistory.length > this.maxHistorySize) {
            this.eventHistory.shift(); // Remover el evento más antiguo
        }
    }

    /**
     * Obtiene el historial de eventos
     * @param {number} limit - Número máximo de eventos a retornar
     * @returns {Array} - Array de eventos
     */
    getEventHistory(limit = 10) {
        return this.eventHistory.slice(-limit);
    }

    /**
     * Obtiene eventos del historial por tipo
     * @param {string} eventType - Tipo de evento a filtrar
     * @param {number} limit - Número máximo de eventos
     * @returns {Array} - Array de eventos filtrados
     */
    getEventsByType(eventType, limit = 10) {
        return this.eventHistory
            .filter(e => e.event === eventType)
            .slice(-limit);
    }

    /**
     * Limpia el historial de eventos
     */
    clearHistory() {
        this.eventHistory = [];
        console.log('Event history cleared');
    }

    /**
     * Obtiene el número de observers registrados
     * @returns {number}
     */
    getObserverCount() {
        return this.observers.length;
    }

    /**
     * Obtiene el número de observers activos
     * @returns {number}
     */
    getActiveObserverCount() {
        return this.observers.filter(
            obs => obs.isObserverActive && obs.isObserverActive()
        ).length;
    }

    /**
     * Obtiene la lista de nombres de observers registrados
     * @returns {Array<string>}
     */
    getObserverNames() {
        return this.observers.map(obs => obs.getName());
    }

    /**
     * Verifica si un observer está registrado
     * @param {string} observerName - Nombre del observer
     * @returns {boolean}
     */
    hasObserver(observerName) {
        return this.observers.some(obs => obs.getName() === observerName);
    }

    /**
     * Obtiene estadísticas del subject
     * @returns {Object}
     */
    getStats() {
        return {
            totalObservers: this.getObserverCount(),
            activeObservers: this.getActiveObserverCount(),
            eventHistorySize: this.eventHistory.length,
            observers: this.getObserverNames()
        };
    }
}

export default TripSubject;
export { TripEvents };
