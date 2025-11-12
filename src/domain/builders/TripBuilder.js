/**
 * PATRÓN BUILDER: TripBuilder
 * 
 * Propósito: Construir objetos Trip complejos paso a paso con validaciones.
 * 
 * Ventajas:
 * - Construcción paso a paso de objetos complejos
 * - Validaciones en cada paso
 * - Código más legible y mantenible
 * - Evita constructores con muchos parámetros
 * 
 * Uso:
 * const trip = new TripBuilder()
 *   .setName("Viaje a Cartagena")
 *   .setCurrency("COP")
 *   .setOrganizer("user@example.com")
 *   .addParticipant("friend@example.com")
 *   .build();
 * 
 * Arquitectura Hexagonal - Capa de Dominio
 */

class TripBuilder {
    constructor() {
        // Inicializar con valores por defecto
        this.trip = {
            name: '',
            code: this._generateCode(),
            currencyType: 'COP',
            organizer: '',
            participants: [],
            expenses: {
                RENT: [],
                OUTINGS: [],
                TRANSPORT: []
            },
            status: 'ACTIVE',
            maxParticipants: 20
        };
    }

    /**
     * Genera un código único para el viaje
     * Formato: 3 letras + 3 números (ej: ABC123)
     * @private
     */
    _generateCode() {
        const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const numbers = '0123456789';
        let code = '';
        
        // 3 letras aleatorias
        for (let i = 0; i < 3; i++) {
            code += letters.charAt(Math.floor(Math.random() * letters.length));
        }
        
        // 3 números aleatorios
        for (let i = 0; i < 3; i++) {
            code += numbers.charAt(Math.floor(Math.random() * numbers.length));
        }
        
        return code;
    }

    /**
     * Establece el nombre del viaje
     * @param {string} name - Nombre del viaje (3-100 caracteres)
     * @returns {TripBuilder} - Retorna this para encadenamiento
     */
    setName(name) {
        if (!name || typeof name !== 'string') {
            throw new Error('Trip name must be a non-empty string');
        }
        
        const trimmedName = name.trim();
        
        if (trimmedName.length < 3) {
            throw new Error('Trip name must be at least 3 characters long');
        }
        
        if (trimmedName.length > 100) {
            throw new Error('Trip name must not exceed 100 characters');
        }
        
        this.trip.name = trimmedName;
        return this; // Permite encadenamiento
    }

    /**
     * Establece el tipo de moneda
     * @param {string} currency - Tipo de moneda (COP, USD, EUR, GBP)
     * @returns {TripBuilder}
     */
    setCurrency(currency) {
        const validCurrencies = ['COP', 'USD', 'EUR', 'GBP'];
        
        if (!currency || typeof currency !== 'string') {
            throw new Error('Currency must be a non-empty string');
        }
        
        const upperCurrency = currency.toUpperCase();
        
        if (!validCurrencies.includes(upperCurrency)) {
            throw new Error(`Currency must be one of: ${validCurrencies.join(', ')}`);
        }
        
        this.trip.currencyType = upperCurrency;
        return this;
    }

    /**
     * Establece el organizador del viaje
     * @param {string} email - Email del organizador
     * @returns {TripBuilder}
     */
    setOrganizer(email) {
        if (!email || typeof email !== 'string') {
            throw new Error('Organizer email must be a non-empty string');
        }
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const trimmedEmail = email.trim().toLowerCase();
        
        if (!emailRegex.test(trimmedEmail)) {
            throw new Error('Invalid email format for organizer');
        }
        
        this.trip.organizer = trimmedEmail;
        return this;
    }

    /**
     * Agrega un participante al viaje
     * @param {string} email - Email del participante
     * @returns {TripBuilder}
     */
    addParticipant(email) {
        if (!email || typeof email !== 'string') {
            throw new Error('Participant email must be a non-empty string');
        }
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const trimmedEmail = email.trim().toLowerCase();
        
        if (!emailRegex.test(trimmedEmail)) {
            throw new Error('Invalid email format for participant');
        }
        
        // Verificar que no sea el organizador
        if (trimmedEmail === this.trip.organizer) {
            throw new Error('Organizer cannot be added as participant');
        }
        
        // Verificar que no esté duplicado
        if (this.trip.participants.includes(trimmedEmail)) {
            console.warn(`Participant ${trimmedEmail} is already in the trip`);
            return this;
        }
        
        // Verificar límite de participantes
        const totalParticipants = this.trip.participants.length + 1; // +1 por el organizador
        if (totalParticipants >= this.trip.maxParticipants) {
            throw new Error(`Maximum participants limit (${this.trip.maxParticipants}) reached`);
        }
        
        this.trip.participants.push(trimmedEmail);
        return this;
    }

    /**
     * Agrega múltiples participantes al viaje
     * @param {string[]} emails - Array de emails de participantes
     * @returns {TripBuilder}
     */
    addParticipants(emails) {
        if (!Array.isArray(emails)) {
            throw new Error('Participants must be an array of emails');
        }
        
        emails.forEach(email => this.addParticipant(email));
        return this;
    }

    /**
     * Establece el código del viaje manualmente
     * @param {string} code - Código del viaje (formato: ABC123)
     * @returns {TripBuilder}
     */
    setCode(code) {
        if (!code || typeof code !== 'string') {
            throw new Error('Trip code must be a non-empty string');
        }
        
        const codeRegex = /^[A-Z]{3}[0-9]{3}$/;
        const upperCode = code.toUpperCase();
        
        if (!codeRegex.test(upperCode)) {
            throw new Error('Trip code must follow format: 3 letters + 3 numbers (e.g., ABC123)');
        }
        
        this.trip.code = upperCode;
        return this;
    }

    /**
     * Establece el límite máximo de participantes
     * @param {number} max - Número máximo de participantes (2-50)
     * @returns {TripBuilder}
     */
    setMaxParticipants(max) {
        if (typeof max !== 'number' || max < 2 || max > 50) {
            throw new Error('Max participants must be a number between 2 and 50');
        }
        
        this.trip.maxParticipants = max;
        return this;
    }

    /**
     * Establece el estado del viaje
     * @param {string} status - Estado (ACTIVE, COMPLETED, CANCELLED)
     * @returns {TripBuilder}
     */
    setStatus(status) {
        const validStatuses = ['ACTIVE', 'COMPLETED', 'CANCELLED'];
        
        if (!validStatuses.includes(status)) {
            throw new Error(`Status must be one of: ${validStatuses.join(', ')}`);
        }
        
        this.trip.status = status;
        return this;
    }

    /**
     * Agrega un gasto al viaje
     * @param {string} category - Categoría (RENT, OUTINGS, TRANSPORT)
     * @param {Object} expense - Objeto de gasto
     * @returns {TripBuilder}
     */
    addExpense(category, expense) {
        const validCategories = ['RENT', 'OUTINGS', 'TRANSPORT'];
        
        if (!validCategories.includes(category)) {
            throw new Error(`Category must be one of: ${validCategories.join(', ')}`);
        }
        
        if (!expense || typeof expense !== 'object') {
            throw new Error('Expense must be an object');
        }
        
        if (!expense.description || !expense.amount || !expense.paidBy) {
            throw new Error('Expense must have description, amount, and paidBy fields');
        }
        
        this.trip.expenses[category].push({
            ...expense,
            category,
            date: expense.date || new Date(),
            splitStrategy: expense.splitStrategy || 'EQUAL'
        });
        
        return this;
    }

    /**
     * Valida que todos los campos requeridos estén presentes
     * @private
     */
    _validate() {
        if (!this.trip.name) {
            throw new Error('Trip name is required');
        }
        
        if (!this.trip.organizer) {
            throw new Error('Trip organizer is required');
        }
        
        if (!this.trip.code) {
            throw new Error('Trip code is required');
        }
        
        return true;
    }

    /**
     * Construye y retorna el objeto Trip final
     * @returns {Object} - Objeto Trip completo y validado
     */
    build() {
        this._validate();
        
        // Retornar una copia del objeto para evitar modificaciones externas
        return {
            ...this.trip,
            participants: [...this.trip.participants],
            expenses: {
                RENT: [...this.trip.expenses.RENT],
                OUTINGS: [...this.trip.expenses.OUTINGS],
                TRANSPORT: [...this.trip.expenses.TRANSPORT]
            },
            createdAt: new Date(),
            updatedAt: new Date()
        };
    }

    /**
     * Resetea el builder a su estado inicial
     * @returns {TripBuilder}
     */
    reset() {
        this.trip = {
            name: '',
            code: this._generateCode(),
            currencyType: 'COP',
            organizer: '',
            participants: [],
            expenses: {
                RENT: [],
                OUTINGS: [],
                TRANSPORT: []
            },
            status: 'ACTIVE',
            maxParticipants: 20
        };
        return this;
    }
}

export default TripBuilder;
