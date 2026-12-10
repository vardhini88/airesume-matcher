import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

function History() {
  const navigate = useNavigate();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await API.get('/analysis/history');
        setReports(response.data.reports);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load analysis history.');
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const handleViewReport = (report) => {
    navigate('/results', { state: { report } });
  };

  const handleDeleteReport = async (reportId) => {
    if (!window.confirm('Are you sure you want to delete this analysis report?')) return;

    try {
      await API.delete(`/analysis/${reportId}`);
      setReports((prev) => prev.filter((item) => item._id !== reportId));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete report.');
    }
  };

  return (
    <div className="card">
      <h2>Previous Analysis Reports</h2>
      <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
        Review your past resume evaluations saved in your account.
      </p>

      {error && <div className="error-msg">{error}</div>}

      {loading ? (
        <p style={{ color: '#64748b' }}>Loading your reports...</p>
      ) : reports.length === 0 ? (
        <p>No analysis reports yet. Head to the Dashboard to analyze your first resume!</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {reports.map((item) => (
            <div
              key={item._id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1rem 1.25rem',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                backgroundColor: '#f8fafc',
                flexWrap: 'wrap',
                gap: '1rem',
              }}
            >
              <div>
                <h3 style={{ marginBottom: '0.25rem', fontSize: '1.05rem' }}>{item.jobTitle}</h3>
                <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
                  File: {item.fileName} • Date: {new Date(item.createdAt).toLocaleDateString()}
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ fontWeight: '700', fontSize: '1.1rem', color: '#2563eb', marginRight: '0.5rem' }}>
                  {item.overallScore}% Match
                </span>
                <button
                  onClick={() => handleViewReport(item)}
                  className="btn"
                  style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                >
                  View Report
                </button>
                <button
                  onClick={() => handleDeleteReport(item._id)}
                  className="btn"
                  style={{ padding: '0.5rem 0.9rem', fontSize: '0.9rem', backgroundColor: '#ef4444' }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default History;