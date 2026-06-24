import React from 'react';
import { MapPin, TrendingUp, ImageIcon, Award } from 'lucide-react';
import { 
  fmtNum, 
  fmtPct, 
  getTrendIcon, 
  getTrendClass, 
  getTrendText 
} from '../utils/formatters';

export default function DashboardTab({ kpiData, geographyData, highlightedKpi }) {
  if (!kpiData) return null;

  return (
    <>
      {/* KPI Stat Cards Grid */}
      <div className="kpi-grid">
        {/* Stat 1: Total Schools */}
        <div className="glass-panel kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Total Schools</span>
            <MapPin size={18} className="text-muted" />
          </div>
          <div className="kpi-value">{fmtNum(kpiData.metrics.totalSchools)}</div>
          <div className="kpi-subtext">Schools in selected filters</div>
        </div>

        {/* Stat 2: Participation Rate */}
        <div className={`glass-panel kpi-card ${highlightedKpi === 'participation' ? 'fact-active-highlight' : ''}`}>
          <div className="kpi-header">
            <span className="kpi-title">PBL Participation</span>
            <TrendingUp size={18} className="text-muted" />
          </div>
          <div className="kpi-value">{fmtPct(kpiData.metrics.participationRate)}</div>
          <div className={`kpi-trend ${getTrendClass(kpiData.momTrend.participationRateDiff)}`}>
            {getTrendIcon(kpiData.momTrend.participationRateDiff)}
            <span>{getTrendText(kpiData.momTrend.participationRateDiff)}</span>
          </div>
          <div className="kpi-subtext">
            {fmtNum(kpiData.metrics.participatingSchools)} out of {fmtNum(kpiData.metrics.totalSchools)} schools
          </div>
        </div>

        {/* Stat 3: Evidence Submission Rate */}
        <div className={`glass-panel kpi-card ${highlightedKpi === 'evidence' ? 'fact-active-highlight' : ''}`}>
          <div className="kpi-header">
            <span className="kpi-title">Evidence Submissions</span>
            <ImageIcon size={18} className="text-muted" />
          </div>
          <div className="kpi-value">{fmtPct(kpiData.metrics.evidenceSubmissionRate)}</div>
          <div className={`kpi-trend ${getTrendClass(kpiData.momTrend.evidenceSubmissionRateDiff)}`}>
            {getTrendIcon(kpiData.momTrend.evidenceSubmissionRateDiff)}
            <span>{getTrendText(kpiData.momTrend.evidenceSubmissionRateDiff)}</span>
          </div>
          <div className="kpi-subtext">
            {fmtNum(kpiData.metrics.evidenceSubmittedSchools)} out of {fmtNum(kpiData.metrics.participatingSchools)} participating
          </div>
        </div>

        {/* Stat 4: Attendance Rate */}
        <div className={`glass-panel kpi-card ${highlightedKpi === 'attendance' ? 'fact-active-highlight' : ''}`}>
          <div className="kpi-header">
            <span className="kpi-title">PBL Attendance Rate</span>
            <Award size={18} className="text-muted" />
          </div>
          <div className="kpi-value">{fmtPct(kpiData.metrics.attendanceRate)}</div>
          <div className={`kpi-trend ${getTrendClass(kpiData.momTrend.attendanceRateDiff)}`}>
            {getTrendIcon(kpiData.momTrend.attendanceRateDiff)}
            <span>{getTrendText(kpiData.momTrend.attendanceRateDiff)}</span>
          </div>
          <div className="kpi-subtext">
            {fmtNum(kpiData.metrics.totalAttendance)} sessions / {fmtNum(kpiData.metrics.totalEnrollment)} enrolled (normalized)
          </div>
        </div>
      </div>

      {/* Charts & Focus Gaps */}
      <div className="dashboard-grid">
        {/* Custom SVG Line Chart */}
        <div className="glass-panel">
          <div className="panel-header">
            <h2>PBL Progress Trends</h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>July - Sept 2025</p>
          </div>
          
          <div className="chart-wrapper">
            <svg viewBox="0 0 500 200" width="100%" height="100%" style={{ maxHeight: '240px' }}>
              {/* Grid lines */}
              <line x1="50" y1="30" x2="450" y2="30" className="chart-grid" strokeDasharray="3,3" />
              <line x1="50" y1="70" x2="450" y2="70" className="chart-grid" strokeDasharray="3,3" />
              <line x1="50" y1="110" x2="450" y2="110" className="chart-grid" strokeDasharray="3,3" />
              <line x1="50" y1="150" x2="450" y2="150" className="chart-grid" strokeDasharray="3,3" />
              
              {/* Labels Y */}
              <text x="15" y="35" fill="var(--text-secondary)" fontSize="10" textAnchor="middle">100%</text>
              <text x="15" y="75" fill="var(--text-secondary)" fontSize="10" textAnchor="middle">75%</text>
              <text x="15" y="115" fill="var(--text-secondary)" fontSize="10" textAnchor="middle">50%</text>
              <text x="15" y="155" fill="var(--text-secondary)" fontSize="10" textAnchor="middle">25%</text>

              {/* X Labels */}
              <text x="90" y="180" fill="var(--text-primary)" fontSize="12" textAnchor="middle">July 2025</text>
              <text x="250" y="180" fill="var(--text-primary)" fontSize="12" textAnchor="middle">Aug 2025</text>
              <text x="410" y="180" fill="var(--text-primary)" fontSize="12" textAnchor="middle">Sept 2025</text>

              {/* Lines and Markers */}
              {/* 1. Attendance Rate (Violet Line) */}
              {(() => {
                const pts = kpiData.trendHistory.map((h, i) => {
                  const x = 90 + i * 160;
                  const y = 150 - (h.attendanceRate * 120);
                  return { x, y };
                });
                const pathD = `M ${pts[0].x} ${pts[0].y} L ${pts[1].x} ${pts[1].y} L ${pts[2].x} ${pts[2].y}`;
                
                return (
                  <>
                    <path d={pathD} className="chart-path" />
                    {pts.map((p, i) => (
                      <circle key={i} cx={p.x} cy={p.y} r="5" className="chart-marker" stroke="var(--primary)" />
                    ))}
                  </>
                );
              })()}

              {/* 2. Participation Rate (Green Line) */}
              {(() => {
                const pts = kpiData.trendHistory.map((h, i) => {
                  const x = 90 + i * 160;
                  const y = 150 - (h.participationRate * 120);
                  return { x, y };
                });
                const pathD = `M ${pts[0].x} ${pts[0].y} L ${pts[1].x} ${pts[1].y} L ${pts[2].x} ${pts[2].y}`;
                
                return (
                  <>
                    <path d={pathD} className="chart-path-sec" />
                    {pts.map((p, i) => (
                      <circle key={i} cx={p.x} cy={p.y} r="4" className="chart-marker" stroke="var(--color-on-track)" />
                    ))}
                  </>
                );
              })()}
            </svg>
          </div>
          
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', paddingBottom: '16px', fontSize: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '12px', height: '4px', backgroundColor: 'var(--color-on-track)', borderRadius: '2px' }}></div>
              <span>Participation Rate</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '12px', height: '4px', backgroundColor: 'var(--primary)', borderRadius: '2px' }}></div>
              <span>Attendance Rate</span>
            </div>
          </div>
        </div>

        {/* Focus Gaps Panel */}
        <div className="glass-panel gaps-panel">
          <h2>Priority Gaps</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Geographies needing immediate attention</p>
          
          <div className="gaps-list">
            {geographyData.filter(g => g.attendanceRate < 0.60).slice(0, 3).map((g, i) => {
              const level = g.attendanceRate < 0.35 ? 'Critical' : 'At Risk';
              const badgeClass = level === 'Critical' ? 'bg-red-light text-red' : 'bg-orange-light text-orange';
              return (
                <div key={i} className="gap-item">
                  <div className="gap-info">
                    <h4>{g.name}</h4>
                    <p>Attendance is {(g.attendanceRate * 100).toFixed(1)}%</p>
                  </div>
                  <span className={`gap-badge ${badgeClass}`}>{level}</span>
                </div>
              );
            })}
            {geographyData.filter(g => g.attendanceRate < 0.60).length === 0 && (
              <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px' }}>
                All geographies are above At-Risk levels!
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
