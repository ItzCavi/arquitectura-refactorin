/**
 * SERVICIO DE CÁLCULO DE GASTOS
 * 
 * Propósito: Gestionar el cálculo de gastos usando diferentes estrategias (Patrón Strategy).
 * 
 * Este servicio actúa como Context en el patrón Strategy, permitiendo:
 * - Seleccionar la estrategia de cálculo apropiada
 * - Calcular divisiones de gastos
 * - Calcular balances de viajes
 * - Cambiar estrategias en tiempo de ejecución
 * 
 * Ventajas:
 * - Flexibilidad para diferentes formas de dividir gastos
 * - Fácil agregar nuevas estrategias
 * - Código cliente desacoplado de las estrategias
 * - Cumple con el principio Open/Closed
 * 
 * Uso:
 * import expenseCalculationService from '@/application/services/expenseCalculationService';
 * 
 * // Calcular con división equitativa
 * const result = expenseCalculationService.calculateExpense(expense, participants, 'EQUAL');
 * 
 * // Calcular con porcentajes
 * const result = expenseCalculationService.calculateExpense(
 *   expense, 
 *   participants, 
 *   'PERCENTAGE',
 *   { percentages: { 'user1@email.com': 50, 'user2@email.com': 50 } }
 * );
 * 
 * Arquitectura Hexagonal - Capa de Aplicación
 */

import EqualSplitStrategy from '../strategies/EqualSplitStrategy';
import PercentageSplitStrategy from '../strategies/PercentageSplitStrategy';
import CustomSplitStrategy from '../strategies/CustomSplitStrategy';
import { StrategyTypes } from '../strategies/ExpenseCalculationStrategy';

class ExpenseCalculationService {
    constructor() {
        // Inicializar estrategias disponibles
        this.strategies = {
            [StrategyTypes.EQUAL]: new EqualSplitStrategy(),
            [StrategyTypes.PERCENTAGE]: new PercentageSplitStrategy(),
            [StrategyTypes.CUSTOM]: new CustomSplitStrategy()
        };

        // Estrategia por defecto
        this.defaultStrategy = StrategyTypes.EQUAL;
        
        // Estrategia actual
        this.currentStrategy = this.strategies[this.defaultStrategy];
    }

    /**
     * Establece la estrategia a utilizar
     * @param {string} strategyType - Tipo de estrategia (EQUAL, PERCENTAGE, CUSTOM)
     */
    setStrategy(strategyType) {
        if (!this.strategies[strategyType]) {
            throw new Error(`Unknown strategy type: ${strategyType}`);
        }
        
        this.currentStrategy = this.strategies[strategyType];
        console.log(`Strategy changed to: ${strategyType}`);
    }

    /**
     * Obtiene la estrategia actual
     * @returns {ExpenseCalculationStrategy}
     */
    getStrategy() {
        return this.currentStrategy;
    }

    /**
     * Obtiene el tipo de estrategia actual
     * @returns {string}
     */
    getCurrentStrategyType() {
        return this.currentStrategy.getName();
    }

    /**
     * Calcula la división de un gasto usando la estrategia especificada
     * @param {Object} expense - Objeto de gasto
     * @param {Array<string>} participants - Array de participantes
     * @param {string} strategyType - Tipo de estrategia (opcional, usa la actual si no se especifica)
     * @param {Object} options - Opciones adicionales para la estrategia
     * @returns {Object} - Resultado del cálculo
     */
    calculateExpense(expense, participants, strategyType = null, options = {}) {
        // Determinar qué estrategia usar
        let strategy = this.currentStrategy;
        
        if (strategyType) {
            if (!this.strategies[strategyType]) {
                throw new Error(`Unknown strategy type: ${strategyType}`);
            }
            strategy = this.strategies[strategyType];
        }

        // Si el gasto tiene una estrategia definida, usarla
        if (expense.splitStrategy && this.strategies[expense.splitStrategy]) {
            strategy = this.strategies[expense.splitStrategy];
        }

        // Calcular usando la estrategia seleccionada
        try {
            return strategy.calculate(expense, participants, options);
        } catch (error) {
            console.error('Error calculating expense:', error);
            throw error;
        }
    }

    /**
     * Calcula el balance total de un viaje
     * @param {Object} trip - Objeto de viaje con gastos
     * @param {string} strategyType - Tipo de estrategia (opcional)
     * @returns {Object} - Balance total del viaje
     */
    calculateTripBalance(trip, strategyType = null) {
        if (!trip || !trip.expenses) {
            throw new Error('Invalid trip object');
        }

        // Obtener todos los participantes
        const participants = [trip.organizer, ...(trip.participants || [])];

        // Recopilar todos los gastos de todas las categorías
        const allExpenses = [
            ...(trip.expenses.RENT || []),
            ...(trip.expenses.OUTINGS || []),
            ...(trip.expenses.TRANSPORT || [])
        ];

        // Determinar estrategia
        const strategy = strategyType 
            ? this.strategies[strategyType] 
            : this.currentStrategy;

        if (!strategy) {
            throw new Error('No valid strategy available');
        }

        // Calcular balance usando la estrategia
        try {
            return strategy.calculateTripBalance(allExpenses, participants);
        } catch (error) {
            console.error('Error calculating trip balance:', error);
            throw error;
        }
    }

    /**
     * Calcula el balance de una categoría específica
     * @param {Object} trip - Objeto de viaje
     * @param {string} category - Categoría (RENT, OUTINGS, TRANSPORT)
     * @param {string} strategyType - Tipo de estrategia (opcional)
     * @returns {Object} - Balance de la categoría
     */
    calculateCategoryBalance(trip, category, strategyType = null) {
        if (!trip || !trip.expenses || !trip.expenses[category]) {
            throw new Error('Invalid trip or category');
        }

        const participants = [trip.organizer, ...(trip.participants || [])];
        const expenses = trip.expenses[category];

        const strategy = strategyType 
            ? this.strategies[strategyType] 
            : this.currentStrategy;

        try {
            return strategy.calculateTripBalance(expenses, participants);
        } catch (error) {
            console.error('Error calculating category balance:', error);
            throw error;
        }
    }

    /**
     * Calcula quién debe a quién y cuánto
     * @param {Object} trip - Objeto de viaje
     * @param {string} strategyType - Tipo de estrategia (opcional)
     * @returns {Array} - Array de pagos necesarios para saldar cuentas
     */
    calculateSettlements(trip, strategyType = null) {
        const balance = this.calculateTripBalance(trip, strategyType);
        
        if (!balance.balances) {
            return [];
        }

        // Usar la estrategia EqualSplit para calcular settlements
        const equalStrategy = this.strategies[StrategyTypes.EQUAL];
        return equalStrategy._calculateSettlements(balance.balances);
    }

    /**
     * Genera un resumen legible del balance
     * @param {Object} trip - Objeto de viaje
     * @param {string} strategyType - Tipo de estrategia (opcional)
     * @returns {string} - Resumen en texto
     */
    generateBalanceSummary(trip, strategyType = null) {
        const balance = this.calculateTripBalance(trip, strategyType);
        const settlements = this.calculateSettlements(trip, strategyType);

        let summary = `=== RESUMEN DE GASTOS: ${trip.name} ===\n\n`;
        summary += `Total de gastos: ${trip.currencyType} ${balance.totalExpenses}\n`;
        summary += `Participantes: ${balance.participantCount}\n`;
        summary += `Número de gastos: ${balance.expenseCount}\n`;
        summary += `Estrategia: ${balance.strategy}\n\n`;

        summary += `--- BALANCES POR PERSONA ---\n`;
        Object.entries(balance.balances).forEach(([person, data]) => {
            summary += `${person}:\n`;
            summary += `  Pagó: ${trip.currencyType} ${data.paid}\n`;
            summary += `  Debe: ${trip.currencyType} ${data.owes}\n`;
            summary += `  Balance: ${trip.currencyType} ${data.balance} `;
            summary += data.balance > 0 ? '(le deben)\n' : data.balance < 0 ? '(debe)\n' : '(saldado)\n';
            summary += '\n';
        });

        if (settlements.length === 0) {
            summary += '--- TODAS LAS CUENTAS ESTÁN SALDADAS ---\n';
        } else {
            summary += `--- PAGOS NECESARIOS (${settlements.length}) ---\n`;
            settlements.forEach((settlement, index) => {
                summary += `${index + 1}. ${settlement.from} debe pagar ${trip.currencyType} ${settlement.amount} a ${settlement.to}\n`;
            });
        }

        return summary;
    }

    /**
     * Valida opciones para una estrategia específica
     * @param {string} strategyType - Tipo de estrategia
     * @param {Object} options - Opciones a validar
     * @param {Array<string>} participants - Array de participantes
     * @param {number} totalAmount - Monto total (para CUSTOM)
     * @returns {Object} - Resultado de validación
     */
    validateStrategyOptions(strategyType, options, participants, totalAmount = null) {
        const strategy = this.strategies[strategyType];
        
        if (!strategy) {
            return {
                valid: false,
                errors: [`Unknown strategy type: ${strategyType}`],
                warnings: []
            };
        }

        switch (strategyType) {
            case StrategyTypes.EQUAL:
                // No requiere opciones adicionales
                return {
                    valid: true,
                    errors: [],
                    warnings: []
                };

            case StrategyTypes.PERCENTAGE:
                if (!options.percentages) {
                    return {
                        valid: false,
                        errors: ['Percentages are required for PERCENTAGE strategy'],
                        warnings: []
                    };
                }
                return strategy.validatePercentages(options.percentages, participants);

            case StrategyTypes.CUSTOM:
                if (!options.customAmounts) {
                    return {
                        valid: false,
                        errors: ['Custom amounts are required for CUSTOM strategy'],
                        warnings: []
                    };
                }
                if (!totalAmount) {
                    return {
                        valid: false,
                        errors: ['Total amount is required for validating CUSTOM strategy'],
                        warnings: []
                    };
                }
                return strategy.validateCustomAmounts(options.customAmounts, participants, totalAmount);

            default:
                return {
                    valid: false,
                    errors: ['Unknown strategy type'],
                    warnings: []
                };
        }
    }

    /**
     * Genera opciones por defecto para una estrategia
     * @param {string} strategyType - Tipo de estrategia
     * @param {Array<string>} participants - Array de participantes
     * @param {number} totalAmount - Monto total
     * @returns {Object} - Opciones generadas
     */
    generateDefaultOptions(strategyType, participants, totalAmount) {
        const strategy = this.strategies[strategyType];
        
        if (!strategy) {
            throw new Error(`Unknown strategy type: ${strategyType}`);
        }

        switch (strategyType) {
            case StrategyTypes.EQUAL:
                return {}; // No requiere opciones

            case StrategyTypes.PERCENTAGE:
                return {
                    percentages: strategy.generateEqualPercentages(participants)
                };

            case StrategyTypes.CUSTOM:
                return {
                    customAmounts: strategy.generateEqualAmounts(participants, totalAmount)
                };

            default:
                return {};
        }
    }

    /**
     * Obtiene información sobre todas las estrategias disponibles
     * @returns {Array} - Array con información de estrategias
     */
    getAvailableStrategies() {
        return Object.entries(this.strategies).map(([type, strategy]) => ({
            type,
            name: strategy.getName(),
            description: strategy.getDescription()
        }));
    }

    /**
     * Verifica si una estrategia es aplicable para un gasto
     * @param {string} strategyType - Tipo de estrategia
     * @param {Object} expense - Objeto de gasto
     * @param {Object} options - Opciones adicionales
     * @returns {boolean}
     */
    isStrategyApplicable(strategyType, expense, options = {}) {
        const strategy = this.strategies[strategyType];
        
        if (!strategy) {
            return false;
        }

        return strategy.isApplicable(expense, options);
    }

    /**
     * Convierte entre diferentes formatos de estrategia
     * @param {Object} options - Opciones en formato origen
     * @param {string} fromStrategy - Estrategia origen
     * @param {string} toStrategy - Estrategia destino
     * @param {number} totalAmount - Monto total (necesario para conversiones)
     * @returns {Object} - Opciones convertidas
     */
    convertStrategyOptions(options, fromStrategy, toStrategy, totalAmount) {
        if (fromStrategy === toStrategy) {
            return options;
        }

        const customStrategy = this.strategies[StrategyTypes.CUSTOM];
        const percentageStrategy = this.strategies[StrategyTypes.PERCENTAGE];

        // Conversión de PERCENTAGE a CUSTOM
        if (fromStrategy === StrategyTypes.PERCENTAGE && toStrategy === StrategyTypes.CUSTOM) {
            return {
                customAmounts: customStrategy.fromPercentages(options.percentages, totalAmount)
            };
        }

        // Conversión de CUSTOM a PERCENTAGE
        if (fromStrategy === StrategyTypes.CUSTOM && toStrategy === StrategyTypes.PERCENTAGE) {
            return {
                percentages: customStrategy.toPercentages(options.customAmounts, totalAmount)
            };
        }

        throw new Error(`Conversion from ${fromStrategy} to ${toStrategy} is not supported`);
    }
}

// Exportar instancia singleton
const expenseCalculationService = new ExpenseCalculationService();

export default expenseCalculationService;
export { StrategyTypes };
