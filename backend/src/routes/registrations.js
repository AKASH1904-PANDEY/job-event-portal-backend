const express = require('express');
const router = express.Router();
const Registration = require('../models/Registration');
const Event = require('../models/Event');
const { protect, authorize } = require('../middleware/auth');

// @route  POST /api/registrations
// @desc   Register for an event
// @access Private
router.post('/', protect, async (req, res) => {
  try {
    const { eventId, notes } = req.body;
    if (!eventId) return res.status(400).json({ success: false, message: 'Event ID is required.' });

    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found.' });
    if (event.status !== 'approved') {
      return res.status(400).json({ success: false, message: 'Event is not open for registration.' });
    }

    // Check if past
    if (new Date(event.date) < new Date()) {
      return res.status(400).json({ success: false, message: 'Cannot register for a past event.' });
    }

    // Capacity validation
    if (event.registeredCount >= event.capacity) {
      return res.status(400).json({ success: false, message: 'Event is fully booked.' });
    }

    // Duplicate check
    const existing = await Registration.findOne({ event: eventId, attendee: req.user._id });
    if (existing) {
      return res.status(409).json({ success: false, message: 'You are already registered for this event.' });
    }

    const registration = await Registration.create({
      event: eventId,
      attendee: req.user._id,
      notes,
      paymentStatus: event.price > 0 ? 'pending' : 'free',
    });

    // Increment registered count
    await Event.findByIdAndUpdate(eventId, { $inc: { registeredCount: 1 } });

    const populated = await registration.populate([
      { path: 'event', select: 'title date time location' },
      { path: 'attendee', select: 'name email' },
    ]);

    res.status(201).json({
      success: true,
      message: 'Registered successfully!',
      registration: populated,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ success: false, message: 'Already registered for this event.' });
    }
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route  GET /api/registrations/my
// @desc   Get current user's event registrations
// @access Private
router.get('/my', protect, async (req, res) => {
  try {
    const registrations = await Registration.find({ attendee: req.user._id })
      .populate('event', 'title date time location category status')
      .sort('-createdAt');

    res.json({ success: true, count: registrations.length, registrations });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route  GET /api/registrations/event/:eventId
// @desc   Get all registrations for an event (organizer/admin)
// @access Private
router.get('/event/:eventId', protect, authorize('admin', 'employer'), async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found.' });

    const isOrganizer = event.organizer.toString() === req.user._id.toString();
    if (!isOrganizer && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    const registrations = await Registration.find({ event: req.params.eventId })
      .populate('attendee', 'name email phone')
      .sort('-createdAt');

    res.json({ success: true, count: registrations.length, registrations });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route  DELETE /api/registrations/:id
// @desc   Cancel a registration
// @access Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id);
    if (!registration) return res.status(404).json({ success: false, message: 'Registration not found.' });

    const isOwner = registration.attendee.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    const eventId = registration.event;
    await registration.deleteOne();

    // Decrement registered count
    await Event.findByIdAndUpdate(eventId, { $inc: { registeredCount: -1 } });

    res.json({ success: true, message: 'Registration cancelled.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route  PATCH /api/registrations/:id/status
// @desc   Update registration status (admin)
// @access Private (admin)
router.patch('/:id/status', protect, authorize('admin'), async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['confirmed', 'cancelled', 'waitlist'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status.' });
    }

    const registration = await Registration.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('event attendee');

    if (!registration) return res.status(404).json({ success: false, message: 'Registration not found.' });

    res.json({ success: true, message: 'Status updated', registration });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
