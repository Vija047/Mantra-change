import { useState, useEffect, useMemo } from 'react';
import { API_BASE } from '../constants';

export function useAppData() {
  // Navigation
  const [activeTab, setActiveTab] = useState('dashboard');

  // Filter state
  const [month, setMonth] = useState('2025-09');
  const [district, setDistrict] = useState('');
  const [block, setBlock] = useState('');
  const [grade, setGrade] = useState('All');
  const [subject, setSubject] = useState('All');

  // Master lists
  const [districtsList, setDistrictsList] = useState([]);
  const [blocksMap, setBlocksMap] = useState({});
  const [grantsList, setGrantsList] = useState([]);

  // Data states
  const [kpiData, setKpiData] = useState(null);
  const [geographyData, setGeographyData] = useState([]);
  const [actionsList, setActionsList] = useState([]);
  const [loading, setLoading] = useState(false);

  // Grant Assistant state
  const [selectedGrant, setSelectedGrant] = useState('');
  const [grantDetails, setGrantDetails] = useState(null);
  const [isAiEnabled, setIsAiEnabled] = useState(true);
  const [reportText, setReportText] = useState('');
  const [isEditingReport, setIsEditingReport] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Interactive highlighting states
  const [highlightedKpi, setHighlightedKpi] = useState(null);
  const [highlightedMediaId, setHighlightedMediaId] = useState(null);

  // Table sort and search state
  const [sortField, setSortField] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [geoSearch, setGeoSearch] = useState('');

  // Load master data on mount
  useEffect(() => {
    fetch(`${API_BASE}/districts`)
      .then(res => res.json())
      .then(json => {
        if (json.success) setDistrictsList(json.data);
      })
      .catch(err => console.error("Error fetching districts:", err));

    fetch(`${API_BASE}/blocks`)
      .then(res => res.json())
      .then(json => {
        if (json.success) setBlocksMap(json.data);
      })
      .catch(err => console.error("Error fetching blocks:", err));

    fetch(`${API_BASE}/grants`)
      .then(res => res.json())
      .then(json => {
        if (json.success) {
          setGrantsList(json.data);
          if (json.data.length > 0) {
            setSelectedGrant(json.data[0].grantId);
          }
        }
      })
      .catch(err => console.error("Error fetching grants:", err));
  }, []);

  // Fetch metrics, geographies, and actions when filters change
  useEffect(() => {
    setLoading(true);
    const query = new URLSearchParams({
      month,
      district,
      block,
      grade,
      subject
    }).toString();

    // 1. Fetch KPIs
    fetch(`${API_BASE}/metrics?${query}`)
      .then(res => res.json())
      .then(json => {
        if (json.success) setKpiData(json.data);
      })
      .catch(err => console.error("Error fetching metrics:", err));

    // 2. Fetch Geographies
    fetch(`${API_BASE}/geographies?${query}`)
      .then(res => res.json())
      .then(json => {
        if (json.success) setGeographyData(json.data);
      })
      .catch(err => console.error("Error fetching geographies:", err));

    // 3. Fetch actions
    fetch(`${API_BASE}/actions?${query}`)
      .then(res => res.json())
      .then(json => {
        if (json.success) {
          setActionsList(json.data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching actions:", err);
        setLoading(false);
      });
  }, [month, district, block, grade, subject]);

  // Fetch Grant details when grant ID, month, or AI setting changes
  useEffect(() => {
    if (!selectedGrant || !month) return;

    fetch(`${API_BASE}/grants/details?grantId=${selectedGrant}&month=${month}&useAi=${isAiEnabled}`)
      .then(res => res.json())
      .then(json => {
        if (json.success) {
          setGrantDetails(json.data);
          setReportText(json.data.narrativeText);
        }
      })
      .catch(err => console.error("Error fetching grant details:", err));
  }, [selectedGrant, month, isAiEnabled]);

  // Reset all filters
  const resetFilters = () => {
    setMonth('2025-09');
    setDistrict('');
    setBlock('');
    setGrade('All');
    setSubject('All');
    showToast("Filters reset to default");
  };

  // Toggle action status
  const toggleAction = (actionId) => {
    setActionsList(prev => prev.map(a => {
      if (a.actionId === actionId) {
        const nextStatus = a.status === 'Completed' ? 'Pending' : 'Completed';
        showToast(`Action marked as ${nextStatus.toLowerCase()}`);
        return { ...a, status: nextStatus };
      }
      return a;
    }));
  };

  // Trigger temporary KPI highlight
  const triggerKpiHighlight = (kpiKey) => {
    setHighlightedKpi(kpiKey);
    setTimeout(() => setHighlightedKpi(null), 3000);
  };

  // Trigger temporary Media Highlight
  const triggerMediaHighlight = (mediaId) => {
    setHighlightedMediaId(mediaId);
    setTimeout(() => setHighlightedMediaId(null), 3000);
  };

  // Show status notification toast
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  // Copy narrative to clipboard
  const handleCopyReport = () => {
    navigator.clipboard.writeText(reportText);
    setCopied(true);
    showToast("Narrative report copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  // Export narrative as static file download
  const handleExportReport = () => {
    const element = document.createElement("a");
    const file = new Blob([reportText], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${selectedGrant}_Report_${month}.txt`;
    document.body.appendChild(element);
    element.click();
    showToast("Report exported successfully!");
  };

  // Handles block list filtering based on district
  const availableBlocks = district ? (blocksMap[district] || []) : [];

  // Sorting logic for table
  const requestSort = (field) => {
    let order = 'asc';
    if (sortField === field && sortOrder === 'asc') {
      order = 'desc';
    }
    setSortField(field);
    setSortOrder(order);
  };

  const sortedGeographies = useMemo(() => {
    let items = [...geographyData];
    if (geoSearch) {
      items = items.filter(item => item.name.toLowerCase().includes(geoSearch.toLowerCase()));
    }
    items.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (typeof aVal === 'string') {
        return sortOrder === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      } else {
        return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
      }
    });
    return items;
  }, [geographyData, sortField, sortOrder, geoSearch]);

  return {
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
    blocksMap,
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
    showToast,
    handleCopyReport,
    handleExportReport,
    availableBlocks,
    requestSort,
    sortedGeographies
  };
}
