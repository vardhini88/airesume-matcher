const mongoose = require('mongoose');

const analysisReportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    jobTitle: {
      type: String,
      default: 'Target Role',
      trim: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    overallScore: {
      type: Number,
      required: true,
    },
    breakdown: {
      requiredSkillsScore: { type: Number, default: 0 },
      preferredSkillsScore: { type: Number, default: 0 },
      semanticSimilarityScore: { type: Number, default: 0 },
    },
    matchedSkills: {
      type: [String],
      default: [],
    },
    detectedResumeSkills: {
      type: [String],
      default: [],
    },
    missingRequiredSkills: {
      type: [String],
      default: [],
    },
    missingPreferredSkills: {
      type: [String],
      default: [],
    },
    suggestions: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('AnalysisReport', analysisReportSchema);