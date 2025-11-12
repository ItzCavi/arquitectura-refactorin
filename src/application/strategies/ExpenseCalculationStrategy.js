/**
 * PATRÓN STRATEGY: ExpenseCalculationStrategy (Interfaz Base)
 * 
 * Propósito: Definir una interfaz común para diferentes estrategias de cálculo de gastos.
 * 
 * El patrón Strategy permite definir una familia de algoritmos, encapsular cada uno
 * y hacerlos intercambiables. El algoritmo puede variar independientemente de los
 * clientes que lo utilizan.
 * 
 * Ventajas:
 * - Diferentes formas de dividir gastos sin cambiar el código cliente
 * - Fácil agregar nuevas estrategias de cálculo
 * - Código más limpio y mantenible
 * - Cumple con el principio Open/Closed
 * 
 * Estrategias implementadas:
 * - EqualSplitStrategy: División equitativa entre todos
 * - PercentageSplitStrategy: División por porcentajes personalizados
 * - CustomSplitStrategy: Montos personalizados por persona
 * 
 * Uso:
 * class MyStrategy extends ExpenseCalculationStrategy {
 *   calculate(expense, participants) {
 *     // Implementar lógica de cálculo
 *   }
 * }
 * 
 * Arquitectura Hexagonal - Capa de Aplicación
 */

class ExpenseCalculationStrategy {
    /**
     * Constructor de la estrategia
     * @param {string} name - Nombre de la estrategia
     */
    constructor(name = 'Strategy') {
        this.name = name;
    }

    /**
     * Calcula cómo se divide un gasto entre participantes
     * Este método debe ser implementado por las subclases
     * 
     * @param {Object} expense - Objeto de gasto con amount, paidBy, etc.
     * @param {Array<string>} participants - Array de emails de participantes
     * @param {Object} options - Opciones adicionales para el cálculo
     * @returns {Object} - Resultado del cálculo con la división
     */
    calculate(expense, participants, options = {}) {
        throw new Error('Method calculate() must be implemented by subclass');
    }

    /**
     * Valida que los datos de entrada sean correctos
     * @param {Object} expense - Objeto de gasto
     * @param {Array<string>} participants - Array de participantes
     * @returns {boolean}
     * @protected
     */
    _validateInput(expense, participants) {
        if (!expense || typeof expense !== 'object') {
            throw new Error('Expense must be a valid object');
        }

        if (!expense.amount || typeof expense.amount !== 'number' || expense.amount <= 0) {
            throw new Error('Expense amount must be a positive number');
        }

        if (!expense.paidBy || typeof expense.paidBy !== 'string') {
            throw new Error('Expense must have a valid paidBy field');
        }

        if (!Array.isArray(participants) || participants.length === 0) {
            throw new Error('Participants must be a non-empty array');
        }

        return true;
    }

    /**
     * Formatea el resultado del cálculo
     * @param {Object} expense - Gasto original
     * @param {Object} splits - División calculada
     * @param {Object} metadata - Metadata adicional
     * @returns {Object}
     * @protected
     */
    _formatResult(expense, splits, metadata = {}) {
        return {
            expense: {
                amount: expense.amount,
                paidBy: expense.paidBy,
                description: expense.description || '',
                category: expense.category || ''
            },
            splits,
            strategy: this.name,
            metadata: {
                ...metadata,
                calculatedAt: new Date().toISOString()
            }
        };
    }

    /**
     * Calcula quién debe a quién y cuánto
     * @param {Object} splits - División de gastos por persona
     * @param {string} paidBy - Quién pagó el gasto
     * @returns {Array} - Array de deudas
     * @protected
     */
    _calculateDebts(splits, paidBy) {
        const debts = [];

        Object.entries(splits).forEach(([person, amount]) => {
            if (person !== paidBy && amount > 0) {
                debts.push({
                    from: person,
                    to: paidBy,
                    amount: amount
                });
            }
        });

        return debts;
    }

    /**
     * Redondea un número a 2 decimales
     * @param {number} num - Número a redondear
     * @returns {number}
     * @protected
     */
    _round(num) {
        return Math.round(num * 100) / 100;
    }

    /**
     * Obtiene el nombre de la estrategia
     * @returns {string}
     */
    getName() {
        return this.name;
    }

    /**
     * Obtiene una descripción de la estrategia
     * @returns {string}
     */
    getDescription() {
        return 'Base expense calculation strategy';
    }

    /**
     * Verifica si la estrategia es aplicable para un gasto dado
     * @param {Object} expense - Objeto de gasto
     * @param {Object} options - Opciones adicionales
     * @returns {boolean}
     */
    isApplicable(expense, options = {}) {
        return true;
    }
}

/**
 * Tipos de estrategias disponibles
 */
export const StrategyTypes = {
    EQUAL: 'EQUAL',
    PERCENTAGE: 'PERCENTAGE',
    CUSTOM: 'CUSTOM'
};

export default ExpenseCalculationStrategy;
