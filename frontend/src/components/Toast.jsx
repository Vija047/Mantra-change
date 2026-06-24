import React from 'react';

export default function Toast({ toastMessage }) {
  if (!toastMessage) return null;
  
  return (
    <div className="toast-msg">
      <div className="status-dot"></div>
      <span>{toastMessage}</span>
    </div>
  );
}
