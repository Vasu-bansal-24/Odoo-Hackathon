import React, { useState, useEffect } from 'react';
import { supabase } from '../config/supabase';
import NavBar from '../components/common/NavBar';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import WorkCenterForm from '../components/forms/WorkCenterForm';
import { getWorkCenters, createWorkCenter, updateWorkCenter, deleteWorkCenter } from '../services/dataService';
import './WorkCenters.css';

const WorkCenters = () => {
    const [workCenters, setWorkCenters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalType, setModalType] = useState('create'); // 'create' or 'edit'
    const [selectedWorkCenter, setSelectedWorkCenter] = useState(null);

    const loadData = async () => {
        try {
            const data = await getWorkCenters();
            setWorkCenters(data || []);
        } catch (error) {
            console.error('Error loading work centers:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();

        // Real-time subscription
        const subscription = supabase
            .channel('work-centers-changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'work_centers' }, () => {
                console.log('Work center change detected, reloading...');
                loadData();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(subscription);
        };
    }, []);

    // ACTIVE LOGIC (filter active work centers)
    const activeWorkCenters = workCenters.filter(wc => wc.active);

    const openNewModal = () => {
        setModalType('create');
        setSelectedWorkCenter(null);
        setIsModalOpen(true);
    };

    const openEditModal = (workCenter) => {
        setModalType('edit');
        setSelectedWorkCenter(workCenter);
        setIsModalOpen(true);
    };

    const handleCreate = async (formData) => {
        try {
            await createWorkCenter(formData);
            setIsModalOpen(false);
            // Data auto-refreshes via Real-time
        } catch (error) {
            alert('Error creating work center: ' + error.message);
        }
    };

    const handleUpdate = async (formData) => {
        try {
            await updateWorkCenter(selectedWorkCenter.id, formData);
            setIsModalOpen(false);
            setSelectedWorkCenter(null);
            // Data auto-refreshes via Real-time
        } catch (error) {
            alert('Error updating work center: ' + error.message);
        }
    };

    const handleDelete = async (workCenter) => {
        if (window.confirm(`Are you sure you want to delete "${workCenter.name}"?`)) {
            try {
                await deleteWorkCenter(workCenter.id);
                // Data auto-refreshes via Real-time
            } catch (error) {
                alert('Error deleting work center: ' + error.message);
            }
        }
    };

    return (
        <div className="page-layout">
            <NavBar />

            <div className="page-container">
                {/* Header */}
                <div className="page-header-section">
                    <div className="title-block">
                        <h1 className="page-title">Work Centers</h1>
                        <p className="page-subtitle">
                            ⚙ Manage operational work centers for maintenance & production
                        </p>
                    </div>

                    <Button variant="primary" onClick={openNewModal}>New</Button>
                </div>

                {loading ? (
                    <div className="empty-state">Loading work centers...</div>
                ) : (
                    <>
                        {/* Empty state */}
                        {activeWorkCenters.length === 0 ? (
                            <div className="empty-state">
                                No work centers defined yet
                                <br />
                                <span style={{ fontSize: "13px", color: "var(--text-muted)" }}>
                                    Create one to start tracking maintenance capacity
                                </span>
                            </div>
                        ) : (
                            <div className="table-container">
                                <table className="work-centers-table">
                                    <thead>
                                        <tr>
                                            <th>Work Center</th>
                                            <th>Code</th>
                                            <th>Tag</th>
                                            <th>Alternative Workcenters</th>
                                            <th className="num-column">Cost per hour (₹)</th>
                                            <th className="num-column">Capacity (hrs/day)</th>
                                            <th className="num-column">Time Efficiency (%)</th>
                                            <th className="num-column">OEE Target (%)</th>
                                            <th className="num-column">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {activeWorkCenters.map(wc => (
                                            <tr key={wc.id}>
                                                <td className="primary-cell">{wc.name}</td>
                                                <td>{wc.code}</td>
                                                <td className="muted-cell">{wc.tag || '-'}</td>
                                                <td className="muted-cell">{wc.alternative_workcenters || '-'}</td>

                                                {/* Numeric columns */}
                                                <td className="num-column">{parseFloat(wc.cost_per_hour).toFixed(2)}</td>
                                                <td className="num-column">{wc.capacity_hours_per_day}</td>
                                                <td className="num-column">{wc.time_efficiency_percentage}</td>
                                                <td className="num-column">{parseFloat(wc.oee_target_percentage).toFixed(2)}</td>

                                                {/* Actions */}
                                                <td className="num-column">
                                                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                                        <button
                                                            onClick={() => openEditModal(wc)}
                                                            className="action-btn edit-btn"
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(wc)}
                                                            className="action-btn delete-btn"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Create/Edit Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setSelectedWorkCenter(null);
                }}
                title={modalType === 'create' ? 'New Work Center' : 'Edit Work Center'}
                maxWidth="900px"
            >
                <WorkCenterForm
                    initialData={selectedWorkCenter}
                    onSubmit={modalType === 'create' ? handleCreate : handleUpdate}
                    onCancel={() => {
                        setIsModalOpen(false);
                        setSelectedWorkCenter(null);
                    }}
                />
            </Modal>
        </div>
    );
};

export default WorkCenters;
