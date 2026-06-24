import React from 'react';
import { Check, Copy } from 'lucide-react';
import { fmtPct, fmtNum } from '../utils/formatters';
import { BACKEND_URL } from '../constants';

export default function GrantsTab({
  grantsList,
  selectedGrant,
  setSelectedGrant,
  grantDetails,
  month,
  isAiEnabled,
  setIsAiEnabled,
  reportText,
  setReportText,
  isEditingReport,
  setIsEditingReport,
  copied,
  highlightedMediaId,
  triggerKpiHighlight,
  triggerMediaHighlight,
  handleCopyReport,
  handleExportReport
}) {
  const renderFormattedNarrative = (text) => {
    if (!text) return null;
    
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={idx} style={{ height: '12px' }} />;

      if (trimmed.startsWith('###')) {
        return <h3 key={idx} style={{ marginTop: '16px', marginBottom: '8px', color: 'var(--text-primary)' }}>{trimmed.replace('###', '').trim()}</h3>;
      }
      if (trimmed.startsWith('####')) {
        return <h4 key={idx} style={{ marginTop: '14px', marginBottom: '6px', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '4px' }}>{trimmed.replace('####', '').trim()}</h4>;
      }
      if (trimmed.startsWith('##')) {
        return <h2 key={idx} style={{ marginTop: '18px', marginBottom: '10px', color: 'var(--text-primary)' }}>{trimmed.replace('##', '').trim()}</h2>;
      }

      const isListItem = trimmed.startsWith('- ') || trimmed.startsWith('* ');
      const content = isListItem ? trimmed.substring(2) : trimmed;

      const parts = [];
      let currentText = content;
      
      const regex = /(\*\*.*?\*\*|\[Ref:\s*[^\]]+\])/g;
      let match;
      let lastIndex = 0;
      
      while ((match = regex.exec(currentText)) !== null) {
        const matchText = match[0];
        const matchIndex = match.index;
        
        if (matchIndex > lastIndex) {
          parts.push(currentText.substring(lastIndex, matchIndex));
        }
        
        if (matchText.startsWith('**') && matchText.endsWith('**')) {
          const boldInner = matchText.slice(2, -2);
          const isStat = boldInner.includes('%') || !isNaN(parseInt(boldInner.replace(/,/g, '')));
          
          if (isStat) {
            let kpiType = 'attendance';
            if (trimmed.toLowerCase().includes('completion') || trimmed.toLowerCase().includes('completed') || trimmed.toLowerCase().includes('conducted')) {
              kpiType = 'participation';
            } else if (trimmed.toLowerCase().includes('evidence') || trimmed.toLowerCase().includes('submission') || trimmed.toLowerCase().includes('submitted')) {
              kpiType = 'evidence';
            }
            
            parts.push(
              <strong 
                key={matchIndex} 
                className="fact-ref" 
                onClick={() => triggerKpiHighlight(kpiType)}
                title={`Click to highlight ${kpiType} card`}
              >
                {boldInner}
              </strong>
            );
          } else {
            parts.push(<strong key={matchIndex}>{boldInner}</strong>);
          }
        } else if (matchText.startsWith('[Ref:')) {
          const refId = matchText.replace('[Ref:', '').replace(']', '').trim();
          parts.push(
            <span 
              key={matchIndex} 
              className={`fact-ref ${highlightedMediaId === refId ? 'fact-active-highlight' : ''}`}
              onClick={() => triggerMediaHighlight(refId)}
              style={{ 
                fontWeight: '600', 
                cursor: 'pointer', 
                borderBottom: '1px dashed var(--primary)', 
                padding: '0 2px',
                borderRadius: '2px',
                backgroundColor: highlightedMediaId === refId ? 'rgba(99, 102, 241, 0.25)' : 'rgba(255,255,255,0.05)'
              }}
              title={`Click to highlight media card ${refId}`}
            >
              {matchText}
            </span>
          );
        }
        
        lastIndex = regex.lastIndex;
      }
      
      if (lastIndex < currentText.length) {
        parts.push(currentText.substring(lastIndex));
      }

      if (isListItem) {
        return (
          <li key={idx} style={{ marginLeft: '20px', marginBottom: '6px', listStyleType: 'disc', color: 'var(--text-secondary)' }}>
            <span style={{ color: 'var(--text-primary)' }}>{parts}</span>
          </li>
        );
      }

      return <p key={idx} style={{ marginBottom: '12px', lineHeight: '1.6', color: 'var(--text-secondary)' }}>{parts}</p>;
    });
  };

  if (!grantDetails) return null;

  return (
    <div className="grant-layout">
      {/* Left Column: Stats & Financial Breakdown */}
      <div className="details-panel">
        {/* Selection Dropdown Card */}
        <div className="glass-panel grant-card-info">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2>Grant Selection</h2>
            <select 
              className="filter-select" 
              value={selectedGrant}
              onChange={(e) => setSelectedGrant(e.target.value)}
            >
              {grantsList.map(g => (
                <option key={g.grantId} value={g.grantId}>{g.grantName}</option>
              ))}
            </select>
          </div>

          <div className="grant-meta-grid">
            <div>
              <div className="meta-label">Donor</div>
              <div className="meta-value">{grantDetails.donor}</div>
            </div>
            <div>
              <div className="meta-label">Grant ID</div>
              <div className="meta-value">{grantDetails.grantId}</div>
            </div>
            <div>
              <div className="meta-label">Covered Districts</div>
              <div className="meta-value" style={{ fontSize: '13px' }}>
                {grantDetails.coveredDistricts.join(', ')}
              </div>
            </div>
            <div>
              <div className="meta-label">Period Status</div>
              <div className="meta-value text-emerald">Active</div>
            </div>
          </div>
        </div>

        {/* Finance Allocation Table */}
        <div className="glass-panel grant-card-info">
          <h2>Budget Incurred Details ({month})</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            Total utilized: {grantDetails.financeSummary.totalMonthlyUtilized.toLocaleString()} units out of approved {grantDetails.financeSummary.totalApprovedBudget.toLocaleString()} ({fmtPct(grantDetails.financeSummary.cumulativeUtilizationRate)} cumulative)
          </p>
          
          <div className="finance-table-wrapper">
            <table className="custom-table" style={{ fontSize: '13px' }}>
              <thead>
                <tr>
                  <th>Budget Line</th>
                  <th>Approved</th>
                  <th>Monthly Utilized</th>
                  <th>Cumulative</th>
                  <th>Note</th>
                </tr>
              </thead>
              <tbody>
                {grantDetails.financeSummary.lines.map((line, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: '600' }}>{line.budgetLine}</td>
                    <td>{line.approvedBudgetUnits.toLocaleString()}</td>
                    <td>{line.monthlyUtilizedUnits.toLocaleString()}</td>
                    <td>{fmtPct(line.cumulativeUtilizationRate)}</td>
                    <td>
                      <span style={{ fontSize: '11px', padding: '2px 6px', borderRadius: '4px', backgroundColor: 'rgba(30, 41, 59, 0.6)' }}>
                        {line.financeNote}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Milestones Status */}
        <div className="glass-panel grant-card-info">
          <h2>M&E Report Milestones</h2>
          <div className="timeline-wrapper">
            {grantDetails.milestones.map((m, idx) => {
              const color = m.status === 'Completed' ? 'var(--color-on-track)' : 'var(--color-at-risk)';
              return (
                <div key={idx} className="timeline-step">
                  <div className="step-indicator" style={{ backgroundColor: color, color: 'white' }}>
                    {idx + 1}
                  </div>
                  <div className="step-details">
                    <div>
                      <div className="step-title">{m.title}</div>
                      <div className="step-owner">Owner: {m.owner}</div>
                    </div>
                    <span className="risk-badge" style={{ backgroundColor: color + '22', color: color }}>
                      {m.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Linked Evidence Index */}
        <div className="glass-panel grant-card-info">
          <h2>Linked Field Evidence ({month})</h2>
          <div className="media-container">
            {grantDetails.media.map((item, idx) => {
              const labelBg = item.recordType === 'image' ? 'var(--primary)' : 'var(--color-behind)';
              const imageSrc = `${BACKEND_URL}/${item.relativePath}`;
              const isHighlighted = highlightedMediaId === item.recordId;
              
              return (
                <div 
                  key={idx} 
                  className={`media-card ${isHighlighted ? 'fact-active-highlight' : ''}`}
                  onClick={() => triggerMediaHighlight(item.recordId)}
                >
                  <div className="media-thumbnail-container">
                    <img src={imageSrc} className="media-img" alt={item.title} />
                    <div className="media-label-overlay" style={{ backgroundColor: labelBg }}>
                      {item.recordType}
                    </div>
                  </div>
                  <div className="media-body">
                    <div className="media-title" title={item.title}>{item.title}</div>
                    <div className="media-desc">{item.summaryOrCaption}</div>
                  </div>
                </div>
              );
            })}
            {grantDetails.media.length === 0 && (
              <p style={{ gridColumn: 'span 2', textAlign: 'center', color: 'var(--text-muted)', padding: '20px' }}>
                No media index files linked for this period.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Right Column: AI / Narrative Report Preview */}
      <div className="details-panel">
        <div className="glass-panel grant-card-info report-panel">
          <div className="report-header-row">
            <div>
              <h2>Traceable Narrative Report</h2>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Interactive citations link text to data source</p>
            </div>

            <div className="report-actions" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div 
                className="ai-toggle-pill" 
                onClick={() => setIsAiEnabled(!isAiEnabled)} 
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: isAiEnabled ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255, 255, 255, 0.04)',
                  border: `1px solid ${isAiEnabled ? 'rgba(16, 185, 129, 0.4)' : 'rgba(255, 255, 255, 0.08)'}`,
                  borderRadius: '16px',
                  padding: '4px 10px',
                  marginRight: '4px',
                  cursor: 'pointer',
                  userSelect: 'none',
                  transition: 'all 0.2s ease',
                  fontSize: '11px'
                }}
              >
                <div style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: isAiEnabled ? '#10b981' : '#94a3b8',
                  boxShadow: isAiEnabled ? '0 0 6px #10b981' : 'none'
                }}></div>
                <span style={{ color: isAiEnabled ? '#34d399' : 'var(--text-secondary)', fontWeight: '600' }}>
                  Gemini AI: {isAiEnabled ? 'ON' : 'OFF'}
                </span>
              </div>

              <button 
                className="report-btn" 
                onClick={() => setIsEditingReport(!isEditingReport)}
              >
                {isEditingReport ? 'Preview Doc' : 'Edit Report'}
              </button>
              <button className="report-btn" onClick={handleCopyReport}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>Copy</span>
              </button>
              <button className="report-btn" onClick={handleExportReport}>
                <span>Export</span>
              </button>
            </div>
          </div>

          {isEditingReport ? (
            <textarea 
              className="editor-textarea"
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
            />
          ) : (
            <div className="preview-document">
              {renderFormattedNarrative(reportText || "Generating report narrative...")}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
