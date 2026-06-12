const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const Event = require('../models/Event');
const { protect, authorize } = require('../middleware/auth');

// @route  GET /api/events
// @desc   Get all events with filters
// @access Public
router.get('/', async (req, res) => {
  try {
    const {
      search,
      location,
      category,
      dateFrom,
      dateTo,
      status,
      page = 1,
      limit = 10,
      sort = 'date',
    } = req.query;

    const query = { isPublic: true };

    // Only show approved events to public; admins can filter by status
    if (!status) {
      query.status = 'approved';
    } else {
      query.status = status;
    }

    if (search) query.$text = { $search: search };
    if (location) query.location = { $regex: location, $options: 'i' };
    if (category) query.category = category;

    // Date range filter
    if (dateFrom || dateTo) {
      query.date = {};
      if (dateFrom) query.date.$gte = new Date(dateFrom);
      if (dateTo) query.date.$lte = new Date(dateTo);
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Event.countDocuments(query);

    const events = await Event.find(query)
      .populate('organizer', 'name email')
      .sort(sort)
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      count: events.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: Number(page),
      events,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route  GET /api/events/all (admin view — all statuses)
// @access Private (admin)
router.get('/all', protect, authorize('admin'), async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = status ? { status } : {};
    const skip = (Number(page) - 1) * Number(limit);
    const total = await Event.countDocuments(query);
    const events = await Event.find(query)
      .populate('organizer', 'name email')
      .sort('-createdAt')
      .skip(skip)
      .limit(Number(limit));

    res.json({ success: true, total, events });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route  GET /api/events/:id
// @access Public
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('organizer', 'name email');
    if (!event) return res.status(404).json({ success: false, message: 'Event not found.' });
    res.json({ success: true, event });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route  POST /api/events
// @desc   Create a new event
// @access Private
router.post(
  '/',
  protect,
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('date').isISO8601().withMessage('Valid date is required'),
    body('time').notEmpty().withMessage('Time is required'),
    body('location').notEmpty().withMessage('Location is required'),
    body('capacity').isInt({ min: 1 }).withMessage('Capacity must be a positive integer'),
  ],
  async (req, res) => {
    try {
      // Admins auto-approve their own events
      const status = req.user.role === 'admin' ? 'approved' : 'pending';

      const event = await Event.create({
        ...req.body,
        organizer: req.user._id,
        status,
      });

      res.status(201).json({
        success: true,
        message: req.user.role === 'admin'
          ? 'Event created and approved.'
          : 'Event submitted for admin approval.',
        event,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

// @route  PUT /api/events/:id
// @desc   Update an event
// @access Private (organizer or admin)
router.put('/:id', protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found.' });

    const isOwner = event.organizer.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    // Prevent shrinking capacity below registered count
    if (req.body.capacity && req.body.capacity < event.registeredCount) {
      return res.status(400).json({
        success: false,
        message: `Cannot set capacity below current registrations (${event.registeredCount}).`,
      });
    }

    const updated = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, message: 'Event updated', event: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route  PATCH /api/events/:id/approve
// @desc   Approve or reject an event (admin only)
// @access Private (admin)
router.patch('/:id/approve', protect, authorize('admin'), async (req, res) => {
  try {
    const { status, reason } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be approved or rejected.' });
    }

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('organizer', 'name email');

    if (!event) return res.status(404).json({ success: false, message: 'Event not found.' });

    res.json({
      success: true,
      message: `Event ${status} successfully.`,
      event,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route  DELETE /api/events/:id
// @desc   Delete an event
// @access Private (organizer or admin)
router.delete('/:id', protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found.' });

    const isOwner = event.organizer.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    await event.deleteOne();
    res.json({ success: true, message: 'Event deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
