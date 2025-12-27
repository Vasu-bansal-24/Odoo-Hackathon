import React, { useState, useEffect } from 'react';
import Button from '../common/Button';
import './EquipmentForm.css';

const EquipmentForm = ({ initialData, onSubmit, onCancel }) => {
    const [formData, setFormData] = useState({
        name: '',
        category: '',
        company: '',
        employee: '',
        department: '',
        technician: '',
        assignedTo: '',
        scrapDate: '',
        location: '',
        workCenter: '',
        assignedDate: new Date().toISOString().split('T')[0],
        description: ''
    });

    useEffect(() => {
        if (initialData) {
            setFormData({
                name: initialData.name || '',
                category: initialData.category || '',
                company: initialData.company || '',
                employee: initialData.used_by || '',
                department: initialData.department || '',
                technician: initialData.technician || '',
                assignedTo: initialData.assigned_to || '',
                scrapDate: initialData.scrap_date || '',
                location: initialData.location || '',
                workCenter: initialData.work_center || '',
                assignedDate: initialData.purchase_date || new Date().toISOString().split('T')[0],
                description: initialData.description || ''
            });
        }
    }, [initialData]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <form className="equipment-form" onSubmit={handleSubmit}>
            {/* Smart Button */}
            <div className="smart-button-container">
                <button type="button" className="smart-button">
                    <span className="smart-button-icon">🔧</span>
                    <div className="smart-button-content">
                        <span className="smart-button-label">Maintenance</span>
                        <span className="smart-button-value">0</span>
                    </div>
                </button>
            </div>

            <div className="form-grid">
                {/* Left Column */}
                <div className="form-column">
                    <div className="form-group">
                        <label>Name?</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className="line-input"
                        />
                    </div>

                    <div className="form-group">
                        <label>Equipment Category?</label>
                        <input
                            type="text"
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                            className="line-input"
                        />
                    </div>

                    <div className="form-group">
                        <label>Company?</label>
                        <input
                            type="text"
                            name="company"
                            value={formData.company}
                            onChange={handleChange}
                            className="line-input"
                        />
                    </div>

                    <div className="form-group">
                        <label>Used By?</label>
                        <div className="nested-group">
                            <input
                                type="text"
                                name="employee"
                                placeholder="Employee"
                                value={formData.employee}
                                onChange={handleChange}
                                className="line-input"
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Maintenance Team?</label>
                        <input
                            type="text"
                            name="department"
                            value={formData.department}
                            onChange={handleChange}
                            className="line-input"
                        />
                    </div>

                    <div className="form-group">
                        <label>Assigned Date?</label>
                        <input
                            type="date"
                            name="assignedDate"
                            value={formData.assignedDate}
                            onChange={handleChange}
                            className="line-input"
                        />
                    </div>
                </div>

                {/* Right Column */}
                <div className="form-column">
                    <div className="form-group">
                        <label>Technician?</label>
                        <input
                            type="text"
                            name="technician"
                            value={formData.technician}
                            onChange={handleChange}
                            className="line-input"
                        />
                    </div>

                    <div className="form-group">
                        <label>Employee?</label>
                        <input
                            type="text"
                            name="assignedTo"
                            value={formData.assignedTo}
                            onChange={handleChange}
                            className="line-input"
                        />
                    </div>

                    <div className="form-group">
                        <label>Scrap Date?</label>
                        <input
                            type="date"
                            name="scrapDate"
                            value={formData.scrapDate}
                            onChange={handleChange}
                            className="line-input"
                        />
                    </div>

                    <div className="form-group">
                        <label>Used in location?</label>
                        <input
                            type="text"
                            name="location"
                            value={formData.location}
                            onChange={handleChange}
                            className="line-input"
                        />
                    </div>

                    <div className="form-group">
                        <label>Work Center?</label>
                        <input
                            type="text"
                            name="workCenter"
                            value={formData.workCenter}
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
                    rows={4}
                />
            </div>

            <div className="form-actions">
                <Button variant="secondary" onClick={onCancel}>Cancel</Button>
                <Button variant="primary" type="submit">Save Equipment</Button>
            </div>
        </form>
    );
};

export default EquipmentForm;
