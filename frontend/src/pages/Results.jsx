import { useLocation, Link } from 'react-router-dom';

function Results() {
  const location = useLocation();
  const report = location.state?.report;

  if (!report) {
    return (
      <div className="card" style={{ textAlign: 'center' }}>
        <h2>No Report Found</h2>
        <p style={{ color: '#64748b', marginBottom: '1.25rem' }}>
          Please upload a resume and job description on the Dashboard to generate an analysis.
        </p>
        <Link to="/dashboard" className="btn">
          Go to Dashboard
        </Link>
      </div>
    );
  }

  const getScoreColor = (score) => {
    if (score >= 75) return '#16a34a'; // Green
    if (score >= 50) return '#d97706'; // Amber
    return '#dc2626'; // Red
  };

  return (
    <div>
      {/* Header & Overall Score Card */}
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>
            ANALYSIS REPORT • {report.createdAt ? new Date(report.createdAt).toLocaleDateString() : 'Just now'}
          </span>
          <h2 style={{ marginTop: '0.25rem' }}>{report.jobTitle}</h2>
          <p style={{ color: '#475569', fontSize: '0.9rem' }}>
            Resume File: <strong>{report.fileName}</strong>
          </p>
        </div>

        <div style={{ textAlign: 'center', padding: '1rem 1.5rem', borderRadius: '10px', backgroundColor: '#f8fafc', border: `2px solid ${getScoreColor(report.overallScore)}` }}>
          <div style={{ fontSize: '2.25rem', fontWeight: '800', color: getScoreColor(report.overallScore) }}>
            {report.overallScore}%
          </div>
          <div style={{ fontSize: '0.85rem', fontWeight: '600', color: '#475569' }}>
            Overall Match Score
          </div>
        </div>
      </div>

      {/* Explainable Score Breakdown */}
      <div className="card">
        <h3>Explainable Score Breakdown</h3>
        <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1rem' }}>
          Your score is calculated using weighted skill alignment and contextual text similarity:
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <div style={styles.metricBox}>
            <div style={styles.metricValue}>{report.breakdown?.requiredSkillsScore}%</div>
            <div style={styles.metricLabel}>Required Skills Match (50% weight)</div>
          </div>
          <div style={styles.metricBox}>
            <div style={styles.metricValue}>{report.breakdown?.preferredSkillsScore}%</div>
            <div style={styles.metricLabel}>Preferred Skills Match (20% weight)</div>
          </div>
          <div style={styles.metricBox}>
            <div style={styles.metricValue}>{report.breakdown?.semanticSimilarityScore}%</div>
            <div style={styles.metricLabel}>Contextual / Semantic Fit (30% weight)</div>
          </div>
        </div>
      </div>

      {/* Skill Gap Analysis */}
      <div className="card">
        <h3>Skill Gap Analysis</h3>
        {report.detectedResumeSkills?.length > 0 && (
          <div style={{ marginBottom: '1.25rem' }}>
            <h4 style={{ color: '#2563eb', marginBottom: '0.5rem' }}>
              All Skills Detected in Your Resume ({report.detectedResumeSkills.length})
            </h4>
            <div style={styles.badgeContainer}>
              {report.detectedResumeSkills.map((skill, idx) => (
                <span key={idx} style={{ ...styles.badge, backgroundColor: '#dbeafe', color: '#1e40af' }}>
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}
        <div style={{ marginBottom: '1.25rem' }}>
          <h4 style={{ color: '#16a34a', marginBottom: '0.5rem' }}>
            Matched Skills ({report.matchedSkills?.length || 0})
          </h4>
          <div style={styles.badgeContainer}>
            {report.matchedSkills?.length > 0 ? (
              report.matchedSkills.map((skill, idx) => (
                <span key={idx} style={{ ...styles.badge, backgroundColor: '#dcfce7', color: '#166534' }}>
                  {skill}
                </span>
              ))
            ) : (
              <span style={{ color: '#64748b', fontSize: '0.9rem' }}>No direct skill matches found.</span>
            )}
          </div>
        </div>

        <div style={{ marginBottom: '1.25rem' }}>
          <h4 style={{ color: '#dc2626', marginBottom: '0.5rem' }}>
            Missing Required Skills ({report.missingRequiredSkills?.length || 0})
          </h4>
          <div style={styles.badgeContainer}>
            {report.missingRequiredSkills?.length > 0 ? (
              report.missingRequiredSkills.map((skill, idx) => (
                <span key={idx} style={{ ...styles.badge, backgroundColor: '#fee2e2', color: '#991b1b' }}>
                  {skill}
                </span>
              ))
            ) : (
              <span style={{ color: '#16a34a', fontSize: '0.9rem' }}>All required skills matched!</span>
            )}
          </div>
        </div>

        <div>
          <h4 style={{ color: '#d97706', marginBottom: '0.5rem' }}>
            Missing Preferred Skills ({report.missingPreferredSkills?.length || 0})
          </h4>
          <div style={styles.badgeContainer}>
            {report.missingPreferredSkills?.length > 0 ? (
              report.missingPreferredSkills.map((skill, idx) => (
                <span key={idx} style={{ ...styles.badge, backgroundColor: '#fef3c7', color: '#92400e' }}>
                  {skill}
                </span>
              ))
            ) : (
              <span style={{ color: '#16a34a', fontSize: '0.9rem' }}>All preferred skills matched!</span>
            )}
          </div>
        </div>
      </div>

      {/* AI Improvement Suggestions */}
      <div className="card">
        <h3>AI-Powered Resume Improvement Suggestions</h3>
        <ul style={{ paddingLeft: '1.25rem', marginTop: '0.75rem' }}>
          {report.suggestions?.map((tip, idx) => (
            <li key={idx} style={{ marginBottom: '0.65rem', color: '#334155' }}>
              {tip}
            </li>
          ))}
        </ul>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <Link to="/dashboard" className="btn">
          Analyze Another Resume
        </Link>
        <Link to="/history" className="btn" style={{ backgroundColor: '#475569' }}>
          View All History
        </Link>
      </div>
    </div>
  );
}

const styles = {
  metricBox: {
    backgroundColor: '#f8fafc',
    padding: '1rem',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    textAlign: 'center',
  },
  metricValue: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#0f172a',
  },
  metricLabel: {
    fontSize: '0.85rem',
    color: '#64748b',
    marginTop: '0.25rem',
  },
  badgeContainer: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.5rem',
  },
  badge: {
    padding: '0.35rem 0.75rem',
    borderRadius: '999px',
    fontSize: '0.85rem',
    fontWeight: '600',
  },
};

export default Results;