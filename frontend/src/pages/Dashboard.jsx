import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

function Dashboard() {
  const navigate = useNavigate();

  const [resumeFile, setResumeFile] = useState(null);
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    setError('');
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setError('Please upload a valid PDF file (.pdf).');
      e.target.value = null;
      setResumeFile(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5 MB.');
      e.target.value = null;
      setResumeFile(null);
      return;
    }

    setResumeFile(file);
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setError('');

    if (!resumeFile) {
      return setError('Please upload your resume in PDF format.');
    }
    if (jobDescription.trim().length < 50) {
      return setError('Please paste a complete job description (at least 50 characters).');
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append('resume', resumeFile);
      formData.append('jobTitle', jobTitle || 'Target Role');
      formData.append('jobDescription', jobDescription);

      // Send PDF + JD to Node.js backend -> Python FastAPI -> MongoDB
      const response = await API.post('/analysis/analyze', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      navigate('/results', { state: { report: response.data.report } });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Analysis failed. Please make sure both Node.js and Python servers are running.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>Resume & Job Description Analyzer</h2>
      <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
        Upload your PDF resume and paste the job description to get an explainable match score and skill gap report.
      </p>

      {error && <div className="error-msg">{error}</div>}

      <form onSubmit={handleAnalyze}>
        <div className="form-group">
          <label htmlFor="resume">1. Upload Resume (PDF only, max 5MB)</label>
          <input
            type="file"
            id="resume"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
            style={{ backgroundColor: '#f8fafc', cursor: 'pointer' }}
          />
          {resumeFile && (
            <p style={{ marginTop: '0.4rem', fontSize: '0.85rem', color: '#16a34a', fontWeight: '600' }}>
              Selected: {resumeFile.name} ({(resumeFile.size / 1024).toFixed(1)} KB)
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="jobTitle">2. Target Job Title (Optional)</label>
          <input
            type="text"
            id="jobTitle"
            placeholder="e.g., Full-Stack Developer / AI Engineer"
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="jobDescription">3. Paste Job Description</label>
          <textarea
            id="jobDescription"
            rows="8"
            placeholder="Paste the full job requirements, responsibilities, and preferred qualifications here..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="btn" disabled={loading}>
          {loading ? 'Analyzing Resume with AI...' : 'Analyze Resume Match'}
        </button>
      </form>
    </div>
  );
}

export default Dashboard;