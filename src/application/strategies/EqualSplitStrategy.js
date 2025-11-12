/**
 * PATRÓN STRATEGY: EqualSplitStrategy
 * 
 * Propósito: Estrategia para dividir gastos equitativamente entre todos los participantes.
 * 
 * Esta es la estrategia más común y simple: el gasto total se divide en partes
 * iguales entre todos los participantes del viaje.
 * 
 * Ejemplo:
 * - Gasto: $100
 * - Participantes: 4 personas
 * - Cada uno debe: $25
 * 
 * Ventajas:
 * - Simple y justo
 * - Fácil de entender
 * - No requiere configuración adicional
 * 
 * Uso:
 * const strategy = new EqualSplitStrategy();
 * const result = strategy.calculate(expense, participants);
 * 
 * Arquitectura Hexagonal - Capa de Aplicación
 */

import ExpenseCalculationStrategy from './ExpenseCalculationStrategy';

class EqualSplitStrategy extends ExpenseCalculationStrategy {
    constructor() {
        super('EqualSplit');
    }

    /**
     * Calcula la división equitativa del gasto
     * @param {Object} expense - Objeto de gasto
     * @param {Array<string>} participants - Array de emails de participantes
     * @param {Object} options - Opciones adicionales
     * @returns {Object} - Resultado del cálculo
     */
    calculate(expense, participants, options = {}) {
        // Validar entrada
        this._validateInput(expense, participants);

        const { amount, paidBy } = expense;
        const participantCount = participants.length;

        // Calcular monto por persona
        const amountPerPerson = this._round(amount / participantCount);

        // Calcular el residuo (diferencia por redondeo)
        const totalSplit = amountPerPerson * participantCount;
        const residue = this._round(amount - totalSplit);

        // Crear objeto de división
        const splits = {};
        participants.forEach((participant, index) => {
            // El primer participante absorbe el residuo del redondeo
            if (index === 0 && residue !== 0) {
                splits[participant] = this._round(amountPerPerson + residue);
            } else {
                splits[participant] = amountPerPerson;
            }
        });

        // Calcular deudas (quién debe a quién)
        const debts = this._calculateDebts(splits, paidBy);

        // Calcular balance para quien pagó
        const paidByBalance = this._round(amount - (splits[paidBy] || 0));

        // Metadata adicional
        const metadata = {
            participantCount,
            amountPerPerson,
            residue,
            paidByBalance,
            totalAmount: amount
        };

        return this._formatResult(expense, splits, metadata);
    }

    /**
     * Obtiene una descripción de la estrategia
     * @returns {string}
     */
    getDescription() {
        return 'Divide el gasto equitativamente entre todos los participantes';
    }

    /**
     * Calcula el balance total de un viaje usando división equitativa
     * @param {Array} expenses - Array de gastos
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
            const result = this.calculate(expense, participants);
            const { paidBy } = expense;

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

        // Calcular balance final (cuánto pagó - cuánto debe)
        Object.keys(balances).forEach(participant => {
            balances[participant].balance = this._round(
                balances[participant].paid - balances[participant].owes
            );
        });

        // Calcular total de gastos
        const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);

        // Calcular quién debe a quién
        const settlements = this._calculateSettlements(balances);

        return {
            balances,
            settlements,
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
            settlements: [],
            totalExpenses: 0,
            participantCount: participants.length,
            expenseCount: 0,
            strategy: this.name
        };
    }

    /**
     * Calcula los pagos necesarios para saldar cuentas
     * @param {Object} balances - Balances de cada participante
     * @returns {Array} - Array de pagos necesarios
     * @private
     */
    _calculateSettlements(balances) {
        const settlements = [];

        // Separar deudores y acreedores
        const debtors = [];
        const creditors = [];

        Object.entries(balances).forEach(([person, data]) => {
            if (data.balance < 0) {
                debtors.push({ person, amount: Math.abs(data.balance) });
            } else if (data.balance > 0) {
                creditors.push({ person, amount: data.balance });
            }
        });

        // Ordenar por monto (mayor a menor)
        debtors.sort((a, b) => b.amount - a.amount);
        creditors.sort((a, b) => b.amount - a.amount);

        // Algoritmo greedy para minimizar transacciones
        let i = 0;
        let j = 0;

        while (i < debtors.length && j < creditors.length) {
            const debtor = debtors[i];
            const creditor = creditors[j];

            const amount = Math.min(debtor.amount, creditor.amount);

            if (amount > 0.01) { // Ignorar diferencias menores a 1 centavo
                settlements.push({
                    from: debtor.person,
                    to: creditor.person,
                    amount: this._round(amount)
                });
            }

            debtor.amount -= amount;
            creditor.amount -= amount;

            if (debtor.amount < 0.01) i++;
            if (creditor.amount < 0.01) j++;
        }

        return settlements;
    }

    /**
     * Genera un resumen legible del balance
     * @param {Object} balance - Balance calculado
     * @returns {string}
     */
    generateSummary(balance) {
        const { totalExpenses, participantCount, settlements } = balance;

        let summary = `Total de gastos: $${totalExpenses}\n`;
        summary += `Participantes: ${participantCount}\n`;
        summary += `Gasto por persona: $${this._round(totalExpenses / participantCount)}\n\n`;

        if (settlements.length === 0) {
            summary += 'Todas las cuentas están saldadas.\n';
        } else {
            summary += 'Pagos necesarios para saldar cuentas:\n';
            settlements.forEach(settlement => {
                summary += `  ${settlement.from} debe pagar $${settlement.amount} a ${settlement.to}\n`;
            });
        }

        return summary;
    }

    /**
     * Verifica si la estrategia es aplicable
     * @param {Object} expense - Objeto de gasto
     * @param {Object} options - Opciones adicionales
     * @returns {boolean}
     */
    isApplicable(expense, options = {}) {
        // Esta estrategia siempre es aplicable
        return true;
    }
}

export default EqualSplitStrategy;
