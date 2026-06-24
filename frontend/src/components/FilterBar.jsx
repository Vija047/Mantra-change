import React from 'react';
import { RefreshCw } from 'lucide-react';

export default function FilterBar({
  month,
  setMonth,
  district,
  setDistrict,
  block,
  setBlock,
  grade,
  setGrade,
  subject,
  setSubject,
  districtsList,
  availableBlocks,
  resetFilters
}) {
  return (
    <header className="header">
      <div className="header-top">
        <div className="header-title">
          <h1>PBL Program Intelligence</h1>
          <p>Deterministic program performance indicators and grant summaries</p>
        </div>
      </div>

      <div className="filter-bar">
        <div className="filter-group">
          <label>Reporting Month</label>
          <select 
            className="filter-select" 
            value={month} 
            onChange={(e) => setMonth(e.target.value)}
          >
            <option value="2025-07">July 2025</option>
            <option value="2025-08">August 2025</option>
            <option value="2025-09">September 2025</option>
          </select>
        </div>

        <div className="filter-group">
          <label>District</label>
          <select 
            className="filter-select" 
            value={district} 
            onChange={(e) => {
              setDistrict(e.target.value);
              setBlock('');
            }}
          >
            <option value="">All Districts</option>
            {districtsList.map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Block Details</label>
          <select 
            className="filter-select" 
            value={block} 
            onChange={(e) => setBlock(e.target.value)}
            disabled={!district}
          >
            <option value="">All Blocks</option>
            {availableBlocks.map(b => (
              <option key={b} value={b}>{b.replace(`${district} - `, '')}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Grade Focus</label>
          <select 
            className="filter-select" 
            value={grade} 
            onChange={(e) => setGrade(e.target.value)}
          >
            <option value="All">All Grades (6-8)</option>
            <option value="6">Class 6</option>
            <option value="7">Class 7</option>
            <option value="8">Class 8</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Subject</label>
          <select 
            className="filter-select" 
            value={subject} 
            onChange={(e) => setSubject(e.target.value)}
          >
            <option value="All">All Subjects</option>
            <option value="Science">Science</option>
            <option value="Math">Math</option>
          </select>
        </div>

        <button className="reset-button" onClick={resetFilters}>
          <RefreshCw size={14} />
          <span>Reset</span>
        </button>
      </div>
    </header>
  );
}
