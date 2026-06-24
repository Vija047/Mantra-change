import React from 'react';
import { User } from 'lucide-react';

export default function ActionsTab({ actionsList, toggleAction }) {
  return (
    <div className="glass-panel table-panel">
      <div className="table-header-controls">
        <div>
          <h2>Program Gaps & Recommended Actions</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Actions auto-generated based on current district performance thresholds</p>
        </div>
      </div>

      <div className="table-wrapper">
        <table className="custom-table">
          <thead>
            <tr>
              <th style={{ width: '40px' }}>Mark</th>
              <th>Action Item</th>
              <th>Owner</th>
              <th>Priority</th>
              <th>Due Date</th>
              <th>Linked Metric</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {actionsList.map((action, idx) => {
              const prioClass = action.priority === 'High' ? 'bg-red-light text-red'
                              : action.priority === 'Medium' ? 'bg-orange-light text-orange'
                              : 'bg-amber-light text-amber';
              
              const isCompleted = action.status === 'Completed';

              return (
                <tr key={idx} style={{ opacity: isCompleted ? 0.6 : 1 }}>
                  <td>
                    <input 
                      type="checkbox" 
                      className="action-check"
                      checked={isCompleted}
                      onChange={() => toggleAction(action.actionId)}
                    />
                  </td>
                  <td style={{ fontWeight: '500', textDecoration: isCompleted ? 'line-through' : 'none' }}>
                    {action.description}
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <User size={14} className="text-muted" />
                      <span>{action.owner}</span>
                    </div>
                  </td>
                  <td>
                    <span className={`risk-badge ${prioClass}`}>{action.priority}</span>
                  </td>
                  <td>{action.dueDate}</td>
                  <td>
                    <span style={{ fontSize: '12px', padding: '2px 6px', borderRadius: '4px', backgroundColor: 'rgba(30, 41, 59, 0.5)' }}>
                      {action.linkedMetric}
                    </span>
                  </td>
                  <td>
                    <span className={`risk-badge ${isCompleted ? 'bg-emerald-light text-emerald' : 'bg-red-light text-red'}`}>
                      {action.status}
                    </span>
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
