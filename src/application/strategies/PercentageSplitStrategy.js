/**
 * PATRÓN STRATEGY: PercentageSplitStrategy
 * 
 * Propósito: Estrategia para dividir gastos según porcentajes personalizados.
 * 
 * Esta estrategia permite asignar diferentes porcentajes del gasto a cada
 * participante, útil cuando algunos participantes deben pagar más que otros.
 * 
 * Ejemplo:
 * - Gasto: $100
 * - Participante A: 50% = $50
 * - Participante B: 30% = $30
 * - Participante C: 20% = $20
 * 
 * Ventajas:
 * - Flexible para situaciones especiales
 * - Permite distribución desigual justificada
 * - Útil para gastos compartidos parcialmente
 * 
 * Uso:
 * const strategy = new PercentageSplitStrategy();
 * const result = strategy.calculate(expense, participants, {
 *   percentages: { 'user1@email.com': 50, 'user2@email.com': 30, 'user3@email.com': 20 }
 * });
 * 
 * Arquitectura Hexagonal - Capa de Aplicación
 */

import ExpenseCalculationStrategy from './ExpenseCalculationStrategy';

class PercentageSplitStrategy extends ExpenseCalculationStrategy {
    constructor() {
        super('PercentageSplit');
    }

    /**
     * Calcula la división por porcentajes del gasto
     * @param {Object} expense - Objeto de gasto
     * @param {Array<string>} participants - Array de emails de participantes
     * @param {Object} options - Opciones con percentages: { email: percentage }
     * @returns {Object} - Resultado del cálculo
     */
    calculate(expense, participants, options = {}) {
        // Validar entrada
        this._validateInput(expense, participants);

        const { amount, paidBy } = expense;
        const { percentages } = options;

        // Validar que se proporcionaron porcentajes
        if (!percentages || typeof percentages !== 'object') {
            throw new Error('Percentages object is required for PercentageSplitStrategy');
        }

        // Validar que todos los participantes tengan un porcentaje
        const missingParticipants = participants.filter(p => !(p in percentages));
        if (missingParticipants.length > 0) {
            throw new Error(`Missing percentages for participants: ${missingParticipants.join(', ')}`);
        }

        // Validar que los porcentajes sumen 100
        const totalPercentage = Object.values(percentages).reduce((sum, p) => sum + p, 0);
        if (Math.abs(totalPercentage - 100) > 0.01) {
            throw new Error(`Percentages must sum to 100, got ${totalPercentage}`);
        }

        // Validar que todos los porcentajes sean positivos
        const invalidPercentages = Object.entries(percentages).filter(([_, p]) => p < 0 || p > 100);
        if (invalidPercentages.length > 0) {
            throw new Error('All percentages must be between 0 and 100');
        }

        // Calcular monto por persona según porcentaje
        const splits = {};
        let totalSplit = 0;

        participants.forEach(participant => {
            const percentage = percentages[participant];
            const participantAmount = this._round((amount * percentage) / 100);
            splits[participant] = participantAmount;
            totalSplit += participantAmount;
        });

        // Ajustar residuo por redondeo (asignar al que pagó)
        const residue = this._round(amount - totalSplit);
        if (residue !== 0 && splits[paidBy] !== undefined) {
            splits[paidBy] = this._round(splits[paidBy] + residue);
        }

        // Calcular deudas
        const debts = this._calculateDebts(splits, paidBy);

        // Calcular balance para quien pagó
        const paidByBalance = this._round(amount - (splits[paidBy] || 0));

        // Metadata adicional
        const metadata = {
            participantCount: participants.length,
            percentages,
            residue,
            paidByBalance,
            totalAmount: amount,
            totalPercentage: this._round(totalPercentage)
        };

        return this._formatResult(expense, splits, metadata);
    }

    /**
     * Obtiene una descripción de la estrategia
     * @returns {string}
     */
    getDescription() {
        return 'Divide el gasto según porcentajes personalizados para cada participante';
    }

    /**
     * Valida un objeto de porcentajes
     * @param {Object} percentages - Objeto con porcentajes
     * @param {Array<string>} participants - Array de participantes
     * @returns {Object} - Resultado de validación
     */
    validatePercentages(percentages, participants) {
        const errors = [];
        const warnings = [];

        // Verificar que sea un objeto
        if (!percentages || typeof percentages !== 'object') {
            errors.push('Percentages must be an object');
            return { valid: false, errors, warnings };
        }

        // Verificar que todos los participantes tengan porcentaje
        const missingParticipants = participants.filter(p => !(p in percentages));
        if (missingParticipants.length > 0) {
            errors.push(`Missing percentages for: ${missingParticipants.join(', ')}`);
        }

        // Verificar que no haya participantes extra
        const extraParticipants = Object.keys(percentages).filter(p => !participants.includes(p));
        if (extraParticipants.length > 0) {
            warnings.push(`Extra percentages for non-participants: ${extraParticipants.join(', ')}`);
        }

        // Verificar rangos válidos
        Object.entries(percentages).forEach(([participant, percentage]) => {
            if (typeof percentage !== 'number') {
                errors.push(`Percentage for ${participant} must be a number`);
            } else if (percentage < 0) {
                errors.push(`Percentage for ${participant} cannot be negative`);
            } else if (percentage > 100) {
                errors.push(`Percentage for ${participant} cannot exceed 100`);
            }
        });

        // Verificar que sumen 100
        const total = Object.values(percentages).reduce((sum, p) => sum + (typeof p === 'number' ? p : 0), 0);
        if (Math.abs(total - 100) > 0.01) {
            errors.push(`Percentages must sum to 100, got ${this._round(total)}`);
        }

        return {
            valid: errors.length === 0,
            errors,
            warnings,
            total: this._round(total)
        };
    }

    /**
     * Genera porcentajes equitativos como punto de partida
     * @param {Array<string>} participants - Array de participantes
     * @returns {Object} - Objeto con porcentajes equitativos
     */
    generateEqualPercentages(participants) {
        const percentage = this._round(100 / participants.length);
        const percentages = {};

        participants.forEach((participant, index) => {
            // El primer participante absorbe el residuo
            if (index === 0) {
                const residue = this._round(100 - (percentage * participants.length));
                percentages[participant] = this._round(percentage + residue);
            } else {
                percentages[participant] = percentage;
            }
        });

        return percentages;
    }

    /**
     * Ajusta porcentajes para que sumen exactamente 100
     * @param {Object} percentages - Objeto con porcentajes
     * @returns {Object} - Porcentajes ajustados
     */
    adjustPercentages(percentages) {
        const total = Object.values(percentages).reduce((sum, p) => sum + p, 0);
        
        if (Math.abs(total - 100) < 0.01) {
            return percentages; // Ya están correctos
        }

        const adjusted = {};
        const factor = 100 / total;

        Object.entries(percentages).forEach(([participant, percentage]) => {
            adjusted[participant] = this._round(percentage * factor);
        });

        // Ajustar residuo en el primer participante
        const adjustedTotal = Object.values(adjusted).reduce((sum, p) => sum + p, 0);
        const residue = this._round(100 - adjustedTotal);
        
        if (residue !== 0) {
            const firstParticipant = Object.keys(adjusted)[0];
            adjusted[firstParticipant] = this._round(adjusted[firstParticipant] + residue);
        }

        return adjusted;
    }

    /**
     * Calcula el balance total de un viaje usando porcentajes
     * @param {Array} expenses - Array de gastos con sus porcentajes
     * @param {Array<string>} participants - Array de participantes
     * @returns {Object} - Balance total
     */
    calculateTripBalance(expenses, participants) {
        if (!Array.isArray(expenses) || expenses.length === 0) {
            return this._createEmptyBalance(participants);
        }

        // Inicializar balances
        const balances = {};
        participants.forEach(participant => {
            balances[participant] = {
                paid: 0,
                owes: 0,
                balance: 0
            };
        });

        // Procesar cada gasto
        expenses.forEach(expense => {
            const { paidBy, percentages } = expense;

            if (!percentages) {
                console.warn('Expense missing percentages, skipping');
                return;
            }

            const result = this.calculate(expense, participants, { percentages });

            // Actualizar cuánto pagó cada persona
            if (balances[paidBy]) {
                balances[paidBy].paid += expense.amount;
            }

            // Actualizar cuánto debe cada persona
            Object.entries(result.splits).forEach(([participant, amount]) => {
                if (balances[participant]) {
                    balances[participant].owes += amount;
                }
            });
        });

        // Calcular balance final
        Object.keys(balances).forEach(participant => {
            balances[participant].balance = this._round(
                balances[participant].paid - balances[participant].owes
            );
        });

        // Calcular total de gastos
        const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);

        return {
            balances,
            totalExpenses: this._round(totalExpenses),
            participantCount: participants.length,
            expenseCount: expenses.length,
            strategy: this.name
        };
    }

    /**
     * Crea un balance vacío
     * @param {Array<string>} participants - Array de participantes
     * @returns {Object}
     * @private
     */
    _createEmptyBalance(participants) {
        const balances = {};
        participants.forEach(participant => {
            balances[participant] = {
                paid: 0,
                owes: 0,
                balance: 0
            };
        });

        return {
            balances,
            totalExpenses: 0,
            participantCount: participants.length,
            expenseCount: 0,
            strategy: this.name
        };
    }

    /**
     * Verifica si la estrategia es aplicable
     * @param {Object} expense - Objeto de gasto
     * @param {Object} options - Opciones adicionales
     * @returns {boolean}
     */
    isApplicable(expense, options = {}) {
        // Requiere que se proporcionen porcentajes
        return options.percentages && typeof options.percentages === 'object';
    }
}

export default PercentageSplitStrategy;
