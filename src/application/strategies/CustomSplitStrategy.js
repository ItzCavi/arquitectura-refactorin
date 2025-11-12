/**
 * PATRÓN STRATEGY: CustomSplitStrategy
 * 
 * Propósito: Estrategia para dividir gastos con montos personalizados por persona.
 * 
 * Esta estrategia permite asignar montos específicos a cada participante,
 * útil cuando cada persona debe pagar una cantidad exacta diferente.
 * 
 * Ejemplo:
 * - Gasto total: $100
 * - Participante A: $45
 * - Participante B: $35
 * - Participante C: $20
 * 
 * Ventajas:
 * - Máxima flexibilidad
 * - Control total sobre la distribución
 * - Útil para gastos muy específicos
 * 
 * Uso:
 * const strategy = new CustomSplitStrategy();
 * const result = strategy.calculate(expense, participants, {
 *   customAmounts: { 'user1@email.com': 45, 'user2@email.com': 35, 'user3@email.com': 20 }
 * });
 * 
 * Arquitectura Hexagonal - Capa de Aplicación
 */

import ExpenseCalculationStrategy from './ExpenseCalculationStrategy';

class CustomSplitStrategy extends ExpenseCalculationStrategy {
    constructor() {
        super('CustomSplit');
    }

    /**
     * Calcula la división con montos personalizados
     * @param {Object} expense - Objeto de gasto
     * @param {Array<string>} participants - Array de emails de participantes
     * @param {Object} options - Opciones con customAmounts: { email: amount }
     * @returns {Object} - Resultado del cálculo
     */
    calculate(expense, participants, options = {}) {
        // Validar entrada
        this._validateInput(expense, participants);

        const { amount, paidBy } = expense;
        const { customAmounts } = options;

        // Validar que se proporcionaron montos personalizados
        if (!customAmounts || typeof customAmounts !== 'object') {
            throw new Error('customAmounts object is required for CustomSplitStrategy');
        }

        // Validar que todos los participantes tengan un monto
        const missingParticipants = participants.filter(p => !(p in customAmounts));
        if (missingParticipants.length > 0) {
            throw new Error(`Missing custom amounts for participants: ${missingParticipants.join(', ')}`);
        }

        // Validar que los montos sean positivos
        const invalidAmounts = Object.entries(customAmounts).filter(([_, amt]) => amt < 0);
        if (invalidAmounts.length > 0) {
            throw new Error('All custom amounts must be non-negative');
        }

        // Calcular total de montos personalizados
        const totalCustom = Object.values(customAmounts).reduce((sum, amt) => sum + amt, 0);

        // Validar que los montos sumen el total del gasto (con tolerancia de 1 centavo)
        if (Math.abs(totalCustom - amount) > 0.01) {
            throw new Error(
                `Custom amounts must sum to expense amount. Expected: ${amount}, Got: ${totalCustom}`
            );
        }

        // Crear objeto de división con montos redondeados
        const splits = {};
        let totalSplit = 0;

        participants.forEach(participant => {
            const customAmount = customAmounts[participant];
            const roundedAmount = this._round(customAmount);
            splits[participant] = roundedAmount;
            totalSplit += roundedAmount;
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
            customAmounts,
            residue,
            paidByBalance,
            totalAmount: amount,
            totalCustom: this._round(totalCustom)
        };

        return this._formatResult(expense, splits, metadata);
    }

    /**
     * Obtiene una descripción de la estrategia
     * @returns {string}
     */
    getDescription() {
        return 'Divide el gasto según montos personalizados específicos para cada participante';
    }

    /**
     * Valida un objeto de montos personalizados
     * @param {Object} customAmounts - Objeto con montos
     * @param {Array<string>} participants - Array de participantes
     * @param {number} totalAmount - Monto total del gasto
     * @returns {Object} - Resultado de validación
     */
    validateCustomAmounts(customAmounts, participants, totalAmount) {
        const errors = [];
        const warnings = [];

        // Verificar que sea un objeto
        if (!customAmounts || typeof customAmounts !== 'object') {
            errors.push('Custom amounts must be an object');
            return { valid: false, errors, warnings };
        }

        // Verificar que todos los participantes tengan monto
        const missingParticipants = participants.filter(p => !(p in customAmounts));
        if (missingParticipants.length > 0) {
            errors.push(`Missing amounts for: ${missingParticipants.join(', ')}`);
        }

        // Verificar que no haya participantes extra
        const extraParticipants = Object.keys(customAmounts).filter(p => !participants.includes(p));
        if (extraParticipants.length > 0) {
            warnings.push(`Extra amounts for non-participants: ${extraParticipants.join(', ')}`);
        }

        // Verificar que todos los montos sean válidos
        Object.entries(customAmounts).forEach(([participant, amount]) => {
            if (typeof amount !== 'number') {
                errors.push(`Amount for ${participant} must be a number`);
            } else if (amount < 0) {
                errors.push(`Amount for ${participant} cannot be negative`);
            } else if (amount > totalAmount) {
                warnings.push(`Amount for ${participant} exceeds total expense`);
            }
        });

        // Verificar que sumen el total
        const total = Object.values(customAmounts).reduce(
            (sum, amt) => sum + (typeof amt === 'number' ? amt : 0), 
            0
        );
        
        if (Math.abs(total - totalAmount) > 0.01) {
            errors.push(
                `Amounts must sum to ${totalAmount}, got ${this._round(total)}`
            );
        }

        return {
            valid: errors.length === 0,
            errors,
            warnings,
            total: this._round(total),
            difference: this._round(total - totalAmount)
        };
    }

    /**
     * Genera montos equitativos como punto de partida
     * @param {Array<string>} participants - Array de participantes
     * @param {number} totalAmount - Monto total a dividir
     * @returns {Object} - Objeto con montos equitativos
     */
    generateEqualAmounts(participants, totalAmount) {
        const amountPerPerson = this._round(totalAmount / participants.length);
        const customAmounts = {};

        let totalAssigned = 0;
        participants.forEach((participant, index) => {
            if (index === participants.length - 1) {
                // El último participante absorbe el residuo
                customAmounts[participant] = this._round(totalAmount - totalAssigned);
            } else {
                customAmounts[participant] = amountPerPerson;
                totalAssigned += amountPerPerson;
            }
        });

        return customAmounts;
    }

    /**
     * Ajusta montos para que sumen exactamente el total
     * @param {Object} customAmounts - Objeto con montos
     * @param {number} targetTotal - Total objetivo
     * @returns {Object} - Montos ajustados
     */
    adjustAmounts(customAmounts, targetTotal) {
        const currentTotal = Object.values(customAmounts).reduce((sum, amt) => sum + amt, 0);
        
        if (Math.abs(currentTotal - targetTotal) < 0.01) {
            return customAmounts; // Ya están correctos
        }

        const adjusted = {};
        const factor = targetTotal / currentTotal;

        let totalAssigned = 0;
        const participants = Object.keys(customAmounts);

        participants.forEach((participant, index) => {
            if (index === participants.length - 1) {
                // El último participante absorbe el residuo
                adjusted[participant] = this._round(targetTotal - totalAssigned);
            } else {
                const adjustedAmount = this._round(customAmounts[participant] * factor);
                adjusted[participant] = adjustedAmount;
                totalAssigned += adjustedAmount;
            }
        });

        return adjusted;
    }

    /**
     * Convierte porcentajes a montos personalizados
     * @param {Object} percentages - Objeto con porcentajes
     * @param {number} totalAmount - Monto total
     * @returns {Object} - Montos personalizados
     */
    fromPercentages(percentages, totalAmount) {
        const customAmounts = {};

        Object.entries(percentages).forEach(([participant, percentage]) => {
            customAmounts[participant] = this._round((totalAmount * percentage) / 100);
        });

        // Ajustar para que sumen exactamente el total
        return this.adjustAmounts(customAmounts, totalAmount);
    }

    /**
     * Convierte montos personalizados a porcentajes
     * @param {Object} customAmounts - Objeto con montos
     * @param {number} totalAmount - Monto total
     * @returns {Object} - Porcentajes
     */
    toPercentages(customAmounts, totalAmount) {
        const percentages = {};

        Object.entries(customAmounts).forEach(([participant, amount]) => {
            percentages[participant] = this._round((amount / totalAmount) * 100);
        });

        return percentages;
    }

    /**
     * Calcula el balance total de un viaje usando montos personalizados
     * @param {Array} expenses - Array de gastos con sus montos personalizados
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
            const { paidBy, customAmounts } = expense;

            if (!customAmounts) {
                console.warn('Expense missing customAmounts, skipping');
                return;
            }

            const result = this.calculate(expense, participants, { customAmounts });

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
        // Requiere que se proporcionen montos personalizados
        return options.customAmounts && typeof options.customAmounts === 'object';
    }
}

export default CustomSplitStrategy;
