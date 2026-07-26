import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';

const HEAD_MAP = {
  1:'Crimes Against Body', 2:'Crimes Against Property', 3:'Crimes Against Women',
  4:'Crimes Against Children', 5:'Cyber Crimes', 6:'Narcotics & Drugs',
  7:'Arms & Explosives', 8:'SC/ST Atrocities', 9:'Gambling & Betting',
  10:'Excise Violations', 11:'Economic Offences', 12:'Public Order',
};

const CAT_COLORS = {
  'Cyber Crimes':           '#3b82f6',
  'Crimes Against Body':    '#ef4444',
  'Crimes Against Property':'#f59e0b',
  'Crimes Against Women':   '#ec4899',
  'Narcotics & Drugs':      '#8b5cf6',
  'Gambling & Betting':     '#06b6d4',
  'Excise Violations':      '#84cc16',
  'SC/ST Atrocities':       '#f97316',
  'Economic Offences':      '#14b8a6',
  'Crimes Against Children':'#a78bfa',
  'Public Order':           '#fb923c',
  'Arms & Explosives':      '#94a3b8',
};

function color(cat) { return CAT_COLORS[cat] || '#475569'; }

function MiniSparkline({ counts, color: c }) {
  const ref = React.useRef(null);
  useEffect(() => {
    if (!ref.current || !counts?.length) return;
    const canvas = ref.current;
    const W = canvas.width = canvas.offsetWidth;
    const H = canvas.height = 32;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, W, H);
    const max = Math.max(...counts, 1);
    const pts = counts.map((v, i) => [
      (i / (counts.length - 1)) * W,
      H - (v / max) * H * 0.85 + 2
    ]);
    ctx.beginPath();
    pts.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
    ctx.strokeStyle = c;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }, [counts, c]);
  return <canvas ref={ref} style={{ width: '100%', height: 32, display: 'block' }}/>;
}

export default function Dashboard({ baseURL, role, Icon }) {
  const [data,    setData]    = useState(null);
  const [alerts,  setAlerts]  = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.dashboard({ dateFrom: '2022-01-01', dateTo: '2026-06-01' }),
      api.alerts(),
    ]).then(([dash, al]) => {
      setData(dash);
      setAlerts(al?.alerts || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="loading">
      <div className="loading-spinner"/>
      <div className="loading-text">Loading intelligence data...</div>
    </div>
  );

  const summary  = data?.summary || {};
  const series   = data?.trendSeries || {};
  const cats     = Object.keys(series);
  const critical = alerts.filter(a => a.severity === 'CRITICAL');

  return (
    <div>
      <div className="page-header">
        <div className="page-eyebrow">Karnataka State Police — SCRB</div>
        <div className="page-title">Command Center</div>
        <div className="page-sub">Real-time crime intelligence dashboard — {new Date().toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</div>
      </div>

      {/* Stats */}
      <div className="stat-grid">
        <div className="stat-card amber">
          <div className="stat-label">Total Cases</div>
          <div className="stat-value">{(summary.totalCases || 0).toLocaleString()}</div>
          <div className="stat-sub">In current dataset</div>
          <div className="stat-icon"><Icon name="BarChart2"/></div>
        </div>
        <div className="stat-card red">
          <div className="stat-label">Active Alerts</div>
          <div className="stat-value">{alerts.length}</div>
          <div className="stat-sub">{critical.length} critical spikes</div>
          <div className="stat-icon"><Icon name="AlertTriangle"/></div>
        </div>
        <div className="stat-card blue">
          <div className="stat-label">Crime Categories</div>
          <div className="stat-value">{summary.categories || cats.length}</div>
          <div className="stat-sub">Distinct offence types</div>
          <div className="stat-icon"><Icon name="Filter"/></div>
        </div>
        <div className="stat-card purple">
          <div className="stat-label">Anomalies Detected</div>
          <div className="stat-value">{summary.anomalyCount || 0}</div>
          <div className="stat-sub">Statistical deviations (&gt;2σ)</div>
          <div className="stat-icon"><Icon name="Zap"/></div>
        </div>
        <div className="stat-card red">
          <div className="stat-label">Critical Alerts</div>
          <div className="stat-value">{summary.criticalAlerts || critical.length}</div>
          <div className="stat-sub">Severity threshold &gt;3σ</div>
          <div className="stat-icon"><Icon name="Activity"/></div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Districts Covered</div>
          <div className="stat-value">38</div>
          <div className="stat-sub">All Karnataka ranges</div>
          <div className="stat-icon"><Icon name="MapPin"/></div>
        </div>
      </div>

      <div className="grid-2" style={{ gap: 16, marginBottom: 16 }}>
        {/* Alerts Panel */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Icon name="AlertTriangle"/>
              Crime Spike Alerts
            </div>
            <span className="badge badge-red">{alerts.length} active</span>
          </div>
          {alerts.length === 0 ? (
            <div className="empty-state" style={{ padding: 24 }}>
              <Icon name="Activity" size={28} className="empty-icon"/>
              <div className="empty-title">No Active Alerts</div>
              <div className="empty-desc">Crime rates are within normal parameters</div>
            </div>
          ) : (
            alerts.slice(0, 6).map((a, i) => (
              <div key={i} className={`alert-item ${a.severity?.toLowerCase()}`}>
                <div className="alert-header">
                  <div className="alert-title">{a.crimeCategory}</div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <span className={`badge ${a.severity === 'CRITICAL' ? 'badge-red' : 'badge-amber'}`}>
                      {a.severity}
                    </span>
                    <span className="badge badge-blue">{a.zScore}σ</span>
                  </div>
                </div>
                <div className="alert-meta">
                  {a.date} &nbsp;·&nbsp; {a.count} cases &nbsp;·&nbsp; avg {a.mean}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Crime Category Breakdown */}
        <div className="card">
          <div className="card-header">
            <div className="card-title"><Icon name="BarChart2"/>Crime Distribution</div>
          </div>
          {cats.length === 0 ? (
            <div className="loading"><div className="loading-spinner"/></div>
          ) : (
            cats.map((cat, i) => {
              const counts = series[cat]?.counts || [];
              const total  = counts.reduce((a, b) => a + b, 0);
              const maxTotal = Math.max(...cats.map(c => (series[c]?.counts||[]).reduce((a,b)=>a+b,0)), 1);
              const pct = (total / maxTotal) * 100;
              return (
                <div key={cat} style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 12 }}>
                    <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: color(cat), display: 'inline-block', flexShrink: 0 }}/>
                      {cat}
                    </span>
                    <span style={{ color: 'var(--text-primary)', fontFamily: 'JetBrains Mono, monospace', fontSize: 11 }}>
                      {total}
                    </span>
                  </div>
                  <div style={{ height: 4, background: 'var(--bg-elevated)', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: color(cat), borderRadius: 2, transition: 'width 0.8s' }}/>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Trend Sparklines */}
      {cats.length > 0 && (
        <div className="card">
          <div className="card-header">
            <div className="card-title"><Icon name="TrendingUp"/>Crime Trend Sparklines</div>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Last {series[cats[0]]?.dates?.length || 0} data points</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px,1fr))', gap: 12 }}>
            {cats.map(cat => {
              const counts = series[cat]?.counts || [];
              const total  = counts.reduce((a,b)=>a+b,0);
              const last   = counts[counts.length-1] || 0;
              const prev   = counts[counts.length-2] || 0;
              const trend  = last - prev;
              const col    = color(cat);
              return (
                <div key={cat} style={{
                  background: 'var(--bg-elevated)', borderRadius: 'var(--r-md)',
                  padding: '12px 14px', border: '1px solid var(--border-subtle)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: col, display: 'inline-block' }}/>
                      {cat.split(' ').slice(0,2).join(' ')}
                    </div>
                    <div style={{ fontSize: 10, color: trend >= 0 ? 'var(--red)' : 'var(--green)', fontFamily: 'JetBrains Mono, monospace' }}>
                      {trend >= 0 ? '↑' : '↓'}{Math.abs(trend)}
                    </div>
                  </div>
                  <MiniSparkline counts={counts} color={col}/>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, fontFamily: 'JetBrains Mono, monospace' }}>
                    {total} total
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
