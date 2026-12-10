const fs = require('fs');
const axios = require('axios');
const FormData = require('form-data');
const AnalysisReport = require('../models/AnalysisReport');

// Helper to safely delete temporary uploaded PDFs
const cleanupTempFile = (filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    fs.unlink(filePath, (err) => {
      if (err) console.error('Failed to delete temp file:', err.message);
    });
  }
};

// @desc    Upload resume PDF + JD, forward to Python AI service, save report
// @route   POST /api/analysis/analyze
const analyzeResume = async (req, res) => {
  const filePath = req.file ? req.file.path : null;

  try {
    const { jobTitle, jobDescription } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a PDF resume.' });
    }
    if (!jobDescription || jobDescription.trim().length < 50) {
      cleanupTempFile(filePath);
      return res.status(400).json({ message: 'Please provide a valid job description (at least 50 characters).' });
    }

    const formData = new FormData();
    formData.append('resume', fs.createReadStream(filePath), req.file.originalname);
    formData.append('job_description', jobDescription);

    const aiServiceUrl = `${process.env.AI_SERVICE_URL}/api/analyze`;

    const aiResponse = await axios.post(aiServiceUrl, formData, {
      headers: {
        ...formData.getHeaders(),
      },
      timeout: 30000,
    });

    const aiResult = aiResponse.data;

    const savedReport = await AnalysisReport.create({
      userId: req.user._id,
      jobTitle: jobTitle?.trim() || 'Target Role',
      fileName: req.file.originalname,
      overallScore: aiResult.overall_score,
      breakdown: {
        requiredSkillsScore: aiResult.breakdown.required_skills_score,
        preferredSkillsScore: aiResult.breakdown.preferred_skills_score,
        semanticSimilarityScore: aiResult.breakdown.semantic_similarity_score,
      },
      detectedResumeSkills: aiResult.detected_resume_skills || [],
      matchedSkills: aiResult.matched_skills,
      missingRequiredSkills: aiResult.missing_required_skills,
      missingPreferredSkills: aiResult.missing_preferred_skills,
      suggestions: aiResult.suggestions,
    });

    cleanupTempFile(filePath);

    res.status(201).json({
      message: 'Resume analyzed successfully!',
      report: savedReport,
    });
  } catch (error) {
    cleanupTempFile(filePath);
    console.error('Analysis error:', error.message);

    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({
        message: 'AI Analysis Service is currently offline. Please make sure the Python FastAPI server is running.',
      });
    }

    res.status(500).json({
      message: error.response?.data?.detail || 'Failed to analyze resume. Please try again.',
    });
  }
};

// @desc    Get all past analysis reports for the logged-in user
// @route   GET /api/analysis/history
const getUserReports = async (req, res) => {
  try {
    const reports = await AnalysisReport.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ reports });
  } catch (error) {
    console.error('Fetch history error:', error.message);
    res.status(500).json({ message: 'Failed to load analysis history.' });
  }
};

// @desc    Delete a specific report belonging to the logged-in user
// @route   DELETE /api/analysis/:id
const deleteReport = async (req, res) => {
  try {
    const report = await AnalysisReport.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!report) {
      return res.status(404).json({ message: 'Report not found or unauthorized.' });
    }

    res.status(200).json({ message: 'Report deleted successfully.' });
  } catch (error) {
    console.error('Delete report error:', error.message);
    res.status(500).json({ message: 'Failed to delete report.' });
  }
};

module.exports = { analyzeResume, getUserReports, deleteReport };