import React, { useState } from 'react';
import NavBar from '../components/common/NavBar';
import Button from '../components/common/Button';
import './WorkCenters.css';

const workCentersData = [
    {
        id: "wc1",
        name: "Assembly 1",
        code: "ASM-01",
        tag: "-",
        alternative: "-",
        costPerHour: 1.0,
        capacity: 8,
        efficiency: 100,
        oee: 34.59,
        active: true
    },
    {
        id: "wc2",
        name: "Drill 1",
        code: "DRL-01",
        tag: "-",
        alternative: "-",
        costPerHour: 1.0,
        capacity: 8,
        efficiency: 100,
        oee: 90.0,
        active: false
    }
];

const WorkCenters = () => {
    // ACTIVE LOGIC (future DB-ready)
    const activeWorkCenters = workCentersData.filter(wc => wc.active);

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

                    <Button variant="primary">New</Button>
                </div>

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
                                </tr>
                            </thead>

                            <tbody>
                                {activeWorkCenters.map(wc => (
                                    <tr key={wc.id}>
                                        <td className="primary-cell">{wc.name}</td>
                                        <td>{wc.code}</td>
                                        <td className="muted-cell">{wc.tag}</td>
                                        <td className="muted-cell">{wc.alternative}</td>

                                        {/* Numeric columns */}
                                        <td className="num-column">{wc.costPerHour.toFixed(2)}</td>
                                        <td className="num-column">{wc.capacity}</td>
                                        <td className="num-column">{wc.efficiency}</td>
                                        <td className="num-column">{wc.oee.toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default WorkCenters;
