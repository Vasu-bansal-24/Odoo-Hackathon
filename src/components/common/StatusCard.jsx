import React from 'react';
import './StatusCard.css';

const StatusCard = ({
    title,
    value,
    subtitle,
    type = 'default', // 'critical', 'warning', 'success', 'default'
    icon
}) => {
    return (
        <div className={`status-card status-card-${type}`}>
            <div className="status-card-content">
                <h3 className="status-card-title">{title}</h3>
                <div className="status-card-value">{value}</div>
                {subtitle && <p className="status-card-subtitle">{subtitle}</p>}
            </div>
            {icon && <div className="status-card-icon">{icon}</div>}
        </div>
    );
};

export default StatusCard;
