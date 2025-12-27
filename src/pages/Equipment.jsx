import React, { useState, useEffect } from 'react';
import { supabase } from '../config/supabase';
import NavBar from '../components/common/NavBar';
import SearchBar from '../components/common/SearchBar';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import EquipmentForm from '../components/forms/EquipmentForm';
import CircularProgress from '../components/CircularProgress';
import './PageLayout.css';
import './Dashboard.css';

const Equipment = () => {
    const [equipment, setEquipment] = useState([]);
    const [filteredEquipment, setFilteredEquipment] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingEquipment, setEditingEquipment] = useState(null);
    const [loading, setLoading] = useState(true);

    const loadEquipment = async () => {
        try {
            const { data, error } = await supabase
                .from('equipment')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setEquipment(data || []);
            setFilteredEquipment(data || []);
        } catch (error) {
            console.error('Error loading equipment:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadEquipment();

        // Real-time subscription
        const subscription = supabase
            .channel('equipment-changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'equipment' }, () => {
                loadEquipment();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(subscription);
        };
    }, []);

    useEffect(() => {
        let filtered = equipment;

        // Filter by status
        if (filterStatus !== 'All') {
            filtered = filtered.filter(eq => eq.status === filterStatus);
        }

        // Filter by search query
        if (searchQuery) {
            filtered = filtered.filter(eq =>
                eq.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                eq.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                eq.location?.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        setFilteredEquipment(filtered);
    }, [searchQuery, filterStatus, equipment]);

    const handleCreate = async (data) => {
        try {
            // Sanitize payload
            const payload = {
                name: data.name,
                category: data.category,
                company: data.company,
                used_by: data.employee || null,
                location: data.location || null,
                description: data.description || null,
                status: 'Active',
                // health_percentage: 100, // Removed: Not in schema
                purchase_date: data.assignedDate || null
            };

            const { error } = await supabase.from('equipment').insert([payload]);

            if (error) throw error;
            setIsModalOpen(false);
            loadEquipment(); // Refresh list
        } catch (error) {
            console.error('Create Error:', error);
            alert('Error creating equipment: ' + error.message);
        }
    };

    const handleEdit = (eq) => {
        setEditingEquipment(eq);
        setIsModalOpen(true);
    };

    const handleUpdate = async (data) => {
        try {
            const { error } = await supabase
                .from('equipment')
                .update({
                    name: data.name,
                    category: data.category,
                    company: data.company,
                    used_by: data.employee,
                    location: data.location,
                    description: data.description,
                    purchase_date: data.assignedDate
                })
                .eq('id', editingEquipment.id);

            if (error) throw error;
            setIsModalOpen(false);
            setEditingEquipment(null);
        } catch (error) {
            alert('Error updating equipment: ' + error.message);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this equipment?')) return;

        try {
            const { error } = await supabase.from('equipment').delete().eq('id', id);
            if (error) throw error;
        } catch (error) {
            alert('Error deleting equipment: ' + error.message);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Active': return '#10b981';
            case 'Maintenance': return '#f59e0b';
            case 'Critical': return '#ef4444';
            case 'Retired': return '#6b7280';
            default: return '#3b82f6';
        }
    };

    const getHealthColor = (health) => {
        if (health >= 70) return '#10b981';
        if (health >= 40) return '#f59e0b';
        return '#ef4444';
    };

    return (
        <div className="page-layout">
            <NavBar />
            <div className="page-container">
                <div className="dashboard-header">
                    <h1 className="page-title">Equipment Management</h1>
                    <div className="dashboard-actions">
                        <SearchBar
                            placeholder="Search equipment..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <Button variant="primary" onClick={() => {
                            setEditingEquipment(null);
                            setIsModalOpen(true);
                        }}>
                            + New Equipment
                        </Button>
                    </div>
                </div>

                {/* Filter Tabs */}
                <div className="filter-tabs" style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
                    {['All', 'Active', 'Maintenance', 'Critical', 'Retired'].map(status => (
                        <button
                            key={status}
                            onClick={() => setFilterStatus(status)}
                            style={{
                                padding: '8px 16px',
                                border: 'none',
                                borderRadius: '6px',
                                background: filterStatus === status ? '#6366f1' : '#f3f4f6',
                                color: filterStatus === status ? 'white' : '#374151',
                                cursor: 'pointer',
                                fontWeight: '500'
                            }}
                        >
                            {status}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '40px' }}>Loading equipment...</div>
                ) : (
                    <div className="equipment-grid" style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                        gap: '24px',
                        marginTop: '20px'
                    }}>
                        {filteredEquipment.map(eq => (
                            <div key={eq.id} className="equipment-card" style={{
                                background: 'white',
                                borderRadius: '12px',
                                padding: '24px',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                position: 'relative',
                                border: '1px solid #e5e7eb'
                            }}>
                                {/* Header with Title and Health Circle */}
                                <div style={{ 
                                    display: 'flex', 
                                    justifyContent: 'space-between',
                                    alignItems: 'flex-start',
                                    marginBottom: '16px',
                                    gap: '16px'
                                }}>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <h3 style={{ 
                                            margin: '0 0 6px 0', 
                                            fontSize: '18px', 
                                            fontWeight: '600',
                                            color: '#111827',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap'
                                        }}>
                                            {eq.name}
                                        </h3>
                                        <p style={{ 
                                            margin: '0', 
                                            color: '#6b7280', 
                                            fontSize: '14px',
                                            fontWeight: '500'
                                        }}>
                                            {eq.category}
                                        </p>
                                    </div>
                                    
                                    {/* Health Circle */}
                                    <div style={{ flexShrink: 0 }}>
                                        <CircularProgress
                                            value={eq.health_percentage || 100}
                                            size={56}
                                            color={getHealthColor(eq.health_percentage || 100)}
                                        />
                                    </div>
                                </div>

                                {/* Status Badge */}
                                <div style={{ marginBottom: '16px' }}>
                                    <span style={{
                                        display: 'inline-block',
                                        padding: '6px 14px',
                                        borderRadius: '16px',
                                        background: getStatusColor(eq.status) + '20',
                                        color: getStatusColor(eq.status),
                                        fontSize: '12px',
                                        fontWeight: '600',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.5px'
                                    }}>
                                        {eq.status}
                                    </span>
                                </div>

                                {/* Equipment Details */}
                                <div style={{ 
                                    fontSize: '14px', 
                                    color: '#4b5563',
                                    lineHeight: '1.8',
                                    marginBottom: '16px'
                                }}>
                                    <div style={{ display: 'flex', marginBottom: '6px' }}>
                                        <span style={{ fontWeight: '600', width: '80px', color: '#374151' }}>Location:</span>
                                        <span style={{ flex: 1 }}>{eq.location || 'N/A'}</span>
                                    </div>
                                    <div style={{ display: 'flex', marginBottom: '6px' }}>
                                        <span style={{ fontWeight: '600', width: '80px', color: '#374151' }}>Used by:</span>
                                        <span style={{ flex: 1 }}>{eq.used_by || 'Unassigned'}</span>
                                    </div>
                                    <div style={{ display: 'flex' }}>
                                        <span style={{ fontWeight: '600', width: '80px', color: '#374151' }}>Company:</span>
                                        <span style={{ flex: 1 }}>{eq.company || 'N/A'}</span>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div style={{ 
                                    display: 'flex', 
                                    gap: '10px', 
                                    marginTop: '20px',
                                    paddingTop: '16px',
                                    borderTop: '1px solid #e5e7eb'
                                }}>
                                    <button
                                        onClick={() => handleEdit(eq)}
                                        style={{
                                            flex: 1,
                                            padding: '10px 16px',
                                            border: '1px solid #d1d5db',
                                            borderRadius: '8px',
                                            background: 'white',
                                            color: '#374151',
                                            cursor: 'pointer',
                                            fontSize: '14px',
                                            fontWeight: '600',
                                            transition: 'all 0.2s ease'
                                        }}
                                        onMouseOver={(e) => {
                                            e.currentTarget.style.background = '#f9fafb';
                                            e.currentTarget.style.borderColor = '#9ca3af';
                                        }}
                                        onMouseOut={(e) => {
                                            e.currentTarget.style.background = 'white';
                                            e.currentTarget.style.borderColor = '#d1d5db';
                                        }}
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(eq.id)}
                                        style={{
                                            flex: 1,
                                            padding: '10px 16px',
                                            border: '1px solid #fecaca',
                                            borderRadius: '8px',
                                            background: 'white',
                                            color: '#ef4444',
                                            cursor: 'pointer',
                                            fontSize: '14px',
                                            fontWeight: '600',
                                            transition: 'all 0.2s ease'
                                        }}
                                        onMouseOver={(e) => {
                                            e.currentTarget.style.background = '#fef2f2';
                                            e.currentTarget.style.borderColor = '#f87171';
                                        }}
                                        onMouseOut={(e) => {
                                            e.currentTarget.style.background = 'white';
                                            e.currentTarget.style.borderColor = '#fecaca';
                                        }}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}

                        {filteredEquipment.length === 0 && (
                            <div style={{
                                gridColumn: '1 / -1',
                                textAlign: 'center',
                                padding: '40px',
                                color: '#6b7280'
                            }}>
                                No equipment found
                            </div>
                        )}
                    </div>
                )}
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setEditingEquipment(null);
                }}
                title={editingEquipment ? 'Edit Equipment' : 'New Equipment'}
                maxWidth="1000px"
            >
                <EquipmentForm
                    initialData={editingEquipment}
                    onSubmit={editingEquipment ? handleUpdate : handleCreate}
                    onCancel={() => {
                        setIsModalOpen(false);
                        setEditingEquipment(null);
                    }}
                />
            </Modal>
        </div>
    );
};

export default Equipment;
