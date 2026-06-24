import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

export const fmtPct = (val) => {
  if (val === undefined || val === null) return '0.0%';
  return (val * 100).toFixed(1) + '%';
};

export const fmtNum = (val) => {
  if (val === undefined || val === null) return '0';
  return val.toLocaleString();
};

export const getTrendIcon = (val) => {
  if (val > 0) return <TrendingUp className="trend-icon" size={16} />;
  if (val < 0) return <TrendingDown className="trend-icon" size={16} />;
  return null;
};

export const getTrendClass = (val) => {
  if (val > 0) return 'trend-up';
  if (val < 0) return 'trend-down';
  return 'trend-neutral';
};

export const getTrendText = (val) => {
  if (val === 0 || val === undefined || val === null) return 'No change';
  const sign = val > 0 ? '+' : '';
  return `${sign}${(val * 100).toFixed(1)}% MoM`;
};
