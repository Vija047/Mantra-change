import React from 'react';
import { 
  Award, 
  LayoutDashboard, 
  Map, 
  FileText, 
  CheckSquare,
  X
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, isSidebarOpen, setIsSidebarOpen }) {
  const handleNavClick = (tab) => {
    setActiveTab(tab);
    if (setIsSidebarOpen) {
      setIsSidebarOpen(false); // Close sidebar drawer on mobile
    }
  };

  return (
    <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
      <div className="logo-container">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Award size={28} className="text-emerald" />
          <span className="logo-text">Mantra4Change</span>
        </div>
        <button className="sidebar-close" onClick={() => setIsSidebarOpen(false)}>
          <X size={20} />
        </button>
      </div>

      <nav className="nav-links">
        <button 
          className={`nav-button ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => handleNavClick('dashboard')}
        >
          <LayoutDashboard size={20} />
          <span>Program Dashboard</span>
        </button>
        
        <button 
          className={`nav-button ${activeTab === 'geographies' ? 'active' : ''}`}
          onClick={() => handleNavClick('geographies')}
        >
          <Map size={20} />
          <span>Geographies</span>
        </button>

        <button 
          className={`nav-button ${activeTab === 'grants' ? 'active' : ''}`}
          onClick={() => handleNavClick('grants')}
        >
          <FileText size={20} />
          <span>Grant Assistant</span>
        </button>

        <button 
          className={`nav-button ${activeTab === 'actions' ? 'active' : ''}`}
          onClick={() => handleNavClick('actions')}
        >
          <CheckSquare size={20} />
          <span>Actions Tracker</span>
        </button>
      </nav>

      <div className="sidebar-footer">
        <div className="ai-status-badge">
          <div className="status-dot"></div>
          <span>Status: Connected</span>
        </div>
        <p style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center' }}>
          Synthetic Prework Environment v1.0
        </p>
      </div>
    </aside>
  );
}
