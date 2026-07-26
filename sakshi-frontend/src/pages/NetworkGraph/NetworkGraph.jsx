import React, { useState, useEffect, useRef } from 'react';
import { api } from '../../services/api';

const RISK_COLORS = { HIGH: '#c0392b', MEDIUM: '#b8860b', LOW: '#1e7e44', Unknown: '#8b97a5' };

export default function NetworkGraph({ baseURL, role, Icon }) {
  const [graph,    setGraph]    = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [selected, setSelected] = useState(null);
  const [limit,    setLimit]    = useState(150);
  const canvasRef = useRef(null);
  const animRef   = useRef(null);
  const nodesRef  = useRef([]);

  async function loadGraph() {
    setLoading(true);
    setSelected(null);
    try {
      const res = await api.buildGraph({ limit });
      setGraph(res.graph);
      initSim(res.graph);
    } catch (e) { console.error(e); }
    setLoading(false);
  }

  function initSim(g) {
    if (!g || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const W = canvas.width  = canvas.offsetWidth;
    const H = canvas.height = canvas.offsetHeight;

    const nodes = g.nodes.map(n => ({
      ...n,
      x: W/2 + (Math.random()-0.5)*W*0.7,
      y: H/2 + (Math.random()-0.5)*H*0.7,
      vx: 0, vy: 0,
    }));
    nodesRef.current = nodes;
    const nodeIndex = {};
    nodes.forEach(n => { nodeIndex[n.id] = n; });

    let frame = 0;
    function tick() {
      const alpha = Math.max(0.001, 1 - frame/250);
      frame++;
      nodes.forEach(n => {
        n.vx += (W/2 - n.x) * 0.0025 * alpha;
        n.vy += (H/2 - n.y) * 0.0025 * alpha;
        nodes.forEach(m => {
          if (m === n) return;
          const dx = n.x-m.x, dy = n.y-m.y;
          const d  = Math.sqrt(dx*dx+dy*dy) || 1;
          const f  = (28/(d*d)) * alpha * 50;
          n.vx += (dx/d)*f; n.vy += (dy/d)*f;
        });
      });
      g.edges.forEach(e => {
        const s = nodeIndex[e.source], t = nodeIndex[e.target];
        if (!s||!t) return;
        const dx=t.x-s.x, dy=t.y-s.y;
        const d=Math.sqrt(dx*dx+dy*dy)||1;
        const f=(d-75)*0.025*alpha;
        s.vx+=(dx/d)*f; s.vy+=(dy/d)*f;
        t.vx-=(dx/d)*f; t.vy-=(dy/d)*f;
      });
      nodes.forEach(n => {
        n.vx*=0.85; n.vy*=0.85;
        n.x+=n.vx; n.y+=n.vy;
        n.x=Math.max(18,Math.min(W-18,n.x));
        n.y=Math.max(18,Math.min(H-18,n.y));
      });
      draw(nodes, g.edges, nodeIndex, W, H);
      animRef.current = requestAnimationFrame(tick);
    }
    if (animRef.current) cancelAnimationFrame(animRef.current);
    tick();
  }

  function draw(nodes, edges, idx, W, H) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0,0,W,H);

    edges.forEach(e => {
      const s=idx[e.source], t=idx[e.target];
      if (!s||!t) return;
      ctx.beginPath();
      ctx.moveTo(s.x,s.y); ctx.lineTo(t.x,t.y);
      ctx.strokeStyle = `rgba(11,61,107,${Math.min(0.5,(e.weight||1)*0.18)})`;
      ctx.lineWidth   = Math.min(2.5, e.weight||1);
      ctx.stroke();
    });

    nodes.forEach(n => {
      const r     = n.size || 10;
      const color = RISK_COLORS[n.riskTier] || '#8b97a5';

      if (n.riskTier === 'HIGH') {
        ctx.beginPath();
        ctx.arc(n.x,n.y,r+4,0,Math.PI*2);
        ctx.fillStyle = 'rgba(192,57,43,0.12)';
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(n.x,n.y,r,0,Math.PI*2);
      ctx.fillStyle   = color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth   = 2;
      ctx.fill();
      ctx.stroke();

      if (r > 14) {
        ctx.fillStyle = '#1a2530';
        ctx.font      = '600 9px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(n.label?.split(' ')[0]||'', n.x, n.y+r+11);
      }
    });
  }

  function handleClick(e) {
    const canvas = canvasRef.current;
    const rect   = canvas.getBoundingClientRect();
    const sx = canvas.width/rect.width, sy = canvas.height/rect.height;
    const mx = (e.clientX-rect.left)*sx, my = (e.clientY-rect.top)*sy;
    const hit = nodesRef.current.find(n => {
      const dx=n.x-mx, dy=n.y-my;
      return Math.sqrt(dx*dx+dy*dy) <= (n.size||10)+4;
    });
    setSelected(hit||null);
  }

  useEffect(() => { loadGraph(); return () => { if (animRef.current) cancelAnimationFrame(animRef.current); }; }, []);

  return (
    <div>
      <div className="page-header">
        <div className="page-eyebrow">Social Network Analysis — Co-Accused Graph</div>
        <div className="page-title">Criminal Network Analysis</div>
        <div className="page-sub">Betweenness centrality • Community detection • Link analysis across FIR records</div>
      </div>

      <div className="card" style={{ marginBottom: 16, padding: '12px 16px' }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <select className="select" value={limit} onChange={e => setLimit(parseInt(e.target.value))}>
            <option value={100}>100 records</option>
            <option value={150}>150 records</option>
            <option value={200}>200 records</option>
          </select>
          <button className="btn btn-primary" onClick={loadGraph} disabled={loading}>
            <Icon name="RefreshCw"/> {loading ? 'Building...' : 'Refresh Graph'}
          </button>
          {graph && (
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 18, fontSize: 12, color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
              <span>Nodes: <strong style={{ color: 'var(--text-primary)' }}>{graph.stats?.totalNodes}</strong></span>
              <span>Edges: <strong style={{ color: 'var(--text-primary)' }}>{graph.stats?.totalEdges}</strong></span>
              <span>Repeat: <strong style={{ color: 'var(--red)' }}>{graph.stats?.repeatOffenders}</strong></span>
              <span>Communities: <strong style={{ color: 'var(--navy)' }}>{graph.stats?.communities}</strong></span>
            </div>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 16 }}>
        <div className="canvas-container" style={{ flex: 1, minHeight: 520, position: 'relative' }}>
          {loading && (
            <div className="canvas-overlay">
              <div style={{ textAlign: 'center' }}>
                <div className="loading-spinner" style={{ margin: '0 auto 10px' }}/>
                <div className="loading-text">Building criminal network...</div>
              </div>
            </div>
          )}
          <canvas ref={canvasRef} style={{ width: '100%', height: '100%', cursor: 'crosshair', display: 'block' }} onClick={handleClick}/>
          <div style={{ position: 'absolute', bottom: 12, left: 12, background: 'rgba(255,255,255,0.95)', border: '1px solid var(--border-default)', borderRadius: 8, padding: '8px 12px', fontSize: 11, display: 'flex', gap: 14, boxShadow: 'var(--shadow-sm)' }}>
            {Object.entries(RISK_COLORS).map(([tier, col]) => (
              <span key={tier} style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-secondary)' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: col, display: 'inline-block' }}/>
                {tier}
              </span>
            ))}
          </div>
        </div>

        <div style={{ width: 270, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="card">
            <div className="card-title"><Icon name="Users"/>Selected Node</div>
            {selected ? (
              <div>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 10 }}>{selected.label}</div>
                <div className="data-row"><span className="data-label">Age</span><span className="data-value">{selected.age}</span></div>
                <div className="data-row"><span className="data-label">Cases</span><span className="data-value">{selected.caseCount}</span></div>
                <div className="data-row"><span className="data-label">Risk Tier</span><span className={`risk-${selected.riskTier}`}>{selected.riskTier}</span></div>
                <div className="data-row"><span className="data-label">Connections</span><span className="data-value">{selected.degreeCentrality}</span></div>
                <div className="data-row"><span className="data-label">Broker Score</span><span className="data-value">{selected.betweennessCentrality?.toFixed(3)}</span></div>
                <div className="data-row"><span className="data-label">Community</span><span className="data-value">#{selected.community}</span></div>
                {selected.crimeTypes?.length > 0 && (
                  <div style={{ marginTop: 10 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>Crime Types</div>
                    {selected.crimeTypes.map((t,i) => (
                      <span key={i} className="badge badge-blue" style={{ marginRight: 4, marginBottom: 4, display: 'inline-block' }}>
                        {t?.split(' ').slice(0,2).join(' ')}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="empty-state" style={{ padding: 20 }}>
                <Icon name="Target" size={24} className="empty-icon"/>
                <div className="empty-desc">Click a node on the graph to view profile details</div>
              </div>
            )}
          </div>

          {graph?.keyNodes?.length > 0 && (
            <div className="card">
              <div className="card-title"><Icon name="Zap"/>Key Broker Nodes</div>
              {graph.keyNodes.slice(0,6).map((n,i) => (
                <div key={i} style={{ padding: '8px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: 12 }}>
                  <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{n.label}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 11, marginTop: 2 }}>{n.reason}</div>
                </div>
              ))}
            </div>
          )}

          {graph?.communities?.length > 0 && (
            <div className="card">
              <div className="card-title"><Icon name="Network"/>Criminal Communities</div>
              {graph.communities.slice(0,5).map((c,i) => (
                <div key={i} style={{ marginBottom: 10, fontSize: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                    <span style={{ fontWeight: 500 }}>Group {i+1}</span>
                    <span className="badge badge-blue">{c.size} members</span>
                  </div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>{c.members.join(', ')}{c.size > c.members.length ? '…' : ''}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
