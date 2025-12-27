import React from 'react';

const CircularProgress = ({ value = 0, size = 120, strokeWidth = 10, label = 'Total', color = '#10B981' }) => {
  const percentage = Math.min(Math.max(value, 0), 100); // Clamp between 0-100
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E5E7EB"
          strokeWidth={strokeWidth}
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{
            transition: 'stroke-dashoffset 1s ease-in-out'
          }}
        />
      </svg>
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center'
        }}
      >
        <div style={{ fontSize: size * 0.25, fontWeight: 'bold', color: '#111827' }}>
          {percentage}%
        </div>
        {label && (
          <div style={{ fontSize: size * 0.12, color: '#6B7280', marginTop: '2px' }}>
            {label}
          </div>
        )}
      </div>
    </div>
  );
};

export default CircularProgress;
