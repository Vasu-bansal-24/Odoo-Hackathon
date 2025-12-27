import React, { useState, useEffect } from 'react';
import Button from '../common/Button';
import './WorkCenterForm.css';

const WorkCenterForm = ({ initialData, onSubmit, onCancel }) => {
    const [formData, setFormData] = useState({
        name: '',
        code: '',
        tag: '',
        alternative_workcenters: '',
        cost_per_hour: 1.0,
        capacity_hours_per_day: 8,
        time_efficiency_percentage: 100,
        oee_target_percentage: 0,
        active: true
    });

    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (initialData) {
            setFormData({
                name: initialData.name || '',
                code: initialData.code || '',
                tag: initialData.tag || '',
                alternative_workcenters: initialData.alternative_workcenters || '',
                cost_per_hour: initialData.cost_per_hour || 1.0,
                capacity_hours_per_day: initialData.capacity_hours_per_day || 8,
                time_efficiency_percentage: initialData.time_efficiency_percentage || 100,
                oee_target_percentage: initialData.oee_target_percentage || 0,
                active: initialData.active !== undefined ? initialData.active : true
            });
        }
    }, [initialData]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));

        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const validate = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Work center name is required';
        }

        if (!formData.code.trim()) {
            newErrors.code = 'Work center code is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (validate()) {
            onSubmit(formData);
        }
    };

    return (
        <form className="workcenter-form" onSubmit={handleSubmit}>
            <div className="form-grid-two-col">
                {/* Left Column */}
                <div className="form-column">
                    <div className="form-group">
                        <label>Work Center Name <span className="required">*</span></label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className={`line-input ${errors.name ? 'error' : ''}`}
                            placeholder="e.g., Assembly 1"
                        />
                        {errors.name && <span className="error-message">{errors.name}</span>}
                    </div>

                    <div className="form-group">
                        <label>Code <span className="required">*</span></label>
                        <input
                            type="text"
                            name="code"
                            value={formData.code}
                            onChange={handleChange}
                            className={`line-input ${errors.code ? 'error' : ''}`}
                            placeholder="e.g., ASM-01"
                        />
                        {errors.code && <span className="error-message">{errors.code}</span>}
                    </div>

                    <div className="form-group">
                        <label>Tag</label>
                        <input
                            type="text"
                            name="tag"
                            value={formData.tag}
                            onChange={handleChange}
                            className="line-input"
                            placeholder="Optional tag"
                        />
                    </div>

                    <div className="form-group">
                        <label>Alternative Workcenters</label>
                        <input
                            type="text"
                            name="alternative_workcenters"
                            value={formData.alternative_workcenters}
                            onChange={handleChange}
                            className="line-input"
                            placeholder="Alternative work center codes"
                        />
                    </div>

                    <div className="form-group">
                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                name="active"
                                checked={formData.active}
                                onChange={handleChange}
                            />
                            <span>Active</span>
                        </label>
                    </div>
                </div>

                {/* Right Column */}
                <div className="form-column">
                    <div className="form-group">
                        <label>Cost per Hour (₹)</label>
                        <input
                            type="number"
                            name="cost_per_hour"
                            value={formData.cost_per_hour}
                            onChange={handleChange}
                            className="line-input"
                            step="0.01"
                            min="0"
                        />
                    </div>

                    <div className="form-group">
                        <label>Capacity (hrs/day)</label>
                        <input
                            type="number"
                            name="capacity_hours_per_day"
                            value={formData.capacity_hours_per_day}
                            onChange={handleChange}
                            className="line-input"
                            min="0"
                        />
                    </div>

                    <div className="form-group">
                        <label>Time Efficiency (%)</label>
                        <input
                            type="number"
                            name="time_efficiency_percentage"
                            value={formData.time_efficiency_percentage}
                            onChange={handleChange}
                            className="line-input"
                            min="0"
                            max="100"
                        />
                    </div>

                    <div className="form-group">
                        <label>OEE Target (%)</label>
                        <input
                            type="number"
                            name="oee_target_percentage"
                            value={formData.oee_target_percentage}
                            onChange={handleChange}
                            className="line-input"
                            step="0.01"
                            min="0"
                            max="100"
                        />
                    </div>
                </div>
            </div>

            <div className="form-actions">
                <Button variant="secondary" onClick={onCancel}>Cancel</Button>
                <Button variant="primary" type="submit">
                    {initialData ? 'Update Work Center' : 'Create Work Center'}
                </Button>
            </div>
        </form>
    );
};

export default WorkCenterForm;
