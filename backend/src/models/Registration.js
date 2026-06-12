const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: [true, 'Event reference is required'],
    },
    attendee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Attendee reference is required'],
    },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled', 'waitlist'],
      default: 'confirmed',
    },
    ticketNumber: { type: String, unique: true },
    paymentStatus: {
      type: String,
      enum: ['free', 'paid', 'pending'],
      default: 'free',
    },
    notes: { type: String },
  },
  { timestamps: true }
);

// Prevent duplicate registrations
registrationSchema.index({ event: 1, attendee: 1 }, { unique: true });

// Auto-generate ticket number before save
registrationSchema.pre('save', function (next) {
  if (this.isNew && !this.ticketNumber) {
    this.ticketNumber = 'TKT-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5).toUpperCase();
  }
  next();
});

module.exports = mongoose.model('Registration', registrationSchema);
