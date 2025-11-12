/**
 * PATRÓN ADAPTER: MongoDBAdapter
 * 
 * Propósito: Adaptar MongoDB a la interfaz StorageAdapter.
 * Implementa operaciones CRUD usando MongoDB como fuente de datos.
 * 
 * Ventajas:
 * - Persistencia de datos en la nube
 * - Escalabilidad
 * - Consultas complejas
 * - Compatible con la interfaz StorageAdapter
 * 
 * Uso:
 * const storage = new MongoDBAdapter(UserModel);
 * await storage.save('user@example.com', userData);
 * const user = await storage.findOne({ email: 'user@example.com' });
 * 
 * Arquitectura Hexagonal - Capa de Infraestructura
 */

import StorageAdapter from './StorageAdapter';
import connectToDatabase from '@/infrastructure/database/mongodb';

class MongoDBAdapter extends StorageAdapter {
    /**
     * Constructor del adaptador
     * @param {Object} model - Modelo de Mongoose
     * @param {string} keyField - Campo que se usa como clave única (default: 'email')
     */
    constructor(model, keyField = 'email') {
        super();
        this.model = model;
        this.keyField = keyField;
    }

    /**
     * Asegura que la conexión a la base de datos esté establecida
     * @private
     */
    async _ensureConnection() {
        try {
            await connectToDatabase();
        } catch (error) {
            console.error('Failed to connect to database:', error);
            throw new Error('Database connection failed');
        }
    }

    /**
     * Guarda un elemento en MongoDB
     * @param {string} key - Clave única del elemento (valor del keyField)
     * @param {Object} data - Datos a guardar
     * @returns {Promise<Object>} - Elemento guardado
     */
    async save(key, data) {
        await this._ensureConnection();

        if (!key) {
            throw new Error('Key is required');
        }

        if (!data) {
            throw new Error('Data is required');
        }

        try {
            // Verificar si ya existe un documento con esta clave
            const existing = await this.model.findOne({ [this.keyField]: key });

            if (existing) {
                // Actualizar documento existente
                Object.assign(existing, data);
                await existing.save();
                return existing.toObject();
            } else {
                // Crear nuevo documento
                const document = new this.model({
                    ...data,
                    [this.keyField]: key
                });
                await document.save();
                return document.toObject();
            }
        } catch (error) {
            console.error('Error saving to MongoDB:', error);
            throw new Error(`Failed to save data: ${error.message}`);
        }
    }

    /**
     * Busca un elemento por su clave
     * @param {string} key - Clave del elemento
     * @returns {Promise<Object|null>} - Elemento encontrado o null
     */
    async find(key) {
        await this._ensureConnection();

        if (!key) {
            return null;
        }

        try {
            const document = await this.model.findOne({ [this.keyField]: key });
            return document ? document.toObject() : null;
        } catch (error) {
            console.error('Error finding document in MongoDB:', error);
            return null;
        }
    }

    /**
     * Busca un elemento por un criterio específico
     * @param {Object} criteria - Criterios de búsqueda
     * @returns {Promise<Object|null>} - Elemento encontrado o null
     */
    async findOne(criteria) {
        await this._ensureConnection();

        if (!criteria || typeof criteria !== 'object') {
            return null;
        }

        try {
            const document = await this.model.findOne(criteria);
            return document ? document.toObject() : null;
        } catch (error) {
            console.error('Error finding document in MongoDB:', error);
            return null;
        }
    }

    /**
     * Busca todos los elementos que coincidan con un criterio
     * @param {Object} criteria - Criterios de búsqueda (opcional)
     * @returns {Promise<Array>} - Array de elementos encontrados
     */
    async findAll(criteria = {}) {
        await this._ensureConnection();

        try {
            const documents = await this.model.find(criteria);
            return documents.map(doc => doc.toObject());
        } catch (error) {
            console.error('Error finding documents in MongoDB:', error);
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
        await this._ensureConnection();

        if (!key) {
            throw new Error('Key is required');
        }

        try {
            const document = await this.model.findOne({ [this.keyField]: key });

            if (!document) {
                throw new Error(`Document with ${this.keyField} ${key} not found`);
            }

            // Actualizar campos
            Object.assign(document, data);
            await document.save();

            return document.toObject();
        } catch (error) {
            console.error('Error updating document in MongoDB:', error);
            throw new Error(`Failed to update data: ${error.message}`);
        }
    }

    /**
     * Actualiza múltiples documentos que coincidan con un criterio
     * @param {Object} criteria - Criterios de búsqueda
     * @param {Object} data - Nuevos datos
     * @returns {Promise<number>} - Número de documentos actualizados
     */
    async updateMany(criteria, data) {
        await this._ensureConnection();

        try {
            const result = await this.model.updateMany(criteria, data);
            return result.modifiedCount;
        } catch (error) {
            console.error('Error updating documents in MongoDB:', error);
            throw new Error(`Failed to update documents: ${error.message}`);
        }
    }

    /**
     * Elimina un elemento del almacenamiento
     * @param {string} key - Clave del elemento
     * @returns {Promise<boolean>} - true si se eliminó correctamente
     */
    async delete(key) {
        await this._ensureConnection();

        if (!key) {
            return false;
        }

        try {
            const result = await this.model.deleteOne({ [this.keyField]: key });
            return result.deletedCount > 0;
        } catch (error) {
            console.error('Error deleting document from MongoDB:', error);
            return false;
        }
    }

    /**
     * Elimina múltiples documentos que coincidan con un criterio
     * @param {Object} criteria - Criterios de búsqueda
     * @returns {Promise<number>} - Número de documentos eliminados
     */
    async deleteMany(criteria) {
        await this._ensureConnection();

        try {
            const result = await this.model.deleteMany(criteria);
            return result.deletedCount;
        } catch (error) {
            console.error('Error deleting documents from MongoDB:', error);
            return 0;
        }
    }

    /**
     * Verifica si existe un elemento con la clave dada
     * @param {string} key - Clave del elemento
     * @returns {Promise<boolean>} - true si existe
     */
    async exists(key) {
        await this._ensureConnection();

        if (!key) {
            return false;
        }

        try {
            const count = await this.model.countDocuments({ [this.keyField]: key });
            return count > 0;
        } catch (error) {
            console.error('Error checking existence in MongoDB:', error);
            return false;
        }
    }

    /**
     * Obtiene todos los elementos del almacenamiento
     * @returns {Promise<Array>} - Array de todos los elementos
     */
    async getAll() {
        return this.findAll({});
    }

    /**
     * Limpia todo el almacenamiento (¡USAR CON PRECAUCIÓN!)
     * @returns {Promise<boolean>} - true si se limpió correctamente
     */
    async clear() {
        await this._ensureConnection();

        try {
            await this.model.deleteMany({});
            return true;
        } catch (error) {
            console.error('Error clearing MongoDB collection:', error);
            return false;
        }
    }

    /**
     * Cuenta el número de elementos que coinciden con un criterio
     * @param {Object} criteria - Criterios de búsqueda (opcional)
     * @returns {Promise<number>} - Número de elementos
     */
    async count(criteria = {}) {
        await this._ensureConnection();

        try {
            return await this.model.countDocuments(criteria);
        } catch (error) {
            console.error('Error counting documents in MongoDB:', error);
            return 0;
        }
    }

    /**
     * Busca documentos con paginación
     * @param {Object} criteria - Criterios de búsqueda
     * @param {number} page - Número de página (empezando en 1)
     * @param {number} limit - Elementos por página
     * @param {Object} sort - Criterios de ordenamiento
     * @returns {Promise<Object>} - Objeto con documentos y metadata de paginación
     */
    async findWithPagination(criteria = {}, page = 1, limit = 10, sort = {}) {
        await this._ensureConnection();

        try {
            const skip = (page - 1) * limit;
            const documents = await this.model
                .find(criteria)
                .sort(sort)
                .skip(skip)
                .limit(limit);

            const total = await this.model.countDocuments(criteria);
            const totalPages = Math.ceil(total / limit);

            return {
                data: documents.map(doc => doc.toObject()),
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages,
                    hasNextPage: page < totalPages,
                    hasPrevPage: page > 1
                }
            };
        } catch (error) {
            console.error('Error finding documents with pagination:', error);
            return {
                data: [],
                pagination: {
                    page: 1,
                    limit,
                    total: 0,
                    totalPages: 0,
                    hasNextPage: false,
                    hasPrevPage: false
                }
            };
        }
    }

    /**
     * Busca documentos por ID de MongoDB
     * @param {string} id - ID del documento
     * @returns {Promise<Object|null>} - Documento encontrado o null
     */
    async findById(id) {
        await this._ensureConnection();

        try {
            const document = await this.model.findById(id);
            return document ? document.toObject() : null;
        } catch (error) {
            console.error('Error finding document by ID in MongoDB:', error);
            return null;
        }
    }

    /**
     * Actualiza un documento por ID
     * @param {string} id - ID del documento
     * @param {Object} data - Nuevos datos
     * @returns {Promise<Object>} - Documento actualizado
     */
    async updateById(id, data) {
        await this._ensureConnection();

        try {
            const document = await this.model.findByIdAndUpdate(
                id,
                data,
                { new: true, runValidators: true }
            );

            if (!document) {
                throw new Error(`Document with ID ${id} not found`);
            }

            return document.toObject();
        } catch (error) {
            console.error('Error updating document by ID in MongoDB:', error);
            throw new Error(`Failed to update document: ${error.message}`);
        }
    }

    /**
     * Elimina un documento por ID
     * @param {string} id - ID del documento
     * @returns {Promise<boolean>} - true si se eliminó correctamente
     */
    async deleteById(id) {
        await this._ensureConnection();

        try {
            const result = await this.model.findByIdAndDelete(id);
            return result !== null;
        } catch (error) {
            console.error('Error deleting document by ID from MongoDB:', error);
            return false;
        }
    }
}

export default MongoDBAdapter;
