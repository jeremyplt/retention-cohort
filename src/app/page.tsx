'use client';

import { useState, useMemo } from 'react';

interface CohortData {
  week: string;
  users: number;
  retention: number[]; // percentage retained at week 1, 2, 3, etc.
}

const SAMPLE_DATA: CohortData[] = [
  { week: 'Jan W1', users: 2500, retention: [100, 45, 30, 22, 18, 15, 13, 12] },
  { week: 'Jan W2', users: 2800, retention: [100, 48, 32, 25, 20, 17, 14] },
  { week: 'Jan W3', users: 3100, retention: [100, 50, 35, 28, 22, 18] },
  { week: 'Jan W4', users: 2600, retention: [100, 42, 28, 20, 16] },
  { week: 'Feb W1', users: 3200, retention: [100, 52, 38, 30] },
  { week: 'Feb W2', users: 2900, retention: [100, 46, 33] },
  { week: 'Feb W3', users: 3400, retention: [100, 55] },
  { week: 'Feb W4', users: 3000, retention: [100] },
];

function getColor(pct: number): string {
  if (pct >= 50) return '#22c55e';
  if (pct >= 30) return '#84cc16';
  if (pct >= 20) return '#eab308';
  if (pct >= 10) return '#f97316';
  if (pct >= 5) return '#ef4444';
  return '#991b1b';
}

function getBgColor(pct: number): string {
  if (pct >= 50) return '#22c55e20';
  if (pct >= 30) return '#84cc1620';
  if (pct >= 20) return '#eab30820';
  if (pct >= 10) return '#f9731620';
  if (pct >= 5) return '#ef444420';
  return '#991b1b20';
}

export default function Home() {
  const [data, setData] = useState<CohortData[]>(SAMPLE_DATA);
  const [editing, setEditing] = useState(false);

  const maxWeeks = useMemo(() => Math.max(...data.map(d => d.retention.length)), [data]);

  const avgRetention = useMemo(() => {
    const avg: number[] = [];
    for (let w = 0; w < maxWeeks; w++) {
      const values = data.filter(d => d.retention[w] !== undefined).map(d => d.retention[w]);
      avg.push(values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0);
    }
    return avg;
  }, [data, maxWeeks]);

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 20px' }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>📈 Retention Cohort Analysis</h1>
      <p style={{ color: '#888', marginBottom: 24 }}>Track how well you retain users over time</p>

      <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
        <button
          onClick={() => setEditing(!editing)}
          style={{ padding: '8px 16px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, background: editing ? '#3b82f6' : '#1a1a2e', color: '#fff' }}
        >
          {editing ? '✓ Done Editing' : '✏️ Edit Data'}
        </button>
      </div>

      {/* Cohort Table */}
      <div style={{ overflowX: 'auto', marginBottom: 32 }}>
        <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: 13 }}>
          <thead>
            <tr>
              <th style={{ padding: 8, textAlign: 'left', color: '#888', borderBottom: '1px solid #222' }}>Cohort</th>
              <th style={{ padding: 8, textAlign: 'right', color: '#888', borderBottom: '1px solid #222' }}>Users</th>
              {Array.from({ length: maxWeeks }, (_, i) => (
                <th key={i} style={{ padding: 8, textAlign: 'center', color: '#888', borderBottom: '1px solid #222', minWidth: 60 }}>
                  {i === 0 ? 'W0' : `W${i}`}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((cohort, ci) => (
              <tr key={ci}>
                <td style={{ padding: 8, fontWeight: 500, borderBottom: '1px solid #111' }}>
                  {editing ? (
                    <input value={cohort.week} onChange={e => { const d = [...data]; d[ci] = { ...d[ci], week: e.target.value }; setData(d); }}
                      style={{ width: 80, padding: 4, background: '#111', border: '1px solid #333', borderRadius: 4, color: '#f1f1f1', fontSize: 12 }} />
                  ) : cohort.week}
                </td>
                <td style={{ padding: 8, textAlign: 'right', color: '#aaa', borderBottom: '1px solid #111' }}>
                  {editing ? (
                    <input type="number" value={cohort.users} onChange={e => { const d = [...data]; d[ci] = { ...d[ci], users: parseInt(e.target.value) || 0 }; setData(d); }}
                      style={{ width: 60, padding: 4, background: '#111', border: '1px solid #333', borderRadius: 4, color: '#f1f1f1', fontSize: 12 }} />
                  ) : cohort.users.toLocaleString()}
                </td>
                {Array.from({ length: maxWeeks }, (_, wi) => {
                  const pct = cohort.retention[wi];
                  return (
                    <td key={wi} style={{
                      padding: 8, textAlign: 'center', borderBottom: '1px solid #111',
                      background: pct !== undefined ? getBgColor(pct) : 'transparent',
                      color: pct !== undefined ? getColor(pct) : '#333',
                      fontWeight: 600,
                    }}>
                      {editing && pct !== undefined ? (
                        <input type="number" value={pct} onChange={e => {
                          const d = [...data]; const r = [...d[ci].retention]; r[wi] = parseInt(e.target.value) || 0; d[ci] = { ...d[ci], retention: r }; setData(d);
                        }} style={{ width: 40, padding: 2, background: 'transparent', border: '1px solid #333', borderRadius: 4, color: 'inherit', fontSize: 12, textAlign: 'center' }} />
                      ) : pct !== undefined ? `${pct}%` : '-'}
                    </td>
                  );
                })}
              </tr>
            ))}
            {/* Average row */}
            <tr style={{ borderTop: '2px solid #333' }}>
              <td style={{ padding: 8, fontWeight: 700, color: '#3b82f6' }}>Average</td>
              <td style={{ padding: 8, textAlign: 'right', color: '#aaa' }}>
                {Math.round(data.reduce((s, d) => s + d.users, 0) / data.length).toLocaleString()}
              </td>
              {avgRetention.map((pct, i) => (
                <td key={i} style={{ padding: 8, textAlign: 'center', fontWeight: 700, color: getColor(pct), background: getBgColor(pct) }}>
                  {pct.toFixed(1)}%
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Insights */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
        <div style={{ background: '#111', borderRadius: 12, padding: 20, border: '1px solid #222' }}>
          <div style={{ fontSize: 12, color: '#888', marginBottom: 8 }}>Day 7 Retention</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: avgRetention[1] > 40 ? '#22c55e' : '#f59e0b' }}>
            {avgRetention[1]?.toFixed(1) || 0}%
          </div>
          <div style={{ fontSize: 11, color: '#666', marginTop: 4 }}>Benchmark: 25-40%</div>
        </div>
        <div style={{ background: '#111', borderRadius: 12, padding: 20, border: '1px solid #222' }}>
          <div style={{ fontSize: 12, color: '#888', marginBottom: 8 }}>Day 30 Retention</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: (avgRetention[4] || 0) > 15 ? '#22c55e' : '#f59e0b' }}>
            {avgRetention[4]?.toFixed(1) || '-'}%
          </div>
          <div style={{ fontSize: 11, color: '#666', marginTop: 4 }}>Benchmark: 10-20%</div>
        </div>
        <div style={{ background: '#111', borderRadius: 12, padding: 20, border: '1px solid #222' }}>
          <div style={{ fontSize: 12, color: '#888', marginBottom: 8 }}>Biggest Drop</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: '#ef4444' }}>
            W0→W1
          </div>
          <div style={{ fontSize: 11, color: '#666', marginTop: 4 }}>
            {avgRetention[0] && avgRetention[1] ? `${(avgRetention[0] - avgRetention[1]).toFixed(0)}% lost` : '-'}
          </div>
        </div>
      </div>
    </div>
  );
}
