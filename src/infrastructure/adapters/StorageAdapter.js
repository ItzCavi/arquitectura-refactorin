/**
 * PATRÓN ADAPTER: StorageAdapter (Interfaz Base)
 * 
 * Propósito: Definir una interfaz común para diferentes sistemas de almacenamiento.
 * Permite cambiar entre localStorage y MongoDB sin modificar la lógica de negocio.
 * 
 * Ventajas:
 * - Abstracción de la fuente de datos
 * - Facilita el testing con mocks
 * - Permite cambiar de tecnología sin afectar el código cliente
 * - Cumple con el principio de inversión de dependencias
 * 
 * Implementaciones:
 * - LocalStorageAdapter: Para almacenamiento en el navegador
 * - MongoDBAdapter: Para almacenamiento en base de datos
 * 
 * Arquitectura Hexagonal - Capa de Infraestructura
 */

class StorageAdapter {
    /**
     * Guarda un elemento en el almacenamiento
     * @param {string} key - Clave única del elemento
     * @param {Object} data - Datos a guardar
     * @returns {Promise<Object>} - Elemento guardado
     */
    async save(key, data) {
        throw new Error('Method save() must be implemented by subclass');
    }

    /**
     * Busca un elemento por su clave
     * @param {string} key - Clave del elemento
     * @returns {Promise<Object|null>} - Elemento encontrado o null
     */
    async find(key) {
        throw new Error('Method find() must be implemented by subclass');
    }

    /**
     * Busca un elemento por un criterio específico
     * @param {Object} criteria - Criterios de búsqueda
     * @returns {Promise<Object|null>} - Elemento encontrado o null
     */
    async findOne(criteria) {
        throw new Error('Method findOne() must be implemented by subclass');
    }

    /**
     * Busca todos los elementos que coincidan con un criterio
     * @param {Object} criteria - Criterios de búsqueda (opcional)
     * @returns {Promise<Array>} - Array de elementos encontrados
     */
    async findAll(criteria = {}) {
        throw new Error('Method findAll() must be implemented by subclass');
    }

    /**
     * Actualiza un elemento existente
     * @param {string} key - Clave del elemento
     * @param {Object} data - Nuevos datos
     * @returns {Promise<Object>} - Elemento actualizado
     */
    async update(key, data) {
        throw new Error('Method update() must be implemented by subclass');
    }

    /**
     * Elimina un elemento del almacenamiento
     * @param {string} key - Clave del elemento
     * @returns {Promise<boolean>} - true si se eliminó correctamente
     */
    async delete(key) {
        throw new Error('Method delete() must be implemented by subclass');
    }

    /**
     * Verifica si existe un elemento con la clave dada
     * @param {string} key - Clave del elemento
     * @returns {Promise<boolean>} - true si existe
     */
    async exists(key) {
        throw new Error('Method exists() must be implemented by subclass');
    }

    /**
     * Obtiene todos los elementos del almacenamiento
     * @returns {Promise<Array>} - Array de todos los elementos
     */
    async getAll() {
        throw new Error('Method getAll() must be implemented by subclass');
    }

    /**
     * Limpia todo el almacenamiento
     * @returns {Promise<boolean>} - true si se limpió correctamente
     */
    async clear() {
        throw new Error('Method clear() must be implemented by subclass');
    }

    /**
     * Cuenta el número de elementos que coinciden con un criterio
     * @param {Object} criteria - Criterios de búsqueda (opcional)
     * @returns {Promise<number>} - Número de elementos
     */
    async count(criteria = {}) {
        throw new Error('Method count() must be implemented by subclass');
    }
}

export default StorageAdapter;
