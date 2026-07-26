import React, { useState } from 'react';
import { api } from '../../services/api';

export default function CaseSummary({ baseURL, role, Icon }) {
  const [query,   setQuery]   = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  async function search() {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await api.query(query);
      setResults(res);
    } catch(e) { console.error(e); }
    setLoading(false);
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-eyebrow">Investigator Decision Support</div>
        <div className="page-title">Case Lookup &amp; Search</div>
        <div className="page-sub">Search FIR records by crime type, district, or keyword</div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <input
            className="input" value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="e.g. cyber crime cases in 2025, murder cases in Bengaluru..."
            onKeyDown={e => e.key === 'Enter' && search()}
          />
          <button className="btn btn-primary" onClick={search} disabled={loading}>
            <Icon name="Search"/> {loading ? 'Searching...' : 'Search'}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading"><div className="loading-spinner"/><div className="loading-text">Searching database...</div></div>
      ) : results ? (
        <div className="card">
          <div className="card-header">
            <div className="card-title"><Icon name="FileText"/>Search Results</div>
            <span className="badge badge-blue">{results.count} found</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Crime No.</th>
                  <th>Type</th>
                  <th>Gravity</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Brief Facts</th>
                </tr>
              </thead>
              <tbody>
                {(results.results || []).map((r, i) => (
                  <tr key={i}>
                    <td className="td-mono">{r.CrimeNo}</td>
                    <td>{r.CrimeType}</td>
                    <td><span className={`badge ${r.Gravity==='Heinous'?'badge-red':r.Gravity==='Non-Heinous'?'badge-amber':'badge-blue'}`}>{r.Gravity}</span></td>
                    <td className="td-mono">{r.CrimeRegisteredDate}</td>
                    <td><span className="badge badge-blue">{r.Status}</span></td>
                    <td style={{ maxWidth: 320, fontSize: 11.5, color: 'var(--text-muted)' }}>{r.BriefFacts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="card empty-state">
          <Icon name="FileText" size={36} className="empty-icon"/>
          <div className="empty-title">No Search Performed</div>
          <div className="empty-desc">Enter a search query above to find matching FIR cases</div>
        </div>
      )}
    </div>
  );
}
