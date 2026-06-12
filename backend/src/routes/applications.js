const express = require('express');
const router = express.Router();
const Application = require('../models/Application');
const Job = require('../models/Job');
const { protect, authorize } = require('../middleware/auth');

// @route  POST /api/applications
// @desc   Apply for a job
// @access Private (user only)
router.post('/', protect, authorize('user'), async (req, res) => {
  try {
    const { jobId, coverLetter, resumeUrl } = req.body;

    if (!jobId) return res.status(400).json({ success: false, message: 'Job ID is required.' });

    const job = await Job.findById(jobId);
    if (!job || !job.isActive) {
      return res.status(404).json({ success: false, message: 'Job not found or no longer active.' });
    }

    // Check if deadline passed
    if (job.deadline && new Date() > new Date(job.deadline)) {
      return res.status(400).json({ success: false, message: 'Application deadline has passed.' });
    }

    const existing = await Application.findOne({ job: jobId, applicant: req.user._id });
    if (existing) {
      return res.status(409).json({ success: false, message: 'You have already applied for this job.' });
    }

    const application = await Application.create({
      job: jobId,
      applicant: req.user._id,
      coverLetter,
      resumeUrl,
    });

    // Increment application count on job
    await Job.findByIdAndUpdate(jobId, { $inc: { applicationsCount: 1 } });

    const populated = await application.populate([
      { path: 'job', select: 'title company location' },
      { path: 'applicant', select: 'name email' },
    ]);

    res.status(201).json({ success: true, message: 'Application submitted successfully!', application: populated });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ success: false, message: 'You have already applied for this job.' });
    }
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route  GET /api/applications/my
// @desc   Get current user's applications
// @access Private
router.get('/my', protect, async (req, res) => {
  try {
    const applications = await Application.find({ applicant: req.user._id })
      .populate('job', 'title company location jobType salary')
      .sort('-createdAt');

    res.json({ success: true, count: applications.length, applications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route  GET /api/applications/job/:jobId
// @desc   Get all applications for a specific job (employer/admin)
// @access Private
router.get('/job/:jobId', protect, authorize('employer', 'admin'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });

    if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    const applications = await Application.find({ job: req.params.jobId })
      .populate('applicant', 'name email phone')
      .sort('-createdAt');

    res.json({ success: true, count: applications.length, applications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route  GET /api/applications/:id
// @desc   Get single application
// @access Private
router.get('/:id', protect, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('job', 'title company location jobType')
      .populate('applicant', 'name email phone');

    if (!application) return res.status(404).json({ success: false, message: 'Application not found.' });

    // Only owner, employer of that job, or admin
    const isApplicant = application.applicant._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isApplicant && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    res.json({ success: true, application });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route  PUT /api/applications/:id/status
// @desc   Update application status (employer/admin)
// @access Private
router.put('/:id/status', protect, authorize('employer', 'admin'), async (req, res) => {
  try {
    const { status, notes } = req.body;
    const validStatuses = ['pending', 'reviewing', 'shortlisted', 'rejected', 'hired'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }

    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status, notes },
      { new: true }
    ).populate('job applicant');

    if (!application) return res.status(404).json({ success: false, message: 'Application not found.' });

    res.json({ success: true, message: 'Status updated', application });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route  DELETE /api/applications/:id
// @desc   Withdraw/delete an application (applicant only)
// @access Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ success: false, message: 'Application not found.' });

    if (application.applicant.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to withdraw this application.' });
    }

    const jobId = application.job;
    await application.deleteOne();

    // Decrement application count
    await Job.findByIdAndUpdate(jobId, { $inc: { applicationsCount: -1 } });

    res.json({ success: true, message: 'Application withdrawn successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
