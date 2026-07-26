import React, { useState, useEffect, useRef } from 'react';
import { api } from '../../services/api';

const KA = { minLat: 11.4, maxLat: 18.6, minLng: 73.8, maxLng: 78.7 };

const DISTRICTS = [
  { name:'Bengaluru City',   lat:12.97, lng:77.59, range:'Comm.' },
  { name:'Mysuru',           lat:12.30, lng:76.64, range:'South' },
  { name:'Hubballi',         lat:15.36, lng:75.12, range:'North' },
  { name:'Mangaluru',        lat:12.91, lng:74.86, range:'West'  },
  { name:'Kalaburagi',       lat:17.33, lng:76.82, range:'NE'    },
  { name:'Belagavi',         lat:15.85, lng:74.50, range:'North' },
  { name:'Davanagere',       lat:14.46, lng:75.92, range:'East'  },
  { name:'Shivamogga',       lat:13.93, lng:75.57, range:'East'  },
  { name:'Tumakuru',         lat:13.34, lng:77.12, range:'Cent.' },
  { name:'Raichur',          lat:16.21, lng:77.36, range:'Bal.'  },
  { name:'Ballari',          lat:15.14, lng:76.92, range:'Bal.'  },
  { name:'Hassan',           lat:13.00, lng:76.10, range:'South' },
  { name:'Vijayapura',       lat:16.83, lng:75.71, range:'North' },
  { name:'Bidar',            lat:17.91, lng:77.52, range:'NE'    },
  { name:'Mandya',           lat:12.52, lng:76.90, range:'South' },
  { name:'Chitradurga',      lat:14.23, lng:76.40, range:'East'  },
  { name:'Chikkamagaluru',   lat:13.32, lng:75.77, range:'West'  },
  { name:'Koppal',           lat:15.35, lng:76.15, range:'Bal.'  },
  { name:'Gadag',            lat:15.43, lng:75.64, range:'North' },
  { name:'Bagalkot',         lat:16.18, lng:75.70, range:'North' },
  { name:'Yadgir',           lat:16.77, lng:77.14, range:'NE'    },
  { name:'Kodagu',           lat:12.42, lng:75.74, range:'West'  },
  { name:'Udupi',            lat:13.34, lng:74.74, range:'West'  },
  { name:'Uttara Kannada',   lat:14.80, lng:74.70, range:'West'  },
  { name:'Haveri',           lat:14.80, lng:75.40, range:'East'  },
  { name:'Dharwad',          lat:15.46, lng:75.01, range:'North' },
  { name:'Chamarajanagar',   lat:11.93, lng:76.94, range:'South' },
  { name:'Kolar',            lat:13.14, lng:78.13, range:'Cent.' },
  { name:'Chickballapura',   lat:13.44, lng:77.73, range:'Cent.' },
  { name:'Bengaluru Rural',  lat:13.10, lng:77.58, range:'Cent.' },
  { name:'Vijayanagara',     lat:15.18, lng:76.52, range:'Bal.'  },
  { name:'Mandya',           lat:12.52, lng:76.90, range:'South' },
];

function toX(lng, W) { return ((lng - KA.minLng) / (KA.maxLng - KA.minLng)) * W; }
function toY(lat, H) { return H - ((lat - KA.minLat) / (KA.maxLat - KA.minLat)) * H; }

export default function HeatMap({ baseURL, role, Icon }) {
  const [clusters,  setClusters]  = useState([]);
  const [loading,   setLoading]   = useState(false);
  const [selected,  setSelected]  = useState(null);
  const [crimeType, setCrimeType] = useState('');
  const [showLabels,setShowLabels]= useState(true);
  const canvasRef = useRef(null);

  async function load() {
    setLoading(true);
    setSelected(null);
    try {
      const res = await api.hotspots({ dateFrom:'2022-01-01', dateTo:'2026-06-01', crimeHeadID: crimeType||undefined });
      setClusters(res.clusters || []);
    } catch(e) { console.error(e); }
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const W = canvas.width  = canvas.offsetWidth;
    const H = canvas.height = canvas.offsetHeight;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, W, H);

    // Background
    ctx.fillStyle = '#f4f6f8';
    ctx.fillRect(0, 0, W, H);

    // Karnataka boundary approximation (convex hull-ish polygon)
    const boundary = [
      [74.0,15.0],[74.2,15.8],[74.3,16.5],[74.6,17.0],[74.9,17.4],
      [75.4,17.9],[75.8,18.0],[76.5,18.0],[77.0,17.6],[77.5,17.2],
      [78.0,16.8],[78.4,16.2],[78.5,15.4],[78.3,14.8],[78.2,14.0],
      [77.8,13.0],[77.8,12.5],[77.5,12.0],[77.0,11.6],[76.6,11.4],
      [76.0,11.7],[75.5,12.0],[75.0,12.5],[74.5,12.8],[74.0,13.5],
      [73.9,14.2],[74.0,15.0],
    ];

    ctx.beginPath();
    boundary.forEach(([lng, lat], i) => {
      const x = toX(lng, W), y = toY(lat, H);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle   = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = 'rgba(139,26,26,0.25)';
    ctx.lineWidth   = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Grid lines
    ctx.strokeStyle = 'rgba(16,24,40,0.04)';
    ctx.lineWidth   = 0.5;
    for (let i = 0; i <= 8; i++) {
      const x = (i/8)*W, y = (i/8)*H;
      ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke();
    }

    // Draw district markers
    DISTRICTS.forEach(d => {
      const x = toX(d.lng, W), y = toY(d.lat, H);
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI*2);
      ctx.fillStyle = 'rgba(91,104,120,0.35)';
      ctx.fill();
      if (showLabels) {
        ctx.fillStyle  = 'rgba(91,104,120,0.8)';
        ctx.font       = '8px Inter, sans-serif';
        ctx.textAlign  = 'center';
        ctx.fillText(d.name.split(' ')[0], x, y - 5);
      }
    });

    // Draw hotspot clusters
    clusters.forEach(c => {
      const x   = toX(c.centroidLng, W);
      const y   = toY(c.centroidLat, H);
      const r   = Math.max(16, Math.min(60, c.crimeCount * 2.5));
      const norm= Math.min(1, c.crimeCount / 30);

      // Outer pulse ring
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, r * 2);
      gradient.addColorStop(0,   `rgba(192,57,43,${norm * 0.65})`);
      gradient.addColorStop(0.3, `rgba(192,100,27,${norm * 0.28})`);
      gradient.addColorStop(0.7, `rgba(184,134,11,${norm * 0.10})`);
      gradient.addColorStop(1,   'rgba(0,0,0,0)');
      ctx.beginPath();
      ctx.arc(x, y, r * 2, 0, Math.PI*2);
      ctx.fillStyle = gradient;
      ctx.fill();

      // Core dot
      ctx.beginPath();
      ctx.arc(x, y, Math.max(6, r * 0.35), 0, Math.PI*2);
      ctx.fillStyle   = `rgba(192,57,43,${0.75 + norm * 0.25})`;
      ctx.strokeStyle = 'rgba(192,57,43,0.5)';
      ctx.lineWidth   = 1;
      ctx.fill();
      ctx.stroke();

      // Count label
      if (r > 20) {
        ctx.fillStyle    = 'white';
        ctx.font         = `bold ${Math.max(9, Math.min(13, r * 0.35))}px JetBrains Mono, monospace`;
        ctx.textAlign    = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(c.crimeCount, x, y);
      }
    });

    // Selected highlight
    if (selected) {
      const x = toX(selected.centroidLng, W);
      const y = toY(selected.centroidLat, H);
      ctx.beginPath();
      ctx.arc(x, y, 30, 0, Math.PI*2);
      ctx.strokeStyle = 'rgba(139,26,26,0.8)';
      ctx.lineWidth   = 2;
      ctx.stroke();
    }

    // Legend
    const lx = 12, ly = H - 80;
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.strokeStyle = 'rgba(16,24,40,0.08)';
    ctx.lineWidth = 1;
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(lx, ly, 110, 70, 6);
      ctx.fill();
      ctx.stroke();
    }
    [['High (>20)', '#c0392b'], ['Medium (10-20)', '#c0641b'], ['Low (<10)', '#b8860b']].forEach(([label, col], i) => {
      ctx.beginPath();
      ctx.arc(lx+10, ly+14+i*20, 5, 0, Math.PI*2);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.fillStyle = 'rgba(91,104,120,0.9)';
      ctx.font      = '10px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, lx+22, ly+14+i*20);
    });

  }, [clusters, selected, showLabels]);

  function handleClick(e) {
    const canvas = canvasRef.current;
    const rect   = canvas.getBoundingClientRect();
    const sx = canvas.width  / rect.width;
    const sy = canvas.height / rect.height;
    const mx = (e.clientX - rect.left)  * sx;
    const my = (e.clientY - rect.top)   * sy;
    const W  = canvas.width, H = canvas.height;

    const hit = clusters.find(c => {
      const x = toX(c.centroidLng, W), y = toY(c.centroidLat, H);
      const r = Math.max(16, Math.min(60, c.crimeCount * 2.5)) * 2;
      return Math.sqrt((mx-x)**2 + (my-y)**2) <= r;
    });
    setSelected(hit || null);
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-eyebrow">Spatiotemporal Analysis — DBSCAN Clustering</div>
        <div className="page-title">Crime Threat Heatmap</div>
        <div className="page-sub">Kernel density estimation across Karnataka • Click hotspot for details • Eps: 0.04° (~4km)</div>
      </div>

      {/* Controls */}
      <div className="card" style={{ marginBottom: 16, padding: '12px 16px' }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <select className="select" style={{ width: 200 }}
            value={crimeType} onChange={e => setCrimeType(e.target.value)}>
            <option value="">All Crime Types</option>
            <option value="1">Crimes Against Body</option>
            <option value="2">Crimes Against Property</option>
            <option value="3">Crimes Against Women</option>
            <option value="4">Crimes Against Children</option>
            <option value="5">Cyber Crimes</option>
            <option value="6">Narcotics & Drugs</option>
            <option value="8">SC/ST Atrocities</option>
            <option value="9">Gambling & Betting</option>
            <option value="12">Public Order</option>
          </select>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
            <input type="checkbox" checked={showLabels} onChange={e => setShowLabels(e.target.checked)}/>
            District labels
          </label>
          <button className="btn btn-primary" onClick={load} disabled={loading}>
            <Icon name="RefreshCw"/> {loading ? 'Computing...' : 'Refresh'}
          </button>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 16, fontSize: 11, color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
            <span>{clusters.length} clusters</span>
            <span>{clusters.reduce((a,c)=>a+c.crimeCount,0)} incidents mapped</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 16 }}>
        {/* Map */}
        <div className="canvas-container" style={{ flex: 1, minHeight: 520, position: 'relative' }}>
          {loading && (
            <div className="canvas-overlay">
              <div style={{ textAlign: 'center' }}>
                <div className="loading-spinner" style={{ margin: '0 auto 10px' }}/>
                <div className="loading-text">Computing spatial clusters...</div>
              </div>
            </div>
          )}
          <canvas
            ref={canvasRef}
            style={{ width: '100%', height: '100%', display: 'block', cursor: 'crosshair' }}
            onClick={handleClick}
          />
          {/* Compass */}
          <div style={{ position: 'absolute', top: 12, right: 12, fontSize: 11, color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace', textAlign: 'center' }}>
            <div style={{ fontSize: 16, color: 'var(--accent)' }}>N</div>
            <div>↑</div>
          </div>
        </div>

        {/* Side Panel */}
        <div style={{ width: 260, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Selected cluster */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 12 }}>
              <Icon name="MapPin"/>Selected Cluster
            </div>
            {selected ? (
              <div>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 10, color: 'var(--red)' }}>
                  {selected.dominantCrime}
                </div>
                <div className="data-row">
                  <span className="data-label">Crime Count</span>
                  <span className="data-value" style={{ color: 'var(--red)' }}>{selected.crimeCount}</span>
                </div>
                <div className="data-row">
                  <span className="data-label">Dominant Crime</span>
                  <span className="data-value" style={{ fontSize: 10 }}>{selected.dominantCrime}</span>
                </div>
                <div className="data-row">
                  <span className="data-label">Radius</span>
                  <span className="data-value">~{selected.radius_km} km</span>
                </div>
                <div className="data-row">
                  <span className="data-label">Latitude</span>
                  <span className="data-value">{selected.centroidLat?.toFixed(4)}</span>
                </div>
                <div className="data-row">
                  <span className="data-label">Longitude</span>
                  <span className="data-value">{selected.centroidLng?.toFixed(4)}</span>
                </div>
                <div className="info-box" style={{ marginTop: 10 }}>
                  <strong>Routine Activity Theory:</strong> This cluster signals convergence of motivated offenders and suitable targets without adequate guardianship.
                </div>
              </div>
            ) : (
              <div className="empty-state" style={{ padding: 20 }}>
                <Icon name="Target" size={24} className="empty-icon"/>
                <div className="empty-desc">Click a hotspot on the map to view cluster details</div>
              </div>
            )}
          </div>

          {/* Top clusters */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 12 }}>
              <Icon name="Activity"/>Top Hotspots
            </div>
            {clusters.slice(0, 8).map((c, i) => (
              <div key={i}
                onClick={() => setSelected(c)}
                style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '8px 0', borderBottom: '1px solid var(--border-subtle)',
                  cursor: 'pointer', fontSize: 12,
                  opacity: selected?.clusterID === c.clusterID ? 1 : 0.8,
                  transition: 'opacity 0.15s',
                }}
              >
                <div>
                  <div style={{ color: 'var(--text-primary)', marginBottom: 2, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{
                      width: 16, height: 16, borderRadius: '50%', background: 'var(--red-dim)',
                      border: '1px solid var(--red)', display: 'flex', alignItems: 'center',
                      justifyContent: 'center', fontSize: 9, color: 'var(--red)', fontWeight: 700,
                    }}>{i+1}</span>
                    Cluster {c.clusterID}
                  </div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>{c.dominantCrime?.split(' ').slice(0,3).join(' ')}</div>
                </div>
                <span className="badge badge-red">{c.crimeCount}</span>
              </div>
            ))}
            {clusters.length === 0 && !loading && (
              <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', padding: '12px 0' }}>
                No clusters detected for selected filters
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
