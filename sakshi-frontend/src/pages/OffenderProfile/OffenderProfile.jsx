import React, { useState } from 'react';
import { api } from '../../services/api';

function ShapBar({ feature, contribution, maxVal }) {
  const pct   = Math.abs(contribution / maxVal) * 100;
  const label = feature.replace(/([A-Z])/g,' $1').replace(/^./, s=>s.toUpperCase()).trim();
  return (
    <div className="shap-bar">
      <div className="shap-label"><span>{label}</span><span>+{contribution.toFixed(1)}</span></div>
      <div className="shap-track"><div className="shap-fill" style={{ width: `${pct}%` }}/></div>
    </div>
  );
}

function RiskCard({ result, Icon }) {
  const tierColor = result.riskTier === 'HIGH' ? 'var(--red)' : result.riskTier === 'MEDIUM' ? 'var(--gold)' : 'var(--green)';
  const maxShap   = Math.max(...(result.shapValues||[]).map(s=>Math.abs(s.contribution)), 1);

  return (
    <div className="card" style={{ borderTop: `3px solid ${tierColor}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--text-primary)' }}>{result.accusedName}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 2 }}>Age {result.age} · ID: {String(result.accusedMasterID).slice(-6)}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 24, fontWeight: 800, color: tierColor }}>{result.riskTier}</div>
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Score: {(result.riskScore*100).toFixed(0)}/100</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Confidence: {result.confidence}</div>
        </div>
      </div>

      <div className="risk-bar-track"><div className="risk-bar-fill" style={{ width: `${result.riskScore*100}%` }}/></div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-muted)', marginBottom: 16 }}>
        <span>Low</span><span>Medium</span><span>High</span>
      </div>

      <div className="info-box" style={{ marginBottom: 16, background: tierColor === 'var(--red)' ? 'var(--red-dim)' : tierColor === 'var(--gold)' ? 'var(--gold-dim)' : 'var(--green-dim)', borderColor: 'transparent' }}>
        {result.narrative}
      </div>

      {result.features && (
        <div style={{ marginBottom: 16 }}>
          <div className="card-title" style={{ marginBottom: 10 }}>Risk Features</div>
          <div className="feature-grid">
            {Object.entries(result.features).map(([k,v]) => (
              <div key={k} className="feature-cell">
                <div className="feature-key">{k.replace(/([A-Z])/g,' $1').trim()}</div>
                <div className="feature-val">{v}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {result.shapValues?.length > 0 && (
        <div>
          <div className="card-title" style={{ marginBottom: 10 }}>SHAP Feature Contributions</div>
          {result.shapValues.map((s,i) => <ShapBar key={i} feature={s.feature} contribution={s.contribution} maxVal={maxShap}/>)}
        </div>
      )}

      {result.explanationCard && (
        <div className="info-box" style={{ marginTop: 14 }}>
          <strong>Criminological Basis:</strong> {result.explanationCard.criminologicalBasis}
        </div>
      )}
    </div>
  );
}

export default function OffenderProfile({ baseURL, role, Icon }) {
  const [input,   setInput]   = useState('1');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [batch,   setBatch]   = useState(false);

  async function score() {
    if (!input.trim()) return;
    setLoading(true);
    try {
      const ids = input.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n));
      const res = await api.riskScore(ids[0]);
      const arr = res.results || [res];
      setResults(arr.filter(r => !r.error));
    } catch(e) { console.error(e); }
    setLoading(false);
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-eyebrow">Criminology-Based Profiling — Recidivism Risk</div>
        <div className="page-title">Offender Risk Assessment</div>
        <div className="page-sub">SHAP-explained predictions • Based on Travaini et al. (2022) meta-analysis of 79 ML studies</div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-title" style={{ marginBottom: 12 }}>Enter Accused Identifier</div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <input
            className="input" value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Enter Accused ID (e.g. 1, 2, 3...)"
            onKeyDown={e => e.key === 'Enter' && score()}
          />
          <button className="btn btn-primary" onClick={score} disabled={loading}>
            <Icon name="Target"/> {loading ? 'Scoring...' : 'Generate Risk Profile'}
          </button>
        </div>
        <div style={{ marginTop: 10, fontSize: 11.5, color: 'var(--text-muted)' }}>
          Try IDs 1 through 200 — corresponds to accused records in the FIR database
        </div>
      </div>

      <div className="info-box" style={{ marginBottom: 20 }}>
        <strong>Criminological Basis:</strong> Risk scores are computed using 8 validated features from Travaini et al. (2022) meta-analysis of 79 ML recidivism studies (average AUC 0.74). Features include prior criminal history, crime escalation, network connections, and temporal patterns. All predictions include full SHAP explanations for court-admissible transparency.
      </div>

      {loading ? (
        <div className="loading"><div className="loading-spinner"/><div className="loading-text">Computing risk profile...</div></div>
      ) : results.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px,1fr))', gap: 16 }}>
          {results.map((r,i) => <RiskCard key={i} result={r} Icon={Icon}/>)}
        </div>
      ) : (
        <div className="card empty-state">
          <Icon name="UserX" size={36} className="empty-icon"/>
          <div className="empty-title">No Profile Generated</div>
          <div className="empty-desc">Enter an Accused ID above to generate a risk assessment with full explanations</div>
        </div>
      )}
    </div>
  );
}
