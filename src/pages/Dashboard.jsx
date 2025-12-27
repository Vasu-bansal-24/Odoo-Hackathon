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
    const [modalType, setModalType] = useState('equipment'); // 'equipment' or 'request'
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
                    <ActivitiesTable searchQuery={searchQuery} />
                </div>
            </div>

            {/* Dynamic Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={modalType === 'equipment' ? 'New Equipment' : 'New Request'}
                maxWidth={modalType === 'equipment' ? '1000px' : '800px'}
            >
                {modalType === 'equipment' ? (
                    <EquipmentForm
                        onSubmit={handleCreateEquipment}
                        onCancel={() => setIsModalOpen(false)}
                    />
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
