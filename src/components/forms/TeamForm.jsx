import React, { useState, useEffect } from 'react';
import Button from '../common/Button';
import './TeamForm.css';

const TeamForm = ({ initialData, onSubmit, onCancel }) => {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        lead_technician: ''
    });

    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (initialData) {
            setFormData({
                name: initialData.name || '',
                description: initialData.description || '',
                lead_technician: initialData.lead_technician || ''
            });
        }
    }, [initialData]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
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
            newErrors.name = 'Team name is required';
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
        <form className="team-form" onSubmit={handleSubmit}>
            <div className="form-content">
                <div className="form-group">
                    <label>Team Name? <span className="required">*</span></label>
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className={`line-input ${errors.name ? 'error' : ''}`}
                        placeholder="Enter team name"
                    />
                    {errors.name && <span className="error-message">{errors.name}</span>}
                </div>

                <div className="form-group">
                    <label>Description</label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        className="line-input description-input"
                        rows={4}
                        placeholder="Describe the team's responsibilities and focus areas"
                    />
                </div>

                <div className="form-group">
                    <label>Team Lead</label>
                    <input
                        type="text"
                        name="lead_technician"
                        value={formData.lead_technician}
                        onChange={handleChange}
                        className="line-input"
                        placeholder="Name of the team leader"
                    />
                </div>
            </div>

            <div className="form-actions">
                <Button variant="secondary" onClick={onCancel}>Cancel</Button>
                <Button variant="primary" type="submit">
                    {initialData ? 'Update Team' : 'Create Team'}
                </Button>
            </div>
        </form>
    );
};

export default TeamForm;
