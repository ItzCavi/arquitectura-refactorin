/**
 * PATRÓN BUILDER: UserBuilder
 * 
 * Propósito: Construir objetos User complejos paso a paso con validaciones.
 * 
 * Ventajas:
 * - Construcción segura de usuarios con validaciones
 * - Código más legible y mantenible
 * - Validación de formato de email
 * - Validación de contraseñas seguras
 * 
 * Uso:
 * const user = new UserBuilder()
 *   .setName("Juan")
 *   .setLastName("Pérez")
 *   .setEmail("juan@example.com")
 *   .setPassword("SecurePass123!")
 *   .build();
 * 
 * Arquitectura Hexagonal - Capa de Dominio
 */

class UserBuilder {
    constructor() {
        // Inicializar con valores por defecto
        this.user = {
            name: '',
            lastName: '',
            email: '',
            password: '',
            trips: [],
            createdAt: null,
            updatedAt: null
        };
    }

    /**
     * Establece el nombre del usuario
     * @param {string} name - Nombre del usuario (2-50 caracteres)
     * @returns {UserBuilder} - Retorna this para encadenamiento
     */
    setName(name) {
        if (!name || typeof name !== 'string') {
            throw new Error('Name must be a non-empty string');
        }
        
        const trimmedName = name.trim();
        
        if (trimmedName.length < 2) {
            throw new Error('Name must be at least 2 characters long');
        }
        
        if (trimmedName.length > 50) {
            throw new Error('Name must not exceed 50 characters');
        }
        
        // Validar que solo contenga letras y espacios
        const nameRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
        if (!nameRegex.test(trimmedName)) {
            throw new Error('Name must contain only letters and spaces');
        }
        
        this.user.name = trimmedName;
        return this; // Permite encadenamiento
    }

    /**
     * Establece el apellido del usuario
     * @param {string} lastName - Apellido del usuario (2-50 caracteres)
     * @returns {UserBuilder}
     */
    setLastName(lastName) {
        if (!lastName || typeof lastName !== 'string') {
            // El apellido es opcional, pero si se proporciona debe ser válido
            this.user.lastName = '';
            return this;
        }
        
        const trimmedLastName = lastName.trim();
        
        if (trimmedLastName.length > 0) {
            if (trimmedLastName.length < 2) {
                throw new Error('Last name must be at least 2 characters long');
            }
            
            if (trimmedLastName.length > 50) {
                throw new Error('Last name must not exceed 50 characters');
            }
            
            // Validar que solo contenga letras y espacios
            const nameRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
            if (!nameRegex.test(trimmedLastName)) {
                throw new Error('Last name must contain only letters and spaces');
            }
        }
        
        this.user.lastName = trimmedLastName;
        return this;
    }

    /**
     * Establece el email del usuario
     * @param {string} email - Email del usuario
     * @returns {UserBuilder}
     */
    setEmail(email) {
        if (!email || typeof email !== 'string') {
            throw new Error('Email must be a non-empty string');
        }
        
        const trimmedEmail = email.trim().toLowerCase();
        
        // Validación de formato de email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(trimmedEmail)) {
            throw new Error('Invalid email format');
        }
        
        // Validación adicional de longitud
        if (trimmedEmail.length > 100) {
            throw new Error('Email must not exceed 100 characters');
        }
        
        this.user.email = trimmedEmail;
        return this;
    }

    /**
     * Establece la contraseña del usuario
     * @param {string} password - Contraseña del usuario
     * @param {boolean} validateStrength - Si se debe validar la fortaleza (default: true)
     * @returns {UserBuilder}
     */
    setPassword(password, validateStrength = true) {
        if (!password || typeof password !== 'string') {
            throw new Error('Password must be a non-empty string');
        }
        
        // Validación de longitud mínima
        if (password.length < 6) {
            throw new Error('Password must be at least 6 characters long');
        }
        
        if (password.length > 100) {
            throw new Error('Password must not exceed 100 characters');
        }
        
        // Validación de fortaleza (opcional)
        if (validateStrength) {
            // Al menos una letra mayúscula
            if (!/[A-Z]/.test(password)) {
                console.warn('Password should contain at least one uppercase letter');
            }
            
            // Al menos una letra minúscula
            if (!/[a-z]/.test(password)) {
                console.warn('Password should contain at least one lowercase letter');
            }
            
            // Al menos un número
            if (!/[0-9]/.test(password)) {
                console.warn('Password should contain at least one number');
            }
            
            // Al menos un carácter especial
            if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
                console.warn('Password should contain at least one special character');
            }
        }
        
        // NOTA: En producción, la contraseña debería ser hasheada con bcrypt
        // antes de almacenarla. Por ahora se almacena en texto plano.
        this.user.password = password;
        return this;
    }

    /**
     * Agrega un viaje al usuario
     * @param {Object} trip - Objeto de viaje
     * @returns {UserBuilder}
     */
    addTrip(trip) {
        if (!trip || typeof trip !== 'object') {
            throw new Error('Trip must be an object');
        }
        
        if (!trip.code) {
            throw new Error('Trip must have a code');
        }
        
        // Verificar que el viaje no esté duplicado
        const isDuplicate = this.user.trips.some(t => t.code === trip.code);
        if (isDuplicate) {
            console.warn(`Trip with code ${trip.code} is already added`);
            return this;
        }
        
        this.user.trips.push(trip);
        return this;
    }

    /**
     * Agrega múltiples viajes al usuario
     * @param {Array} trips - Array de objetos de viaje
     * @returns {UserBuilder}
     */
    addTrips(trips) {
        if (!Array.isArray(trips)) {
            throw new Error('Trips must be an array');
        }
        
        trips.forEach(trip => this.addTrip(trip));
        return this;
    }

    /**
     * Establece las fechas de creación y actualización
     * @param {Date} createdAt - Fecha de creación
     * @param {Date} updatedAt - Fecha de actualización
     * @returns {UserBuilder}
     */
    setTimestamps(createdAt = new Date(), updatedAt = new Date()) {
        this.user.createdAt = createdAt;
        this.user.updatedAt = updatedAt;
        return this;
    }

    /**
     * Valida que todos los campos requeridos estén presentes
     * @private
     */
    _validate() {
        if (!this.user.name) {
            throw new Error('User name is required');
        }
        
        if (!this.user.email) {
            throw new Error('User email is required');
        }
        
        if (!this.user.password) {
            throw new Error('User password is required');
        }
        
        return true;
    }

    /**
     * Construye y retorna el objeto User final
     * @returns {Object} - Objeto User completo y validado
     */
    build() {
        this._validate();
        
        // Establecer timestamps si no están definidos
        if (!this.user.createdAt) {
            this.user.createdAt = new Date();
        }
        if (!this.user.updatedAt) {
            this.user.updatedAt = new Date();
        }
        
        // Retornar una copia del objeto para evitar modificaciones externas
        return {
            ...this.user,
            trips: [...this.user.trips]
        };
    }

    /**
     * Construye el objeto para MongoDB (sin trips en el modelo User)
     * @returns {Object} - Objeto User para MongoDB
     */
    buildForMongoDB() {
        this._validate();
        
        // Para MongoDB, no incluimos trips en el modelo User
        // Los trips se manejan en una colección separada
        return {
            name: this.user.name,
            lastName: this.user.lastName,
            email: this.user.email,
            password: this.user.password
        };
    }

    /**
     * Construye el objeto para localStorage (con trips)
     * @returns {Object} - Objeto User para localStorage
     */
    buildForLocalStorage() {
        this._validate();
        
        return {
            Name: this.user.name,
            LastName: this.user.lastName,
            Email: this.user.email,
            Password: this.user.password,
            Trips: this.user.trips
        };
    }

    /**
     * Resetea el builder a su estado inicial
     * @returns {UserBuilder}
     */
    reset() {
        this.user = {
            name: '',
            lastName: '',
            email: '',
            password: '',
            trips: [],
            createdAt: null,
            updatedAt: null
        };
        return this;
    }

    /**
     * Crea un UserBuilder a partir de un objeto existente
     * @param {Object} userData - Datos del usuario
     * @returns {UserBuilder}
     */
    static fromObject(userData) {
        const builder = new UserBuilder();
        
        if (userData.name || userData.Name) {
            builder.setName(userData.name || userData.Name);
        }
        
        if (userData.lastName || userData.LastName) {
            builder.setLastName(userData.lastName || userData.LastName);
        }
        
        if (userData.email || userData.Email) {
            builder.setEmail(userData.email || userData.Email);
        }
        
        if (userData.password || userData.Password) {
            builder.setPassword(userData.password || userData.Password, false);
        }
        
        if (userData.trips || userData.Trips) {
            builder.addTrips(userData.trips || userData.Trips || []);
        }
        
        return builder;
    }
}

export default UserBuilder;
