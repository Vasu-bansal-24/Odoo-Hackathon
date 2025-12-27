import React, { useState, useEffect } from 'react';
import { supabase } from '../config/supabase';
import NavBar from '../components/common/NavBar';
import SearchBar from '../components/common/SearchBar';
import Button from '../components/common/Button';
import StatusCard from '../components/common/StatusCard';
import Modal from '../components/common/Modal';
import EquipmentForm from '../components/forms/EquipmentForm';
import RequestForm from '../components/forms/RequestForm';
import ActivitiesTable from '../components/dashboard/ActivitiesTable';
import { getStatusData, checkConnection, createEquipment, createActivity } from '../services/dataService';
import './Dashboard.css';

const Dashboard = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalType, setModalType] = useState('equipment'); // 'equipment', 'request', or 'activity'
    const [selectedActivity, setSelectedActivity] = useState(null);
    const [statusData, setStatusData] = useState({
        criticalEquipment: { count: 0, subtitle: '(Health < 30%)' },
        technicianLoad: { percentage: '0%', subtitle: '(Assign Carefully)' },
        openRequests: { pending: 0, overdue: 0 }
    });

    const loadData = async () => {
        try {
            const data = await getStatusData();
            if (data) setStatusData(data);
        } catch (error) {
            console.error('Failed to load status data:', error);
        }
    };

    useEffect(() => {
        checkConnection();
        loadData();

        // ⚡ Real-time Subscription
        const subscription = supabase
            .channel('dashboard-changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'maintenance_requests' }, (payload) => {
                console.log('Real-time update (Requests):', payload);
                loadData(); // Reload stats
            })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'equipment' }, (payload) => {
                console.log('Real-time update (Equipment):', payload);
                loadData();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(subscription);
        };
    }, []);

    const openModal = (type) => {
        setModalType(type);
        setIsModalOpen(true);
    };

    const handleActivityClick = (activity) => {
        setSelectedActivity(activity);
        setModalType('activity');
        setIsModalOpen(true);
    };

    const handleCreateEquipment = async (data) => {
        try {
            await createEquipment(data);
            setIsModalOpen(false);
            // Data auto-refreshes via Real-time
        } catch (error) {
            alert('Error saving equipment: ' + error.message);
        }
    };

    const handleCreateRequest = async (data) => {
        try {
            await createActivity(data);
            setIsModalOpen(false);
            // Data auto-refreshes via Real-time
        } catch (error) {
            alert('Error saving request: ' + error.message);
        }
    };

    return (
        <div className="dashboard-layout">
            <NavBar />

            <div className="dashboard-container">
                <div className="dashboard-header">
                    <h1 className="dashboard-title">Dashboard</h1>

                    <div className="dashboard-actions">
                        <SearchBar
                            placeholder="Search..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        {/* Split Actions */}
                        <div className="action-buttons">
                            <Button variant="secondary" onClick={() => openModal('request')}>+ Request</Button>
                            <Button variant="primary" onClick={() => openModal('equipment')}>New Equipment</Button>
                        </div>
                    </div>
                </div>

                {/* Status Cards */}
                <div className="status-cards-grid">
                    <StatusCard
                        type="critical"
                        title="Critical Equipment"
                        value={`${statusData.criticalEquipment.count} Units`}
                        subtitle={statusData.criticalEquipment.subtitle}
                    />

                    <StatusCard
                        type="warning"
                        title="Technician Load"
                        value={`${statusData.technicianLoad.percentage} Utilized`}
                        subtitle={statusData.technicianLoad.subtitle}
                    />

                    <StatusCard
                        type="success"
                        title="Open Requests"
                        value={`${statusData.openRequests.pending} Pending`}
                        subtitle={`${statusData.openRequests.overdue} Overdue`}
                    />
                </div>

                {/* Activities Table */}
                <div className="activities-section">
                    <h2 className="section-title">Maintenance Activities</h2>
                    <ActivitiesTable searchQuery={searchQuery} onActivityClick={handleActivityClick} />
                </div>
            </div>

            {/* Dynamic Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setSelectedActivity(null);
                }}
                title={
                    modalType === 'equipment' ? 'New Equipment' :
                        modalType === 'activity' ? 'Activity Details' :
                            'New Request'
                }
                maxWidth={modalType === 'equipment' ? '1000px' : '800px'}
            >
                {modalType === 'equipment' ? (
                    <EquipmentForm
                        onSubmit={handleCreateEquipment}
                        onCancel={() => setIsModalOpen(false)}
                    />
                ) : modalType === 'activity' ? (
                    <div style={{ padding: '20px' }}>
                        <div style={{ marginBottom: '20px' }}>
                            <h3 style={{ margin: '0 0 8px 0', color: '#111827' }}>{selectedActivity?.subject}</h3>
                            <p style={{ margin: 0, color: '#6b7280', fontSize: '14px' }}>
                                {selectedActivity?.description || 'No description provided'}
                            </p>
                        </div>

                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(2, 1fr)',
                            gap: '16px',
                            marginBottom: '20px'
                        }}>
                            <div>
                                <strong style={{ color: '#374151' }}>Status:</strong>
                                <div style={{
                                    display: 'inline-block',
                                    marginLeft: '8px',
                                    padding: '4px 12px',
                                    borderRadius: '12px',
                                    background: '#eff6ff',
                                    color: '#1e40af',
                                    fontSize: '12px',
                                    fontWeight: '600'
                                }}>
                                    {selectedActivity?.stage}
                                </div>
                            </div>
                            <div>
                                <strong style={{ color: '#374151' }}>Priority:</strong>
                                <span style={{ marginLeft: '8px', color: '#6b7280' }}>
                                    {selectedActivity?.priority || 'Normal'}
                                </span>
                            </div>
                            <div>
                                <strong style={{ color: '#374151' }}>Equipment:</strong>
                                <span style={{ marginLeft: '8px', color: '#6b7280' }}>
                                    {selectedActivity?.equipment_name || 'N/A'}
                                </span>
                            </div>
                            <div>
                                <strong style={{ color: '#374151' }}>Technician:</strong>
                                <span style={{ marginLeft: '8px', color: '#6b7280' }}>
                                    {selectedActivity?.technician || 'Unassigned'}
                                </span>
                            </div>
                            <div>
                                <strong style={{ color: '#374151' }}>Scheduled Date:</strong>
                                <span style={{ marginLeft: '8px', color: '#6b7280' }}>
                                    {selectedActivity?.scheduled_date ?
                                        new Date(selectedActivity.scheduled_date).toLocaleDateString() :
                                        'Not scheduled'}
                                </span>
                            </div>
                            <div>
                                <strong style={{ color: '#374151' }}>Duration:</strong>
                                <span style={{ marginLeft: '8px', color: '#6b7280' }}>
                                    {selectedActivity?.duration_hours ? `${selectedActivity.duration_hours} hours` : 'N/A'}
                                </span>
                            </div>
                            <div>
                                <strong style={{ color: '#374151' }}>Company:</strong>
                                <span style={{ marginLeft: '8px', color: '#6b7280' }}>
                                    {selectedActivity?.company || 'Internal'}
                                </span>
                            </div>
                            <div>
                                <strong style={{ color: '#374151' }}>Created:</strong>
                                <span style={{ marginLeft: '8px', color: '#6b7280' }}>
                                    {selectedActivity?.created_at ?
                                        new Date(selectedActivity.created_at).toLocaleDateString() :
                                        'N/A'}
                                </span>
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px' }}>
                            <Button
                                variant="secondary"
                                onClick={() => {
                                    setIsModalOpen(false);
                                    setSelectedActivity(null);
                                }}
                            >
                                Close
                            </Button>
                        </div>
                    </div>
                ) : (
                    <RequestForm
                        onSubmit={handleCreateRequest}
                        onCancel={() => setIsModalOpen(false)}
                    />
                )}
            </Modal>
        </div>
    );
};

export default Dashboard;
