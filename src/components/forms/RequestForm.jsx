import React, { useState, useEffect } from 'react';
import { supabase } from '../../config/supabase';
import { getTeams, getEquipmentList, getTechnicians } from '../../services/dataService';
import Button from '../common/Button';
import './RequestForm.css';

const RequestForm = ({ onSubmit, onCancel }) => {
    const [formData, setFormData] = useState({
        subject: '',
        equipment_id: '',
        technician_id: '',
        description: '',
        scheduled_date: new Date().toISOString().split('T')[0],
        priority: 'Normal',
        duration_hours: 1
    });

    const [equipment, setEquipment] = useState([]);
    const [technicians, setTechnicians] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [eqList, techList] = await Promise.all([
                    getEquipmentList(),
                    getTechnicians()
                ]);
                setEquipment(eqList || []);
                setTechnicians(techList || []);
            } catch (error) {
                console.error('Error loading form data:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    if (loading) return <div className="form-loading">Loading options...</div>;

    return (
        <form className="request-form" onSubmit={handleSubmit}>
            <h3 className="form-title">New Maintenance Request</h3>

            <div className="form-grid">
                <div className="form-column">
                    <div className="form-group">
                        <label>Subject</label>
                        <input
                            type="text"
                            name="subject"
                            required
                            value={formData.subject}
                            onChange={handleChange}
                            placeholder="e.g. Leaking Oil"
                            className="line-input"
                        />
                    </div>

                    <div className="form-group">
                        <label>Equipment</label>
                        <select
                            name="equipment_id"
                            required
                            value={formData.equipment_id}
                            onChange={handleChange}
                            className="line-input"
                        >
                            <option value="">Select Equipment</option>
                            {equipment.map(eq => (
                                <option key={eq.id} value={eq.id}>{eq.name} ({eq.category})</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Scheduled Date</label>
                        <input
                            type="date"
                            name="scheduled_date"
                            value={formData.scheduled_date}
                            onChange={handleChange}
                            className="line-input"
                        />
                    </div>
                </div>

                <div className="form-column">
                    <div className="form-group">
                        <label>Technician</label>
                        <select
                            name="technician_id"
                            value={formData.technician_id}
                            onChange={handleChange}
                            className="line-input"
                        >
                            <option value="">Assign Technician</option>
                            {technicians.map(tech => (
                                <option key={tech.id} value={tech.id}>{tech.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Priority</label>
                        <select
                            name="priority"
                            value={formData.priority}
                            onChange={handleChange}
                            className="line-input"
                        >
                            <option value="Low">Low</option>
                            <option value="Normal">Normal</option>
                            <option value="High">High</option>
                            <option value="Critical">Critical</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Duration (Hours)</label>
                        <input
                            type="number"
                            name="duration_hours"
                            min="0.5"
                            step="0.5"
                            value={formData.duration_hours}
                            onChange={handleChange}
                            className="line-input"
                        />
                    </div>
                </div>
            </div>

            <div className="form-description">
                <label>Description</label>
                <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    className="line-input description-input"
                    rows={3}
                />
            </div>

            <div className="form-actions">
                <Button variant="secondary" onClick={onCancel}>Cancel</Button>
                <Button variant="primary" type="submit">Create Request</Button>
            </div>
        </form>
    );
};

export default RequestForm;
