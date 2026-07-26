import React, { useState, useEffect, useRef } from 'react';
import { api } from '../../services/api';

const COLORS = ['#8b1a1a','#0b3d6b','#1e7e44','#b8860b','#5b3a8b','#14708b','#c0641b','#1a5b8b'];

function MiniChart({ counts, forecast, color: c }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current || !counts?.length) return;
    const canvas = ref.current;
    const W = canvas.width = canvas.offsetWidth;
    const H = canvas.height = 60;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0,0,W,H);
    const all = [...counts, ...(forecast?.map(f=>f.forecast)||[])];
    const max = Math.max(...all, 1);
    const histW = (counts.length / (counts.length + (forecast?.length||0))) * W;

    ctx.beginPath();
    counts.forEach((v,i) => {
      const x=(i/(counts.length-1))*histW, y=H-(v/max)*H*0.85;
      i===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
    });
    ctx.lineTo(histW,H); ctx.lineTo(0,H); ctx.closePath();
    ctx.fillStyle = `${c}18`; ctx.fill();

    ctx.beginPath();
    counts.forEach((v,i) => {
      const x=(i/(counts.length-1))*histW, y=H-(v/max)*H*0.85;
      i===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
    });
    ctx.strokeStyle = c; ctx.lineWidth = 1.75; ctx.stroke();

    if (forecast?.length) {
      ctx.beginPath();
      ctx.setLineDash([3,3]);
      const lastY = H - (counts[counts.length-1]/max)*H*0.85;
      ctx.moveTo(histW, lastY);
      forecast.forEach((f,i) => {
        const x=histW+((i+1)/forecast.length)*(W-histW), y=H-(f.forecast/max)*H*0.85;
        ctx.lineTo(x,y);
      });
      ctx.strokeStyle = `${c}90`; ctx.stroke();
      ctx.setLineDash([]);
    }
  }, [counts, forecast, c]);
  return <canvas ref={ref} style={{ width: '100%', height: 60, display: 'block' }}/>;
}

export default function Forecasting({ baseURL, role, Icon }) {
  const [data,      setData]      = useState(null);
  const [anomalies, setAnomalies] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [dateFrom,  setDateFrom]  = useState('2022-01-01');
  const [dateTo,    setDateTo]    = useState('2026-06-01');

  async function load() {
    setLoading(true);
    try {
      const dash = await api.dashboard({ dateFrom, dateTo });
      setData(dash);
      setAnomalies(dash?.anomalies || []);
    } catch(e) { console.error(e); }
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  const trendSeries = data?.trendSeries || {};
  const forecasts   = data?.forecasts   || {};
  const categories  = Object.keys(trendSeries);

  return (
    <div>
      <div className="page-header">
        <div className="page-eyebrow">Time-Series Analysis — Statistical Forecasting</div>
        <div className="page-title">Crime Trend Forecasting</div>
        <div className="page-sub">14-day projection • Anomaly detection at 2σ threshold • Simple moving average model</div>
      </div>

      <div className="card" style={{ marginBottom: 16, padding: '12px 16px' }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <input type="date" className="input" style={{ width: 160 }} value={dateFrom} onChange={e => setDateFrom(e.target.value)}/>
          <span style={{ color: 'var(--text-muted)' }}>to</span>
          <input type="date" className="input" style={{ width: 160 }} value={dateTo} onChange={e => setDateTo(e.target.value)}/>
          <button className="btn btn-primary" onClick={load} disabled={loading}>
            <Icon name="RefreshCw"/> {loading ? 'Analyzing...' : 'Analyze'}
          </button>
          {data && (
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 18, fontSize: 12, color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
              <span>Total: <strong style={{ color: 'var(--text-primary)' }}>{(data.summary?.totalCases||0).toLocaleString()}</strong></span>
              <span>Anomalies: <strong style={{ color: 'var(--gold)' }}>{data.summary?.anomalyCount}</strong></span>
              <span>Critical: <strong style={{ color: 'var(--red)' }}>{data.summary?.criticalAlerts}</strong></span>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="loading"><div className="loading-spinner"/><div className="loading-text">Computing trends and forecasts...</div></div>
      ) : (
        <>
          {anomalies.length > 0 && (
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="card-title" style={{ marginBottom: 14 }}><Icon name="AlertTriangle"/>Detected Anomalies</div>
              {anomalies.slice(0,5).map((a,i) => (
                <div key={i} className={`alert-item ${a.severity?.toLowerCase()}`}>
                  <div className="alert-header">
                    <span className="alert-title">{a.crimeCategory}</span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <span className={`badge ${a.severity==='CRITICAL'?'badge-red':'badge-amber'}`}>{a.severity}</span>
                      <span className="badge badge-blue">{a.zScore}σ</span>
                    </div>
                  </div>
                  <div className="alert-meta">{a.date} · {a.count} cases (avg {a.mean})</div>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px,1fr))', gap: 14 }}>
            {categories.map((cat, i) => {
              const series   = trendSeries[cat];
              const forecast = forecasts[cat];
              const total    = series.counts.reduce((a,b)=>a+b,0);
              const col      = COLORS[i % COLORS.length];
              const trend    = series.counts.length > 1 ? series.counts[series.counts.length-1] - series.counts[series.counts.length-2] : 0;

              return (
                <div key={cat} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-primary)' }}>{cat}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{total.toLocaleString()} total cases</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 19, fontWeight: 700, color: col, fontFamily: 'JetBrains Mono, monospace' }}>
                        {series.counts[series.counts.length-1]||0}
                      </div>
                      <div style={{ fontSize: 10, color: trend>=0?'var(--red)':'var(--green)' }}>
                        {trend>=0?'↑':'↓'} {Math.abs(trend)} vs prev
                      </div>
                    </div>
                  </div>
                  <MiniChart counts={series.counts} forecast={forecast?.slice(0,14)} color={col}/>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 10, color: 'var(--text-muted)' }}>
                    <span>Historical</span>
                    <span style={{ color: col }}>┄┄ Forecast</span>
                  </div>
                  {forecast && (
                    <div style={{ marginTop: 10, fontSize: 11.5, color: 'var(--text-secondary)', background: 'var(--bg-elevated)', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-subtle)' }}>
                      Next 7 days projection: <strong style={{ color: 'var(--text-primary)' }}>
                        {forecast.slice(0,7).reduce((a,f)=>a+f.forecast,0)} cases
                      </strong>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
