import React, { useState, useEffect } from 'react';
import { supabase } from '../config/supabase';
import NavBar from '../components/common/NavBar';
import SearchBar from '../components/common/SearchBar';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import RequestForm from '../components/forms/RequestForm';
import './PageLayout.css';
import './Dashboard.css';

const Maintenance = () => {
    const [requests, setRequests] = useState([]);
    const [filteredRequests, setFilteredRequests] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStage, setFilterStage] = useState('All');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [loading, setLoading] = useState(true);

    const loadRequests = async () => {
        try {
            const { data, error } = await supabase
                .from('maintenance_requests')
                .select(`
                    *,
                    equipment:equipment_id(name, category),
                    technician:technician_id(name)
                `)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setRequests(data || []);
            setFilteredRequests(data || []);
        } catch (error) {
            console.error('Error loading maintenance requests:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRequests();

        const subscription = supabase
            .channel('maintenance-changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'maintenance_requests' }, () => {
                loadRequests();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(subscription);
        };
    }, []);

    useEffect(() => {
        let filtered = requests;

        if (filterStage !== 'All') {
            filtered = filtered.filter(req => req.stage === filterStage);
        }

        if (searchQuery) {
            filtered = filtered.filter(req =>
                req.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                req.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                req.equipment?.name?.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        setFilteredRequests(filtered);
    }, [searchQuery, filterStage, requests]);

    const handleCreate = async (data) => {
        try {
            const payload = {
                ...data,
                stage: 'New Request',
                // Ensure empty strings become null for UUID fields
                equipment_id: data.equipment_id || null,
                technician_id: data.technician_id || null,
                scheduled_date: data.scheduled_date || null
            };

            const { error } = await supabase.from('maintenance_requests').insert([payload]);

            if (error) throw error;
            setIsModalOpen(false);
            loadRequests(); // Refresh list
        } catch (error) {
            console.error('Create Request Error:', error);
            alert('Error creating request: ' + error.message);
        }
    };

    const handleUpdateStage = async (id, newStage) => {
        try {
            const { error } = await supabase
                .from('maintenance_requests')
                .update({ stage: newStage })
                .eq('id', id);

            if (error) throw error;
        } catch (error) {
            alert('Error updating stage: ' + error.message);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this request?')) return;

        try {
            const { error } = await supabase.from('maintenance_requests').delete().eq('id', id);
            if (error) throw error;
        } catch (error) {
            alert('Error deleting request: ' + error.message);
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'Critical': return '#ef4444';
            case 'High': return '#f59e0b';
            case 'Normal': return '#3b82f6';
            case 'Low': return '#6b7280';
            default: return '#3b82f6';
        }
    };

    const getStageColor = (stage) => {
        switch (stage) {
            case 'New Request': return '#3b82f6';
            case 'In Progress': return '#f59e0b';
            case 'Completed': return '#10b981';
            case 'Pending': return '#6b7280';
            case 'Cancelled': return '#ef4444';
            default: return '#6b7280';
        }
    };

    return (
        <div className="page-layout">
            <NavBar />
            <div className="page-container">
                <div className="dashboard-header">
                    <h1 className="page-title">Maintenance Requests</h1>
                    <div className="dashboard-actions">
                        <SearchBar
                            placeholder="Search requests..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <Button variant="primary" onClick={() => setIsModalOpen(true)}>
                            + New Request
                        </Button>
                    </div>
                </div>

                {/* Filter Tabs */}
                <div className="filter-tabs" style={{ marginBottom: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    {['All', 'New Request', 'In Progress', 'Completed', 'Pending', 'Cancelled'].map(stage => (
                        <button
                            key={stage}
                            onClick={() => setFilterStage(stage)}
                            style={{
                                padding: '8px 16px',
                                border: 'none',
                                borderRadius: '6px',
                                background: filterStage === stage ? '#6366f1' : '#f3f4f6',
                                color: filterStage === stage ? 'white' : '#374151',
                                cursor: 'pointer',
                                fontWeight: '500',
                                fontSize: '14px'
                            }}
                        >
                            {stage}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '40px' }}>Loading requests...</div>
                ) : (
                    <div className="requests-list" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {filteredRequests.map(req => (
                            <div key={req.id} style={{
                                background: 'white',
                                borderRadius: '12px',
                                padding: '20px',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                border: `3px solid ${getPriorityColor(req.priority)}20`
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                                    <div style={{ flex: 1 }}>
                                        <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', color: '#111827' }}>
                                            {req.subject}
                                        </h3>
                                        <p style={{ margin: '0', color: '#6b7280', fontSize: '14px' }}>
                                            {req.description || 'No description provided'}
                                        </p>
                                    </div>
                                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                        <span style={{
                                            padding: '4px 12px',
                                            borderRadius: '12px',
                                            background: getPriorityColor(req.priority) + '20',
                                            color: getPriorityColor(req.priority),
                                            fontSize: '12px',
                                            fontWeight: '600'
                                        }}>
                                            {req.priority}
                                        </span>
                                        <span style={{
                                            padding: '4px 12px',
                                            borderRadius: '12px',
                                            background: getStageColor(req.stage) + '20',
                                            color: getStageColor(req.stage),
                                            fontSize: '12px',
                                            fontWeight: '600'
                                        }}>
                                            {req.stage}
                                        </span>
                                    </div>
                                </div>

                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                                    gap: '12px',
                                    marginBottom: '16px',
                                    fontSize: '14px',
                                    color: '#6b7280'
                                }}>
                                    <div>
                                        <strong>Equipment:</strong> {req.equipment?.name || 'N/A'}
                                    </div>
                                    <div>
                                        <strong>Technician:</strong> {req.technician?.name || 'Unassigned'}
                                    </div>
                                    <div>
                                        <strong>Scheduled:</strong> {req.scheduled_date ? new Date(req.scheduled_date).toLocaleDateString() : 'Not scheduled'}
                                    </div>
                                    <div>
                                        <strong>Duration:</strong> {req.duration_hours || 'N/A'} hours
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <select
                                        value={req.stage}
                                        onChange={(e) => handleUpdateStage(req.id, e.target.value)}
                                        style={{
                                            padding: '8px 12px',
                                            border: '1px solid #d1d5db',
                                            borderRadius: '6px',
                                            background: 'white',
                                            color: '#000000',
                                            cursor: 'pointer',
                                            fontSize: '14px'
                                        }}
                                    >
                                        <option value="New Request">New Request</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Completed">Completed</option>
                                        <option value="Pending">Pending</option>
                                        <option value="Cancelled">Cancelled</option>
                                    </select>
                                    <button
                                        onClick={() => {
                                            setSelectedRequest(req);
                                            setIsModalOpen(true);
                                        }}
                                        style={{
                                            padding: '8px 16px',
                                            border: '1px solid #d1d5db',
                                            borderRadius: '6px',
                                            background: 'white',
                                            cursor: 'pointer',
                                            fontSize: '14px'
                                        }}
                                    >
                                        View Details
                                    </button>
                                    <button
                                        onClick={() => handleDelete(req.id)}
                                        style={{
                                            padding: '8px 16px',
                                            border: '1px solid #ef4444',
                                            borderRadius: '6px',
                                            background: 'white',
                                            color: '#ef4444',
                                            cursor: 'pointer',
                                            fontSize: '14px',
                                            marginLeft: 'auto'
                                        }}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}

                        {filteredRequests.length === 0 && (
                            <div style={{
                                textAlign: 'center',
                                padding: '40px',
                                color: '#6b7280',
                                background: 'white',
                                borderRadius: '12px'
                            }}>
                                No maintenance requests found
                            </div>
                        )}
                    </div>
                )}
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setSelectedRequest(null);
                }}
                title={selectedRequest ? 'Request Details' : 'New Maintenance Request'}
                maxWidth="800px"
            >
                <RequestForm
                    initialData={selectedRequest}
                    onSubmit={handleCreate}
                    onCancel={() => {
                        setIsModalOpen(false);
                        setSelectedRequest(null);
                    }}
                />
            </Modal>
        </div>
    );
};

export default Maintenance;
