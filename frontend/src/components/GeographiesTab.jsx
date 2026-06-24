import React from 'react';
import { fmtPct } from '../utils/formatters';

export default function GeographiesTab({
  sortedGeographies,
  geoSearch,
  setGeoSearch,
  requestSort,
  sortField,
  sortOrder
}) {
  return (
    <div className="glass-panel table-panel">
      <div className="table-header-controls">
        <h2>Geographical Performance Comparison</h2>
        
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <input 
            type="text" 
            placeholder="Search district/block..." 
            className="search-input"
            value={geoSearch}
            onChange={(e) => setGeoSearch(e.target.value)}
          />
          <div style={{ fontSize: '13px', display: 'flex', alignItems: 'center', color: 'var(--text-secondary)' }}>
            Showing {sortedGeographies.length} entries
          </div>
        </div>
      </div>

      <div className="table-wrapper">
        <table className="custom-table">
          <thead>
            <tr>
              <th onClick={() => requestSort('name')}>Name {sortField === 'name' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}</th>
              <th onClick={() => requestSort('totalSchools')}>Total Schools {sortField === 'totalSchools' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}</th>
              <th onClick={() => requestSort('participationRate')}>Participation Rate {sortField === 'participationRate' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}</th>
              <th onClick={() => requestSort('evidenceSubmissionRate')}>Evidence Rate {sortField === 'evidenceSubmissionRate' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}</th>
              <th onClick={() => requestSort('attendanceRate')}>Attendance Rate {sortField === 'attendanceRate' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}</th>
              <th onClick={() => requestSort('riskStatus')}>Risk Status {sortField === 'riskStatus' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}</th>
            </tr>
          </thead>
          <tbody>
            {sortedGeographies.map((row, idx) => {
              const riskClass = row.riskColor === 'emerald' ? 'bg-emerald-light text-emerald'
                              : row.riskColor === 'amber' ? 'bg-amber-light text-amber'
                              : row.riskColor === 'orange' ? 'bg-orange-light text-orange'
                              : 'bg-red-light text-red';
              return (
                <tr key={idx}>
                  <td style={{ fontWeight: '600' }}>{row.name}</td>
                  <td>{row.totalSchools}</td>
                  <td>{fmtPct(row.participationRate)}</td>
                  <td>{fmtPct(row.evidenceSubmissionRate)}</td>
                  <td>{fmtPct(row.attendanceRate)}</td>
                  <td>
                    <span className={`risk-badge ${riskClass}`}>{row.riskStatus}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
