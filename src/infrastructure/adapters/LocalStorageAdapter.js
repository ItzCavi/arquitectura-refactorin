/**
 * PATRÓN ADAPTER: LocalStorageAdapter
 * 
 * Propósito: Adaptar localStorage del navegador a la interfaz StorageAdapter.
 * Implementa operaciones CRUD usando localStorage como fuente de datos.
 * 
 * Ventajas:
 * - Funciona sin conexión a internet
 * - Rápido acceso a datos
 * - Útil para desarrollo y testing
 * - Compatible con la interfaz StorageAdapter
 * 
 * Uso:
 * const storage = new LocalStorageAdapter('users');
 * await storage.save('user@example.com', userData);
 * const user = await storage.find('user@example.com');
 * 
 * Arquitectura Hexagonal - Capa de Infraestructura
 */

import StorageAdapter from './StorageAdapter';

class LocalStorageAdapter extends StorageAdapter {
    /**
     * Constructor del adaptador
     * @param {string} namespace - Prefijo para las claves en localStorage
     */
    constructor(namespace = 'app') {
        super();
        this.namespace = namespace;
        this.separator = ':';
    }

    /**
     * Genera la clave completa con el namespace
     * @param {string} key - Clave base
     * @returns {string} - Clave con namespace
     * @private
     */
    _getFullKey(key) {
        return `${this.namespace}${this.separator}${key}`;
    }

    /**
     * Verifica si estamos en un entorno de navegador
     * @returns {boolean}
     * @private
     */
    _isClient() {
        return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
    }

    /**
     * Guarda un elemento en localStorage
     * @param {string} key - Clave única del elemento
     * @param {Object} data - Datos a guardar
     * @returns {Promise<Object>} - Elemento guardado
     */
    async save(key, data) {
        if (!this._isClient()) {
            throw new Error('localStorage is not available in this environment');
        }

        if (!key) {
            throw new Error('Key is required');
        }

        if (!data) {
            throw new Error('Data is required');
        }

        try {
            const fullKey = this._getFullKey(key);
            const serializedData = JSON.stringify(data);
            localStorage.setItem(fullKey, serializedData);
            return data;
        } catch (error) {
            console.error('Error saving to localStorage:', error);
            throw new Error(`Failed to save data: ${error.message}`);
        }
    }

    /**
     * Busca un elemento por su clave
     * @param {string} key - Clave del elemento
     * @returns {Promise<Object|null>} - Elemento encontrado o null
     */
    async find(key) {
        if (!this._isClient()) {
            return null;
        }

        if (!key) {
            return null;
        }

        try {
            const fullKey = this._getFullKey(key);
            const serializedData = localStorage.getItem(fullKey);
            
            if (!serializedData) {
                return null;
            }

            return JSON.parse(serializedData);
        } catch (error) {
            console.error('Error reading from localStorage:', error);
            return null;
        }
    }

    /**
     * Busca un elemento por un criterio específico
     * @param {Object} criteria - Criterios de búsqueda
     * @returns {Promise<Object|null>} - Elemento encontrado o null
     */
    async findOne(criteria) {
        if (!this._isClient()) {
            return null;
        }

        try {
            const allItems = await this.getAll();
            
            // Buscar el primer elemento que coincida con todos los criterios
            const found = allItems.find(item => {
                return Object.keys(criteria).every(key => {
                    // Comparación case-insensitive para strings
                    if (typeof item[key] === 'string' && typeof criteria[key] === 'string') {
                        return item[key].toLowerCase() === criteria[key].toLowerCase();
                    }
                    return item[key] === criteria[key];
                });
            });

            return found || null;
        } catch (error) {
            console.error('Error finding item in localStorage:', error);
            return null;
        }
    }

    /**
     * Busca todos los elementos que coincidan con un criterio
     * @param {Object} criteria - Criterios de búsqueda (opcional)
     * @returns {Promise<Array>} - Array de elementos encontrados
     */
    async findAll(criteria = {}) {
        if (!this._isClient()) {
            return [];
        }

        try {
            const allItems = await this.getAll();
            
            // Si no hay criterios, retornar todos
            if (Object.keys(criteria).length === 0) {
                return allItems;
            }

            // Filtrar elementos que coincidan con los criterios
            return allItems.filter(item => {
                return Object.keys(criteria).every(key => {
                    // Comparación case-insensitive para strings
                    if (typeof item[key] === 'string' && typeof criteria[key] === 'string') {
                        return item[key].toLowerCase() === criteria[key].toLowerCase();
                    }
                    return item[key] === criteria[key];
                });
            });
        } catch (error) {
            console.error('Error finding items in localStorage:', error);
            return [];
        }
    }

    /**
     * Actualiza un elemento existente
     * @param {string} key - Clave del elemento
     * @param {Object} data - Nuevos datos
     * @returns {Promise<Object>} - Elemento actualizado
     */
    async update(key, data) {
        if (!this._isClient()) {
            throw new Error('localStorage is not available in this environment');
        }

        if (!key) {
            throw new Error('Key is required');
        }

        try {
            const existing = await this.find(key);
            
            if (!existing) {
                throw new Error(`Item with key ${key} not found`);
            }

            // Combinar datos existentes con nuevos datos
            const updatedData = {
                ...existing,
                ...data,
                updatedAt: new Date().toISOString()
            };

            await this.save(key, updatedData);
            return updatedData;
        } catch (error) {
            console.error('Error updating item in localStorage:', error);
            throw new Error(`Failed to update data: ${error.message}`);
        }
    }

    /**
     * Elimina un elemento del almacenamiento
     * @param {string} key - Clave del elemento
     * @returns {Promise<boolean>} - true si se eliminó correctamente
     */
    async delete(key) {
        if (!this._isClient()) {
            return false;
        }

        if (!key) {
            return false;
        }

        try {
            const fullKey = this._getFullKey(key);
            localStorage.removeItem(fullKey);
            return true;
        } catch (error) {
            console.error('Error deleting from localStorage:', error);
            return false;
        }
    }

    /**
     * Verifica si existe un elemento con la clave dada
     * @param {string} key - Clave del elemento
     * @returns {Promise<boolean>} - true si existe
     */
    async exists(key) {
        if (!this._isClient()) {
            return false;
        }

        const item = await this.find(key);
        return item !== null;
    }

    /**
     * Obtiene todos los elementos del namespace actual
     * @returns {Promise<Array>} - Array de todos los elementos
     */
    async getAll() {
        if (!this._isClient()) {
            return [];
        }

        try {
            const items = [];
            const prefix = `${this.namespace}${this.separator}`;

            // Iterar sobre todas las claves en localStorage
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                
                // Solo procesar claves que pertenezcan a este namespace
                if (key && key.startsWith(prefix)) {
                    const serializedData = localStorage.getItem(key);
                    if (serializedData) {
                        try {
                            const data = JSON.parse(serializedData);
                            items.push(data);
                        } catch (parseError) {
                            console.warn(`Failed to parse item with key ${key}:`, parseError);
                        }
                    }
                }
            }

            return items;
        } catch (error) {
            console.error('Error getting all items from localStorage:', error);
            return [];
        }
    }

    /**
     * Limpia todos los elementos del namespace actual
     * @returns {Promise<boolean>} - true si se limpió correctamente
     */
    async clear() {
        if (!this._isClient()) {
            return false;
        }

        try {
            const prefix = `${this.namespace}${this.separator}`;
            const keysToRemove = [];

            // Recolectar todas las claves del namespace
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.startsWith(prefix)) {
                    keysToRemove.push(key);
                }
            }

            // Eliminar todas las claves recolectadas
            keysToRemove.forEach(key => localStorage.removeItem(key));
            
            return true;
        } catch (error) {
            console.error('Error clearing localStorage:', error);
            return false;
        }
    }

    /**
     * Cuenta el número de elementos que coinciden con un criterio
     * @param {Object} criteria - Criterios de búsqueda (opcional)
     * @returns {Promise<number>} - Número de elementos
     */
    async count(criteria = {}) {
        const items = await this.findAll(criteria);
        return items.length;
    }

    /**
     * Obtiene todas las claves del namespace actual
     * @returns {Promise<Array<string>>} - Array de claves
     */
    async getKeys() {
        if (!this._isClient()) {
            return [];
        }

        try {
            const keys = [];
            const prefix = `${this.namespace}${this.separator}`;

            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.startsWith(prefix)) {
                    // Remover el prefijo del namespace
                    const cleanKey = key.substring(prefix.length);
                    keys.push(cleanKey);
                }
            }

            return keys;
        } catch (error) {
            console.error('Error getting keys from localStorage:', error);
            return [];
        }
    }
}

export default LocalStorageAdapter;
