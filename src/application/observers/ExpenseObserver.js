/**
 * PATRÓN OBSERVER: ExpenseObserver
 * 
 * Propósito: Observer específico para reaccionar a cambios relacionados con gastos.
 * 
 * Este observer se activa cuando:
 * - Se agrega un nuevo gasto a un viaje
 * - Se actualiza un gasto existente
 * - Se elimina un gasto
 * - Se recalculan los balances
 * 
 * Ventajas:
 * - Sincronización automática de gastos
 * - Recálculo automático de balances
 * - Notificaciones de cambios en gastos
 * - Auditoría de gastos
 * 
 * Uso:
 * const observer = new ExpenseObserver('ExpenseTracker');
 * tripSubject.attach(observer);
 * 
 * Arquitectura Hexagonal - Capa de Aplicación
 */

import TripObserver, { TripEvents } from './TripObserver';

class ExpenseObserver extends TripObserver {
    constructor(name = 'ExpenseObserver') {
        super(name);
        
        // Callbacks personalizados para diferentes eventos
        this.callbacks = {
            onExpenseAdded: null,
            onExpenseUpdated: null,
            onExpenseDeleted: null,
            onBalanceCalculated: null
        };

        // Historial de gastos
        this.expenseHistory = [];
        
        // Cache de balances calculados
        this.balanceCache = new Map();
    }

    /**
     * Método principal que reacciona a eventos
     * @param {string} event - Tipo de evento
     * @param {Object} data - Datos del evento
     */
    update(event, data) {
        if (!this.isActive) {
            return;
        }

        // Registrar el evento
        this._logEvent(event, data);

        // Reaccionar según el tipo de evento
        switch (event) {
            case TripEvents.EXPENSE_ADDED:
                this._handleExpenseAdded(data);
                break;

            case TripEvents.EXPENSE_UPDATED:
                this._handleExpenseUpdated(data);
                break;

            case TripEvents.EXPENSE_DELETED:
                this._handleExpenseDeleted(data);
                break;

            case TripEvents.BALANCE_CALCULATED:
                this._handleBalanceCalculated(data);
                break;

            case TripEvents.TRIP_DELETED:
                this._handleTripDeleted(data);
                break;

            default:
                // Ignorar otros eventos
                break;
        }
    }

    /**
     * Maneja el evento de gasto agregado
     * @param {Object} data - Datos del evento
     * @private
     */
    _handleExpenseAdded(data) {
        const { tripCode, category, expense, trip } = data;

        console.log(`[${this.name}] Expense added to trip ${tripCode} in category ${category}`);
        console.log(`  Amount: ${expense.amount}, Paid by: ${expense.paidBy}`);

        // Agregar al historial
        this.expenseHistory.push({
            action: 'ADDED',
            tripCode,
            category,
            expense: { ...expense },
            timestamp: new Date().toISOString()
        });

        // Invalidar cache de balance para este viaje
        this.balanceCache.delete(tripCode);

        // Ejecutar callback personalizado si existe
        if (this.callbacks.onExpenseAdded) {
            try {
                this.callbacks.onExpenseAdded({
                    tripCode,
                    category,
                    expense,
                    trip
                });
            } catch (error) {
                console.error('Error in onExpenseAdded callback:', error);
            }
        }

        // Actualizar localStorage si estamos en el cliente
        if (typeof window !== 'undefined') {
            this._updateLocalStorage(tripCode, trip);
        }

        // Recalcular balance automáticamente
        this._recalculateBalance(tripCode, trip);
    }

    /**
     * Maneja el evento de gasto actualizado
     * @param {Object} data - Datos del evento
     * @private
     */
    _handleExpenseUpdated(data) {
        const { tripCode, category, expenseId, updates, trip } = data;

        console.log(`[${this.name}] Expense ${expenseId} updated in trip ${tripCode}`);

        // Agregar al historial
        this.expenseHistory.push({
            action: 'UPDATED',
            tripCode,
            category,
            expenseId,
            updates,
            timestamp: new Date().toISOString()
        });

        // Invalidar cache de balance
        this.balanceCache.delete(tripCode);

        // Ejecutar callback personalizado si existe
        if (this.callbacks.onExpenseUpdated) {
            try {
                this.callbacks.onExpenseUpdated({
                    tripCode,
                    category,
                    expenseId,
                    updates,
                    trip
                });
            } catch (error) {
                console.error('Error in onExpenseUpdated callback:', error);
            }
        }

        // Actualizar localStorage
        if (typeof window !== 'undefined') {
            this._updateLocalStorage(tripCode, trip);
        }

        // Recalcular balance
        this._recalculateBalance(tripCode, trip);
    }

    /**
     * Maneja el evento de gasto eliminado
     * @param {Object} data - Datos del evento
     * @private
     */
    _handleExpenseDeleted(data) {
        const { tripCode, category, expenseId, trip } = data;

        console.log(`[${this.name}] Expense ${expenseId} deleted from trip ${tripCode}`);

        // Agregar al historial
        this.expenseHistory.push({
            action: 'DELETED',
            tripCode,
            category,
            expenseId,
            timestamp: new Date().toISOString()
        });

        // Invalidar cache de balance
        this.balanceCache.delete(tripCode);

        // Ejecutar callback personalizado si existe
        if (this.callbacks.onExpenseDeleted) {
            try {
                this.callbacks.onExpenseDeleted({
                    tripCode,
                    category,
                    expenseId,
                    trip
                });
            } catch (error) {
                console.error('Error in onExpenseDeleted callback:', error);
            }
        }

        // Actualizar localStorage
        if (typeof window !== 'undefined') {
            this._updateLocalStorage(tripCode, trip);
        }

        // Recalcular balance
        this._recalculateBalance(tripCode, trip);
    }

    /**
     * Maneja el evento de balance calculado
     * @param {Object} data - Datos del evento
     * @private
     */
    _handleBalanceCalculated(data) {
        const { tripCode, balance } = data;

        console.log(`[${this.name}] Balance calculated for trip ${tripCode}`);

        // Guardar en cache
        this.balanceCache.set(tripCode, {
            balance,
            calculatedAt: new Date().toISOString()
        });

        // Ejecutar callback personalizado si existe
        if (this.callbacks.onBalanceCalculated) {
            try {
                this.callbacks.onBalanceCalculated({
                    tripCode,
                    balance
                });
            } catch (error) {
                console.error('Error in onBalanceCalculated callback:', error);
            }
        }
    }

    /**
     * Maneja el evento de viaje eliminado
     * @param {Object} data - Datos del evento
     * @private
     */
    _handleTripDeleted(data) {
        const { tripCode } = data;

        console.log(`[${this.name}] Trip ${tripCode} deleted, cleaning up expense data`);

        // Limpiar historial relacionado con este viaje
        this.expenseHistory = this.expenseHistory.filter(
            entry => entry.tripCode !== tripCode
        );

        // Limpiar cache de balance
        this.balanceCache.delete(tripCode);
    }

    /**
     * Recalcula el balance de un viaje
     * @param {string} tripCode - Código del viaje
     * @param {Object} trip - Datos del viaje
     * @private
     */
    _recalculateBalance(tripCode, trip) {
        if (!trip || !trip.expenses) {
            return;
        }

        try {
            // Calcular total de gastos por categoría
            const totals = {
                RENT: this._calculateCategoryTotal(trip.expenses.RENT || []),
                OUTINGS: this._calculateCategoryTotal(trip.expenses.OUTINGS || []),
                TRANSPORT: this._calculateCategoryTotal(trip.expenses.TRANSPORT || [])
            };

            // Calcular total general
            const grandTotal = totals.RENT + totals.OUTINGS + totals.TRANSPORT;

            // Calcular cuánto pagó cada persona
            const paidByPerson = this._calculatePaidByPerson(trip.expenses);

            // Calcular cuánto debe cada persona (división equitativa)
            const participants = [trip.organizer, ...(trip.participants || [])];
            const perPersonShare = grandTotal / participants.length;

            // Calcular balances
            const balances = {};
            participants.forEach(person => {
                const paid = paidByPerson[person] || 0;
                balances[person] = paid - perPersonShare;
            });

            const balance = {
                totals,
                grandTotal,
                paidByPerson,
                perPersonShare,
                balances,
                participants: participants.length
            };

            console.log(`[${this.name}] Balance recalculated for trip ${tripCode}:`, balance);

            // Guardar en cache
            this.balanceCache.set(tripCode, {
                balance,
                calculatedAt: new Date().toISOString()
            });

        } catch (error) {
            console.error('Error recalculating balance:', error);
        }
    }

    /**
     * Calcula el total de una categoría de gastos
     * @param {Array} expenses - Array de gastos
     * @returns {number}
     * @private
     */
    _calculateCategoryTotal(expenses) {
        return expenses.reduce((sum, expense) => sum + (expense.amount || 0), 0);
    }

    /**
     * Calcula cuánto pagó cada persona
     * @param {Object} expenses - Objeto con categorías de gastos
     * @returns {Object}
     * @private
     */
    _calculatePaidByPerson(expenses) {
        const paidByPerson = {};

        ['RENT', 'OUTINGS', 'TRANSPORT'].forEach(category => {
            const categoryExpenses = expenses[category] || [];
            categoryExpenses.forEach(expense => {
                const payer = expense.paidBy;
                if (!paidByPerson[payer]) {
                    paidByPerson[payer] = 0;
                }
                paidByPerson[payer] += expense.amount || 0;
            });
        });

        return paidByPerson;
    }

    /**
     * Actualiza el viaje en localStorage
     * @param {string} tripCode - Código del viaje
     * @param {Object} trip - Datos del viaje
     * @private
     */
    _updateLocalStorage(tripCode, trip) {
        try {
            // Actualizar en el usuario actual
            const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
            
            if (currentUser.Trips) {
                const tripIndex = currentUser.Trips.findIndex(t => t.code === tripCode);
                if (tripIndex !== -1) {
                    currentUser.Trips[tripIndex] = trip;
                    localStorage.setItem('currentUser', JSON.stringify(currentUser));
                }
            }

            // Actualizar en todos los usuarios que participan en el viaje
            Object.keys(localStorage).forEach(key => {
                if (key.includes('@')) {
                    try {
                        const user = JSON.parse(localStorage.getItem(key));
                        if (user.Trips) {
                            const userTripIndex = user.Trips.findIndex(t => t.code === tripCode);
                            if (userTripIndex !== -1) {
                                user.Trips[userTripIndex] = trip;
                                localStorage.setItem(key, JSON.stringify(user));
                            }
                        }
                    } catch (error) {
                        // Ignorar errores de parsing
                    }
                }
            });
        } catch (error) {
            console.error('Error updating localStorage:', error);
        }
    }

    /**
     * Registra un evento en el log
     * @param {string} event - Tipo de evento
     * @param {Object} data - Datos del evento
     * @private
     */
    _logEvent(event, data) {
        console.log(`[${this.name}] Event received:`, event);
    }

    /**
     * Establece callbacks personalizados
     */
    onExpenseAdded(callback) {
        if (typeof callback === 'function') {
            this.callbacks.onExpenseAdded = callback;
        }
    }

    onExpenseUpdated(callback) {
        if (typeof callback === 'function') {
            this.callbacks.onExpenseUpdated = callback;
        }
    }

    onExpenseDeleted(callback) {
        if (typeof callback === 'function') {
            this.callbacks.onExpenseDeleted = callback;
        }
    }

    onBalanceCalculated(callback) {
        if (typeof callback === 'function') {
            this.callbacks.onBalanceCalculated = callback;
        }
    }

    /**
     * Obtiene el historial de gastos
     * @param {string} tripCode - Código del viaje (opcional)
     * @returns {Array}
     */
    getExpenseHistory(tripCode = null) {
        if (tripCode) {
            return this.expenseHistory.filter(entry => entry.tripCode === tripCode);
        }
        return [...this.expenseHistory];
    }

    /**
     * Obtiene el balance de un viaje desde el cache
     * @param {string} tripCode - Código del viaje
     * @returns {Object|null}
     */
    getCachedBalance(tripCode) {
        return this.balanceCache.get(tripCode) || null;
    }

    /**
     * Limpia el historial de gastos
     */
    clearHistory() {
        this.expenseHistory = [];
        this.balanceCache.clear();
    }

    /**
     * Obtiene estadísticas de gastos
     * @returns {Object}
     */
    getStats() {
        return {
            totalEvents: this.expenseHistory.length,
            added: this.expenseHistory.filter(e => e.action === 'ADDED').length,
            updated: this.expenseHistory.filter(e => e.action === 'UPDATED').length,
            deleted: this.expenseHistory.filter(e => e.action === 'DELETED').length,
            cachedBalances: this.balanceCache.size
        };
    }
}

export default ExpenseObserver;
