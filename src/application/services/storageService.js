/**
 * SERVICIO DE ALMACENAMIENTO
 * 
 * Propósito: Proporcionar una capa de abstracción para operaciones de almacenamiento.
 * Utiliza el patrón Adapter para trabajar con diferentes fuentes de datos.
 * 
 * Este servicio permite cambiar entre localStorage y MongoDB sin modificar
 * el código cliente, simplemente cambiando el adaptador configurado.
 * 
 * Uso:
 * import { userStorage, tripStorage } from '@/application/services/storageService';
 * 
 * // Guardar usuario
 * await userStorage.save('user@example.com', userData);
 * 
 * // Buscar usuario
 * const user = await userStorage.find('user@example.com');
 * 
 * Arquitectura Hexagonal - Capa de Aplicación
 */

import LocalStorageAdapter from '@/infrastructure/adapters/LocalStorageAdapter';
import MongoDBAdapter from '@/infrastructure/adapters/MongoDBAdapter';
import User from '@/domain/models/User';
import Trip from '@/domain/models/Trip';

/**
 * Configuración de adaptadores
 * Cambia entre 'localStorage' y 'mongodb' según el entorno
 */
const STORAGE_TYPE = process.env.NEXT_PUBLIC_STORAGE_TYPE || 'localStorage';

/**
 * Factory para crear adaptadores según el tipo configurado
 * @param {string} namespace - Namespace para localStorage
 * @param {Object} model - Modelo de Mongoose para MongoDB
 * @param {string} keyField - Campo clave para MongoDB
 * @returns {StorageAdapter} - Adaptador configurado
 */
function createStorageAdapter(namespace, model, keyField = 'email') {
    // En el servidor, siempre usar MongoDB si está disponible
    if (typeof window === 'undefined' && model) {
        return new MongoDBAdapter(model, keyField);
    }

    // En el cliente, usar el tipo configurado
    if (STORAGE_TYPE === 'mongodb' && model) {
        return new MongoDBAdapter(model, keyField);
    }

    // Por defecto, usar localStorage
    return new LocalStorageAdapter(namespace);
}

/**
 * Adaptador para usuarios
 * Usa localStorage en el cliente y puede cambiar a MongoDB
 */
export const userStorage = createStorageAdapter('users', User, 'email');

/**
 * Adaptador para viajes
 * Usa localStorage en el cliente y puede cambiar a MongoDB
 */
export const tripStorage = createStorageAdapter('trips', Trip, 'code');

/**
 * Clase de servicio para operaciones de usuario
 */
class UserStorageService {
    constructor(adapter) {
        this.adapter = adapter;
    }

    /**
     * Guarda un usuario
     * @param {Object} userData - Datos del usuario
     * @returns {Promise<Object>} - Usuario guardado
     */
    async saveUser(userData) {
        if (!userData.email) {
            throw new Error('User email is required');
        }
        return await this.adapter.save(userData.email, userData);
    }

    /**
     * Busca un usuario por email
     * @param {string} email - Email del usuario
     * @returns {Promise<Object|null>} - Usuario encontrado o null
     */
    async findUserByEmail(email) {
        return await this.adapter.find(email);
    }

    /**
     * Busca un usuario por criterio
     * @param {Object} criteria - Criterios de búsqueda
     * @returns {Promise<Object|null>} - Usuario encontrado o null
     */
    async findUser(criteria) {
        return await this.adapter.findOne(criteria);
    }

    /**
     * Obtiene todos los usuarios
     * @returns {Promise<Array>} - Array de usuarios
     */
    async getAllUsers() {
        return await this.adapter.getAll();
    }

    /**
     * Actualiza un usuario
     * @param {string} email - Email del usuario
     * @param {Object} updates - Datos a actualizar
     * @returns {Promise<Object>} - Usuario actualizado
     */
    async updateUser(email, updates) {
        return await this.adapter.update(email, updates);
    }

    /**
     * Elimina un usuario
     * @param {string} email - Email del usuario
     * @returns {Promise<boolean>} - true si se eliminó
     */
    async deleteUser(email) {
        return await this.adapter.delete(email);
    }

    /**
     * Verifica si existe un usuario
     * @param {string} email - Email del usuario
     * @returns {Promise<boolean>} - true si existe
     */
    async userExists(email) {
        return await this.adapter.exists(email);
    }

    /**
     * Autentica un usuario
     * @param {string} email - Email del usuario
     * @param {string} password - Contraseña del usuario
     * @returns {Promise<Object|null>} - Usuario si las credenciales son válidas
     */
    async authenticateUser(email, password) {
        const user = await this.findUserByEmail(email);
        
        if (!user) {
            return null;
        }

        // TODO: En producción, usar bcrypt para comparar contraseñas hasheadas
        if (user.password === password) {
            // No retornar la contraseña
            const { password: _, ...userWithoutPassword } = user;
            return userWithoutPassword;
        }

        return null;
    }
}

/**
 * Clase de servicio para operaciones de viaje
 */
class TripStorageService {
    constructor(adapter) {
        this.adapter = adapter;
    }

    /**
     * Guarda un viaje
     * @param {Object} tripData - Datos del viaje
     * @returns {Promise<Object>} - Viaje guardado
     */
    async saveTrip(tripData) {
        if (!tripData.code) {
            throw new Error('Trip code is required');
        }
        return await this.adapter.save(tripData.code, tripData);
    }

    /**
     * Busca un viaje por código
     * @param {string} code - Código del viaje
     * @returns {Promise<Object|null>} - Viaje encontrado o null
     */
    async findTripByCode(code) {
        return await this.adapter.find(code);
    }

    /**
     * Busca viajes por organizador
     * @param {string} organizerEmail - Email del organizador
     * @returns {Promise<Array>} - Array de viajes
     */
    async findTripsByOrganizer(organizerEmail) {
        return await this.adapter.findAll({ organizer: organizerEmail });
    }

    /**
     * Busca viajes donde el usuario es participante
     * @param {string} userEmail - Email del usuario
     * @returns {Promise<Array>} - Array de viajes
     */
    async findTripsByParticipant(userEmail) {
        const allTrips = await this.adapter.getAll();
        return allTrips.filter(trip => 
            trip.participants && trip.participants.includes(userEmail)
        );
    }

    /**
     * Busca todos los viajes de un usuario (como organizador o participante)
     * @param {string} userEmail - Email del usuario
     * @returns {Promise<Array>} - Array de viajes
     */
    async findUserTrips(userEmail) {
        const allTrips = await this.adapter.getAll();
        return allTrips.filter(trip => 
            trip.organizer === userEmail || 
            (trip.participants && trip.participants.includes(userEmail))
        );
    }

    /**
     * Obtiene todos los viajes
     * @returns {Promise<Array>} - Array de viajes
     */
    async getAllTrips() {
        return await this.adapter.getAll();
    }

    /**
     * Actualiza un viaje
     * @param {string} code - Código del viaje
     * @param {Object} updates - Datos a actualizar
     * @returns {Promise<Object>} - Viaje actualizado
     */
    async updateTrip(code, updates) {
        return await this.adapter.update(code, updates);
    }

    /**
     * Elimina un viaje
     * @param {string} code - Código del viaje
     * @returns {Promise<boolean>} - true si se eliminó
     */
    async deleteTrip(code) {
        return await this.adapter.delete(code);
    }

    /**
     * Verifica si existe un viaje
     * @param {string} code - Código del viaje
     * @returns {Promise<boolean>} - true si existe
     */
    async tripExists(code) {
        return await this.adapter.exists(code);
    }

    /**
     * Agrega un participante a un viaje
     * @param {string} code - Código del viaje
     * @param {string} participantEmail - Email del participante
     * @returns {Promise<Object>} - Viaje actualizado
     */
    async addParticipant(code, participantEmail) {
        const trip = await this.findTripByCode(code);
        
        if (!trip) {
            throw new Error('Trip not found');
        }

        if (!trip.participants) {
            trip.participants = [];
        }

        if (trip.participants.includes(participantEmail)) {
            throw new Error('Participant already in trip');
        }

        if (trip.organizer === participantEmail) {
            throw new Error('Organizer cannot be added as participant');
        }

        trip.participants.push(participantEmail);
        return await this.updateTrip(code, trip);
    }

    /**
     * Agrega un gasto a un viaje
     * @param {string} code - Código del viaje
     * @param {string} category - Categoría del gasto
     * @param {Object} expense - Datos del gasto
     * @returns {Promise<Object>} - Viaje actualizado
     */
    async addExpense(code, category, expense) {
        const trip = await this.findTripByCode(code);
        
        if (!trip) {
            throw new Error('Trip not found');
        }

        if (!['RENT', 'OUTINGS', 'TRANSPORT'].includes(category)) {
            throw new Error('Invalid expense category');
        }

        if (!trip.expenses) {
            trip.expenses = { RENT: [], OUTINGS: [], TRANSPORT: [] };
        }

        if (!trip.expenses[category]) {
            trip.expenses[category] = [];
        }

        trip.expenses[category].push({
            ...expense,
            date: expense.date || new Date().toISOString()
        });

        return await this.updateTrip(code, trip);
    }
}

// Exportar instancias de los servicios
export const userStorageService = new UserStorageService(userStorage);
export const tripStorageService = new TripStorageService(tripStorage);

// Exportar clases para testing o uso personalizado
export { UserStorageService, TripStorageService };
