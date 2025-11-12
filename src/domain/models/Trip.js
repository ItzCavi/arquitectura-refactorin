/**
 * MODELO DE DOMINIO: Trip
 * 
 * Este modelo representa un viaje en el sistema.
 * Utilizado en conjunto con el patrón Builder para construcción segura.
 * 
 * Arquitectura Hexagonal - Capa de Dominio
 */

import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema({
    description: { type: String, required: true },
    amount: { type: Number, required: true },
    paidBy: { type: String, required: true }, // Email del usuario que pagó
    category: { type: String, enum: ['RENT', 'OUTINGS', 'TRANSPORT'], required: true },
    date: { type: Date, default: Date.now },
    splitStrategy: { type: String, enum: ['EQUAL', 'PERCENTAGE', 'CUSTOM'], default: 'EQUAL' },
    participants: [{ type: String }] // Emails de participantes en este gasto
});

const tripSchema = new mongoose.Schema({
    name: { 
        type: String, 
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 100
    },
    code: { 
        type: String, 
        required: true, 
        unique: true,
        uppercase: true,
        match: /^[A-Z]{3}[0-9]{3}$/
    },
    currencyType: { 
        type: String, 
        required: true,
        enum: ['COP', 'USD', 'EUR', 'GBP'],
        default: 'COP'
    },
    organizer: { 
        type: String, 
        required: true,
        lowercase: true,
        trim: true
    },
    participants: [{ 
        type: String,
        lowercase: true,
        trim: true
    }],
    expenses: {
        RENT: [expenseSchema],
        OUTINGS: [expenseSchema],
        TRANSPORT: [expenseSchema]
    },
    status: {
        type: String,
        enum: ['ACTIVE', 'COMPLETED', 'CANCELLED'],
        default: 'ACTIVE'
    },
    maxParticipants: {
        type: Number,
        default: 20,
        min: 2,
        max: 50
    }
}, { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual para obtener el total de participantes
tripSchema.virtual('totalParticipants').get(function() {
    return this.participants.length + 1; // +1 por el organizador
});

// Virtual para obtener el total de gastos
tripSchema.virtual('totalExpenses').get(function() {
    const rentTotal = this.expenses.RENT.reduce((sum, exp) => sum + exp.amount, 0);
    const outingsTotal = this.expenses.OUTINGS.reduce((sum, exp) => sum + exp.amount, 0);
    const transportTotal = this.expenses.TRANSPORT.reduce((sum, exp) => sum + exp.amount, 0);
    return rentTotal + outingsTotal + transportTotal;
});

// Método para agregar un participante
tripSchema.methods.addParticipant = function(email) {
    if (!this.participants.includes(email) && email !== this.organizer) {
        if (this.totalParticipants < this.maxParticipants) {
            this.participants.push(email);
            return true;
        }
        throw new Error('Maximum participants limit reached');
    }
    return false;
};

// Método para agregar un gasto
tripSchema.methods.addExpense = function(category, expense) {
    if (!['RENT', 'OUTINGS', 'TRANSPORT'].includes(category)) {
        throw new Error('Invalid expense category');
    }
    this.expenses[category].push(expense);
};

// Índices para mejorar búsquedas
tripSchema.index({ code: 1 });
tripSchema.index({ organizer: 1 });
tripSchema.index({ participants: 1 });
tripSchema.index({ status: 1 });

export default mongoose.models.Trip || mongoose.model("Trip", tripSchema);
