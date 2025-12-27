import React, { useState, useEffect } from 'react';
import { supabase } from '../../config/supabase';
import { getActivities } from '../../services/dataService';
import './ActivitiesTable.css';

const ActivitiesTable = ({ searchQuery, onActivityClick }) => {
    const [activities, setActivities] = useState([]);
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });

    const loadActivities = async () => {
        const data = await getActivities();
        if (data) setActivities(data);
    };

    useEffect(() => {
        loadActivities();

        // Subscribe to changes
        const subscription = supabase
            .channel('table-changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'maintenance_requests' }, (payload) => {
                console.log('Real-time update (Table):', payload);
                loadActivities();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(subscription);
        };
    }, []);

    // Filter based on search query
    const filteredActivities = activities.filter(activity =>
        Object.values(activity).some(val =>
            String(val).toLowerCase().includes((searchQuery || '').toLowerCase())
        )
    );

    const requestSort = (key) => {
        let direction = 'ascending';
        if (sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const sortedActivities = React.useMemo(() => {
        let sortableItems = [...filteredActivities];
        if (sortConfig.key !== null) {
            sortableItems.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) {
                    return sortConfig.direction === 'ascending' ? -1 : 1;
                }
                if (a[sortConfig.key] > b[sortConfig.key]) {
                    return sortConfig.direction === 'ascending' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableItems;
    }, [filteredActivities, sortConfig]);

    const getStageClass = (stage) => {
        switch (stage?.toLowerCase()) {
            case 'new request': return 'badge-new';
            case 'in progress': return 'badge-progress';
            case 'repaired':
            case 'completed': return 'badge-completed';
            case 'pending': return 'badge-pending';
            case 'scrap': return 'badge-scrap';
            default: return 'badge-default';
        }
    };

    return (
        <div className="table-container">
            <table className="activities-table">
                <thead>
                    <tr>
                        <th onClick={() => requestSort('subject')}>Subject</th>
                        <th onClick={() => requestSort('employee')}>Employee</th>
                        <th onClick={() => requestSort('technician')}>Technician</th>
                        <th onClick={() => requestSort('category')}>Category</th>
                        <th onClick={() => requestSort('stage')}>Stage</th>
                        <th onClick={() => requestSort('company')}>Company</th>
                    </tr>
                </thead>
                <tbody>
                    {sortedActivities.length > 0 ? (
                        sortedActivities.map((activity) => (
                            <tr
                                key={activity.id}
                                onClick={() => onActivityClick && onActivityClick(activity)}
                                style={{ cursor: 'pointer' }}
                                className="clickable-row"
                            >
                                <td className="subject-cell">{activity.subject}</td>
                                <td>{activity.employee || '-'}</td>
                                <td>{activity.technician || '-'}</td>
                                <td>{activity.category || 'Maintenance'}</td>
                                <td>
                                    <span className={`status-badge ${getStageClass(activity.stage)}`}>
                                        {activity.stage}
                                    </span>
                                </td>
                                <td>{activity.company || 'Internal'}</td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="6" className="empty-message">No activities found</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default ActivitiesTable;
