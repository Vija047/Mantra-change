import React, { useState } from 'react';
import { Menu } from 'lucide-react';
import './App.css';

import Sidebar from './components/Sidebar.jsx';
import FilterBar from './components/FilterBar.jsx';
import Toast from './components/Toast.jsx';

import DashboardTab from './components/DashboardTab.jsx';
import GeographiesTab from './components/GeographiesTab.jsx';
import GrantsTab from './components/GrantsTab.jsx';
import ActionsTab from './components/ActionsTab.jsx';

import { useAppData } from './hooks/useAppData.js';

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const {
    activeTab,
    setActiveTab,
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
    grantsList,
    kpiData,
    geographyData,
    actionsList,
    loading,
    selectedGrant,
    setSelectedGrant,
    grantDetails,
    isAiEnabled,
    setIsAiEnabled,
    reportText,
    setReportText,
    isEditingReport,
    setIsEditingReport,
    copied,
    toastMessage,
    highlightedKpi,
    highlightedMediaId,
    sortField,
    sortOrder,
    geoSearch,
    setGeoSearch,
    resetFilters,
    toggleAction,
    triggerKpiHighlight,
    triggerMediaHighlight,
    handleCopyReport,
    handleExportReport,
    availableBlocks,
    requestSort,
    sortedGeographies
  } = useAppData();

  return (
    <div className="app-container">
      {/* Toast Notification */}
      <Toast toastMessage={toastMessage} />

      {/* Backdrop overlay for mobile sidebar drawer */}
      {isSidebarOpen && (
        <div className="sidebar-backdrop" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
      />

      {/* Main Workspace */}
      <main className="main-content">
        {/* Mobile Top Bar Header */}
        <div className="mobile-header">
          <button className="menu-toggle" onClick={() => setIsSidebarOpen(true)}>
            <Menu size={24} />
          </button>
          <span className="mobile-logo-text">Mantra4Change</span>
        </div>

        {/* Header and Filter Controls */}
        <FilterBar
          month={month}
          setMonth={setMonth}
          district={district}
          setDistrict={setDistrict}
          block={block}
          setBlock={setBlock}
          grade={grade}
          setGrade={setGrade}
          subject={subject}
          setSubject={setSubject}
          districtsList={districtsList}
          availableBlocks={availableBlocks}
          resetFilters={resetFilters}
        />

        {/* Tab-driven page content */}
        <div className="page-container">
          {loading && (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
              Loading data...
            </div>
          )}

          {!loading && activeTab === 'dashboard' && kpiData && (
            <DashboardTab
              kpiData={kpiData}
              geographyData={geographyData}
              highlightedKpi={highlightedKpi}
            />
          )}

          {!loading && activeTab === 'geographies' && (
            <GeographiesTab
              sortedGeographies={sortedGeographies}
              geoSearch={geoSearch}
              setGeoSearch={setGeoSearch}
              requestSort={requestSort}
              sortField={sortField}
              sortOrder={sortOrder}
            />
          )}

          {!loading && activeTab === 'grants' && grantDetails && (
            <GrantsTab
              grantsList={grantsList}
              selectedGrant={selectedGrant}
              setSelectedGrant={setSelectedGrant}
              grantDetails={grantDetails}
              month={month}
              isAiEnabled={isAiEnabled}
              setIsAiEnabled={setIsAiEnabled}
              reportText={reportText}
              setReportText={setReportText}
              isEditingReport={isEditingReport}
              setIsEditingReport={setIsEditingReport}
              copied={copied}
              highlightedMediaId={highlightedMediaId}
              triggerKpiHighlight={triggerKpiHighlight}
              triggerMediaHighlight={triggerMediaHighlight}
              handleCopyReport={handleCopyReport}
              handleExportReport={handleExportReport}
            />
          )}

          {!loading && activeTab === 'actions' && (
            <ActionsTab
              actionsList={actionsList}
              toggleAction={toggleAction}
            />
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
