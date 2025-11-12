/**
 * PATRÓN OBSERVER: ParticipantObserver
 * 
 * Propósito: Observer específico para reaccionar a cambios relacionados con participantes.
 * 
 * Este observer se activa cuando:
 * - Se agrega un nuevo participante a un viaje
 * - Se remueve un participante de un viaje
 * - Un participante se une a un viaje
 * 
 * Ventajas:
 * - Sincronización automática de datos de participantes
 * - Notificaciones en tiempo real
 * - Actualización de UI automática
 * - Logging de cambios de participantes
 * 
 * Uso:
 * const observer = new ParticipantObserver('ParticipantTracker');
 * tripSubject.attach(observer);
 * 
 * Arquitectura Hexagonal - Capa de Aplicación
 */

import TripObserver, { TripEvents } from './TripObserver';

class ParticipantObserver extends TripObserver {
    constructor(name = 'ParticipantObserver') {
        super(name);
        
        // Callbacks personalizados para diferentes eventos
        this.callbacks = {
            onParticipantAdded: null,
            onParticipantRemoved: null,
            onParticipantJoined: null
        };

        // Historial de cambios de participantes
        this.participantHistory = [];
    }

    /**
     * Método principal que reacciona a eventos
     * @param {string} event - Tipo de evento
     * @param {Object} data - Datos del evento
     */
    update(event, data) {
        if (!this.isActive) {
            return;
        }

        // Registrar el evento
        this._logEvent(event, data);

        // Reaccionar según el tipo de evento
        switch (event) {
            case TripEvents.PARTICIPANT_ADDED:
                this._handleParticipantAdded(data);
                break;

            case TripEvents.PARTICIPANT_REMOVED:
                this._handleParticipantRemoved(data);
                break;

            case TripEvents.PARTICIPANT_JOINED:
                this._handleParticipantJoined(data);
                break;

            case TripEvents.TRIP_CREATED:
                this._handleTripCreated(data);
                break;

            case TripEvents.TRIP_DELETED:
                this._handleTripDeleted(data);
                break;

            default:
                // Ignorar otros eventos
                break;
        }
    }

    /**
     * Maneja el evento de participante agregado
     * @param {Object} data - Datos del evento
     * @private
     */
    _handleParticipantAdded(data) {
        const { tripCode, participantEmail, addedBy, trip } = data;

        console.log(`[${this.name}] Participant ${participantEmail} added to trip ${tripCode}`);

        // Agregar al historial
        this.participantHistory.push({
            action: 'ADDED',
            tripCode,
            participantEmail,
            addedBy,
            timestamp: new Date().toISOString()
        });

        // Ejecutar callback personalizado si existe
        if (this.callbacks.onParticipantAdded) {
            try {
                this.callbacks.onParticipantAdded({
                    tripCode,
                    participantEmail,
                    addedBy,
                    trip
                });
            } catch (error) {
                console.error('Error in onParticipantAdded callback:', error);
            }
        }

        // Actualizar localStorage si estamos en el cliente
        if (typeof window !== 'undefined') {
            this._updateLocalStorage(tripCode, trip);
        }
    }

    /**
     * Maneja el evento de participante removido
     * @param {Object} data - Datos del evento
     * @private
     */
    _handleParticipantRemoved(data) {
        const { tripCode, participantEmail, removedBy, trip } = data;

        console.log(`[${this.name}] Participant ${participantEmail} removed from trip ${tripCode}`);

        // Agregar al historial
        this.participantHistory.push({
            action: 'REMOVED',
            tripCode,
            participantEmail,
            removedBy,
            timestamp: new Date().toISOString()
        });

        // Ejecutar callback personalizado si existe
        if (this.callbacks.onParticipantRemoved) {
            try {
                this.callbacks.onParticipantRemoved({
                    tripCode,
                    participantEmail,
                    removedBy,
                    trip
                });
            } catch (error) {
                console.error('Error in onParticipantRemoved callback:', error);
            }
        }

        // Actualizar localStorage si estamos en el cliente
        if (typeof window !== 'undefined') {
            this._updateLocalStorage(tripCode, trip);
        }
    }

    /**
     * Maneja el evento de participante que se une
     * @param {Object} data - Datos del evento
     * @private
     */
    _handleParticipantJoined(data) {
        const { tripCode, participantEmail, trip } = data;

        console.log(`[${this.name}] Participant ${participantEmail} joined trip ${tripCode}`);

        // Agregar al historial
        this.participantHistory.push({
            action: 'JOINED',
            tripCode,
            participantEmail,
            timestamp: new Date().toISOString()
        });

        // Ejecutar callback personalizado si existe
        if (this.callbacks.onParticipantJoined) {
            try {
                this.callbacks.onParticipantJoined({
                    tripCode,
                    participantEmail,
                    trip
                });
            } catch (error) {
                console.error('Error in onParticipantJoined callback:', error);
            }
        }

        // Actualizar localStorage si estamos en el cliente
        if (typeof window !== 'undefined') {
            this._updateLocalStorage(tripCode, trip);
        }
    }

    /**
     * Maneja el evento de viaje creado
     * @param {Object} data - Datos del evento
     * @private
     */
    _handleTripCreated(data) {
        const { trip } = data;

        if (trip && trip.participants && trip.participants.length > 0) {
            console.log(`[${this.name}] Trip ${trip.code} created with ${trip.participants.length} participants`);
        }
    }

    /**
     * Maneja el evento de viaje eliminado
     * @param {Object} data - Datos del evento
     * @private
     */
    _handleTripDeleted(data) {
        const { tripCode } = data;

        console.log(`[${this.name}] Trip ${tripCode} deleted, cleaning up participant data`);

        // Limpiar historial relacionado con este viaje
        this.participantHistory = this.participantHistory.filter(
            entry => entry.tripCode !== tripCode
        );
    }

    /**
     * Actualiza el viaje en localStorage
     * @param {string} tripCode - Código del viaje
     * @param {Object} trip - Datos del viaje
     * @private
     */
    _updateLocalStorage(tripCode, trip) {
        try {
            // Actualizar en el usuario actual
            const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
            
            if (currentUser.Trips) {
                const tripIndex = currentUser.Trips.findIndex(t => t.code === tripCode);
                if (tripIndex !== -1) {
                    currentUser.Trips[tripIndex] = trip;
                    localStorage.setItem('currentUser', JSON.stringify(currentUser));
                }
            }

            // Actualizar en todos los usuarios que participan en el viaje
            Object.keys(localStorage).forEach(key => {
                if (key.includes('@')) { // Es un email (usuario)
                    try {
                        const user = JSON.parse(localStorage.getItem(key));
                        if (user.Trips) {
                            const userTripIndex = user.Trips.findIndex(t => t.code === tripCode);
                            if (userTripIndex !== -1) {
                                user.Trips[userTripIndex] = trip;
                                localStorage.setItem(key, JSON.stringify(user));
                            }
                        }
                    } catch (error) {
                        // Ignorar errores de parsing
                    }
                }
            });
        } catch (error) {
            console.error('Error updating localStorage:', error);
        }
    }

    /**
     * Registra un evento en el log
     * @param {string} event - Tipo de evento
     * @param {Object} data - Datos del evento
     * @private
     */
    _logEvent(event, data) {
        console.log(`[${this.name}] Event received:`, event, data);
    }

    /**
     * Establece un callback para cuando se agrega un participante
     * @param {Function} callback - Función a ejecutar
     */
    onParticipantAdded(callback) {
        if (typeof callback === 'function') {
            this.callbacks.onParticipantAdded = callback;
        }
    }

    /**
     * Establece un callback para cuando se remueve un participante
     * @param {Function} callback - Función a ejecutar
     */
    onParticipantRemoved(callback) {
        if (typeof callback === 'function') {
            this.callbacks.onParticipantRemoved = callback;
        }
    }

    /**
     * Establece un callback para cuando un participante se une
     * @param {Function} callback - Función a ejecutar
     */
    onParticipantJoined(callback) {
        if (typeof callback === 'function') {
            this.callbacks.onParticipantJoined = callback;
        }
    }

    /**
     * Obtiene el historial de cambios de participantes
     * @param {string} tripCode - Código del viaje (opcional)
     * @returns {Array}
     */
    getParticipantHistory(tripCode = null) {
        if (tripCode) {
            return this.participantHistory.filter(entry => entry.tripCode === tripCode);
        }
        return [...this.participantHistory];
    }

    /**
     * Limpia el historial de participantes
     */
    clearHistory() {
        this.participantHistory = [];
    }

    /**
     * Obtiene estadísticas de participantes
     * @returns {Object}
     */
    getStats() {
        const stats = {
            totalEvents: this.participantHistory.length,
            added: this.participantHistory.filter(e => e.action === 'ADDED').length,
            removed: this.participantHistory.filter(e => e.action === 'REMOVED').length,
            joined: this.participantHistory.filter(e => e.action === 'JOINED').length
        };

        return stats;
    }
}

export default ParticipantObserver;
