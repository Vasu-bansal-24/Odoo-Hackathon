import React, { useState, useEffect } from 'react';
import { supabase } from '../config/supabase';
import NavBar from '../components/common/NavBar';
import CircularProgress from '../components/CircularProgress';
import './PageLayout.css';
import './Dashboard.css';

const Reporting = () => {
    const [analytics, setAnalytics] = useState({
        totalRequests: 0,
        completedRequests: 0,
        inProgressRequests: 0,
        pendingRequests: 0,
        totalEquipment: 0,
        activeEquipment: 0,
        maintenanceEquipment: 0,
        criticalEquipment: 0,
        averageHealth: 0,
        techniciansCount: 0,
        teamsCount: 0,
        completionRate: 0
    });
    const [recentActivity, setRecentActivity] = useState([]);
    const [equipmentByCategory, setEquipmentByCategory] = useState([]);
    const [requestsByPriority, setRequestsByPriority] = useState([]);
    const [loading, setLoading] = useState(true);

    const loadAnalytics = async () => {
        try {
            // Fetch all data in parallel
            const [
                equipmentRes,
                requestsRes,
                techniciansRes,
                teamsRes
            ] = await Promise.all([
                supabase.from('equipment').select('*'),
                supabase.from('maintenance_requests').select('*'),
                supabase.from('technicians').select('*'),
                supabase.from('teams').select('*')
            ]);

            const equipment = equipmentRes.data || [];
            const requests = requestsRes.data || [];
            const technicians = techniciansRes.data || [];
            const teams = teamsRes.data || [];

            // Calculate metrics
            const totalRequests = requests.length;
            const completedRequests = requests.filter(r => r.stage === 'Completed').length;
            const inProgressRequests = requests.filter(r => r.stage === 'In Progress').length;
            const pendingRequests = requests.filter(r => r.stage === 'New Request' || r.stage === 'Pending').length;

            const totalEquipment = equipment.length;
            const activeEquipment = equipment.filter(e => e.status === 'Active').length;
            const maintenanceEquipment = equipment.filter(e => e.status === 'Maintenance').length;
            const criticalEquipment = equipment.filter(e => e.status === 'Critical' || (e.health_percentage && e.health_percentage < 30)).length;

            const totalHealth = equipment.reduce((sum, e) => sum + (e.health_percentage || 100), 0);
            const averageHealth = totalEquipment > 0 ? Math.round(totalHealth / totalEquipment) : 0;

            const completionRate = totalRequests > 0 ? Math.round((completedRequests / totalRequests) * 100) : 0;

            // Equipment by category
            const categoryCount = {};
            equipment.forEach(e => {
                categoryCount[e.category] = (categoryCount[e.category] || 0) + 1;
            });
            const eqByCategory = Object.entries(categoryCount).map(([category, count]) => ({ category, count }));

            // Requests by priority
            const priorityCount = {};
            requests.forEach(r => {
                priorityCount[r.priority] = (priorityCount[r.priority] || 0) + 1;
            });
            const reqByPriority = Object.entries(priorityCount).map(([priority, count]) => ({ priority, count }));

            // Recent activity (latest 5 requests)
            const recent = requests
                .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
                .slice(0, 5);

            setAnalytics({
                totalRequests,
                completedRequests,
                inProgressRequests,
                pendingRequests,
                totalEquipment,
                activeEquipment,
                maintenanceEquipment,
                criticalEquipment,
                averageHealth,
                techniciansCount: technicians.length,
                teamsCount: teams.length,
                completionRate
            });

            setRecentActivity(recent);
            setEquipmentByCategory(eqByCategory);
            setRequestsByPriority(reqByPriority);
        } catch (error) {
            console.error('Error loading analytics:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAnalytics();

        // Real-time updates
        const subscription = supabase
            .channel('reporting-changes')
            .on('postgres_changes', { event: '*', schema: 'public' }, () => {
                loadAnalytics();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(subscription);
        };
    }, []);

    const StatCard = ({ title, value, subtitle, icon, color }) => (
        <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            borderLeft: `4px solid ${color}`
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div>
                    <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>{title}</div>
                    <div style={{ fontSize: '32px', fontWeight: '700', color: '#111827', marginBottom: '4px' }}>
                        {value}
                    </div>
                    {subtitle && (
                        <div style={{ fontSize: '12px', color: '#6b7280' }}>{subtitle}</div>
                    )}
                </div>
                <div style={{ fontSize: '32px' }}>{icon}</div>
            </div>
        </div>
    );

    return (
        <div className="page-layout">
            <NavBar />
            <div className="page-container">
                <div className="dashboard-header" style={{ marginBottom: '24px' }}>
                    <h1 className="page-title">Analytics & Reporting</h1>
                    <div style={{ fontSize: '14px', color: '#6b7280' }}>
                        Real-time data insights • Updated: {new Date().toLocaleString()}
                    </div>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '40px' }}>Loading analytics...</div>
                ) : (
                    <>
                        {/* Overview Stats */}
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                            gap: '20px',
                            marginBottom: '24px'
                        }}>
                            <StatCard
                                title="Total Requests"
                                value={analytics.totalRequests}
                                subtitle={`${analytics.completionRate}% completion rate`}
                                icon="📋"
                                color="#3b82f6"
                            />
                            <StatCard
                                title="Completed"
                                value={analytics.completedRequests}
                                subtitle="Successfully finished"
                                icon="✅"
                                color="#10b981"
                            />
                            <StatCard
                                title="In Progress"
                                value={analytics.inProgressRequests}
                                subtitle="Currently active"
                                icon="⚙️"
                                color="#f59e0b"
                            />
                            <StatCard
                                title="Pending"
                                value={analytics.pendingRequests}
                                subtitle="Awaiting action"
                                icon="⏳"
                                color="#6b7280"
                            />
                        </div>

                        {/* Equipment & Team Stats */}
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                            gap: '20px',
                            marginBottom: '24px'
                        }}>
                            <StatCard
                                title="Total Equipment"
                                value={analytics.totalEquipment}
                                subtitle={`${analytics.activeEquipment} active`}
                                icon="🔧"
                                color="#8b5cf6"
                            />
                            <StatCard
                                title="Critical Equipment"
                                value={analytics.criticalEquipment}
                                subtitle="Needs attention"
                                icon="⚠️"
                                color="#ef4444"
                            />
                            <StatCard
                                title="Technicians"
                                value={analytics.techniciansCount}
                                subtitle={`${analytics.teamsCount} teams`}
                                icon="👥"
                                color="#06b6d4"
                            />
                            <div style={{
                                background: 'white',
                                borderRadius: '12px',
                                padding: '24px',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                borderLeft: '4px solid #10b981'
                            }}>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '12px' }}>
                                        Average Health
                                    </div>
                                    <CircularProgress
                                        value={analytics.averageHealth}
                                        size={100}
                                        label="Health"
                                        color={analytics.averageHealth >= 70 ? '#10b981' : analytics.averageHealth >= 40 ? '#f59e0b' : '#ef4444'}
                                    />
                                </div>
                            </div>
                        </div>

                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
                            gap: '20px',
                            marginBottom: '24px'
                        }}>
                            {/* Equipment by Category */}
                            <div style={{
                                background: 'white',
                                borderRadius: '12px',
                                padding: '24px',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                            }}>
                                <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', color: '#111827' }}>
                                    Equipment by Category
                                </h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {equipmentByCategory.map((item, index) => {
                                        const percentage = (item.count / analytics.totalEquipment) * 100;
                                        const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4'];
                                        return (
                                            <div key={item.category}>
                                                <div style={{
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    marginBottom: '4px',
                                                    fontSize: '14px'
                                                }}>
                                                    <span style={{ fontWeight: '500' }}>{item.category}</span>
                                                    <span style={{ color: '#6b7280' }}>{item.count} ({Math.round(percentage)}%)</span>
                                                </div>
                                                <div style={{
                                                    height: '8px',
                                                    background: '#f3f4f6',
                                                    borderRadius: '4px',
                                                    overflow: 'hidden'
                                                }}>
                                                    <div style={{
                                                        height: '100%',
                                                        width: `${percentage}%`,
                                                        background: colors[index % colors.length],
                                                        transition: 'width 0.5s ease'
                                                    }} />
                                                </div>
                                            </div>
                                        );
                                    })}
                                    {equipmentByCategory.length === 0 && (
                                        <div style={{ textAlign: 'center', padding: '20px', color: '#6b7280' }}>
                                            No equipment data available
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Requests by Priority */}
                            <div style={{
                                background: 'white',
                                borderRadius: '12px',
                                padding: '24px',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                            }}>
                                <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', color: '#111827' }}>
                                    Requests by Priority
                                </h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {requestsByPriority.map(item => {
                                        const percentage = (item.count / analytics.totalRequests) * 100;
                                        const priorityColors = {
                                            'Critical': '#ef4444',
                                            'High': '#f59e0b',
                                            'Normal': '#3b82f6',
                                            'Low': '#6b7280'
                                        };
                                        return (
                                            <div key={item.priority}>
                                                <div style={{
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    marginBottom: '4px',
                                                    fontSize: '14px'
                                                }}>
                                                    <span style={{ fontWeight: '500' }}>{item.priority}</span>
                                                    <span style={{ color: '#6b7280' }}>{item.count} ({Math.round(percentage)}%)</span>
                                                </div>
                                                <div style={{
                                                    height: '8px',
                                                    background: '#f3f4f6',
                                                    borderRadius: '4px',
                                                    overflow: 'hidden'
                                                }}>
                                                    <div style={{
                                                        height: '100%',
                                                        width: `${percentage}%`,
                                                        background: priorityColors[item.priority] || '#3b82f6',
                                                        transition: 'width 0.5s ease'
                                                    }} />
                                                </div>
                                            </div>
                                        );
                                    })}
                                    {requestsByPriority.length === 0 && (
                                        <div style={{ textAlign: 'center', padding: '20px', color: '#6b7280' }}>
                                            No request data available
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Recent Activity */}
                        <div style={{
                            background: 'white',
                            borderRadius: '12px',
                            padding: '24px',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                        }}>
                            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', color: '#111827' }}>
                                Recent Activity
                            </h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {recentActivity.map(activity => (
                                    <div key={activity.id} style={{
                                        padding: '16px',
                                        background: '#f9fafb',
                                        borderRadius: '8px',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center'
                                    }}>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontWeight: '600', color: '#111827', marginBottom: '4px' }}>
                                                {activity.subject}
                                            </div>
                                            <div style={{ fontSize: '14px', color: '#6b7280' }}>
                                                {new Date(activity.created_at).toLocaleString()}
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <span style={{
                                                padding: '4px 12px',
                                                borderRadius: '12px',
                                                background: activity.priority === 'Critical' ? '#fee2e2' :
                                                           activity.priority === 'High' ? '#fef3c7' :
                                                           '#dbeafe',
                                                color: activity.priority === 'Critical' ? '#991b1b' :
                                                       activity.priority === 'High' ? '#92400e' :
                                                       '#1e40af',
                                                fontSize: '12px',
                                                fontWeight: '600'
                                            }}>
                                                {activity.priority}
                                            </span>
                                            <span style={{
                                                padding: '4px 12px',
                                                borderRadius: '12px',
                                                background: activity.stage === 'Completed' ? '#d1fae5' :
                                                           activity.stage === 'In Progress' ? '#fef3c7' :
                                                           '#e5e7eb',
                                                color: activity.stage === 'Completed' ? '#065f46' :
                                                       activity.stage === 'In Progress' ? '#92400e' :
                                                       '#374151',
                                                fontSize: '12px',
                                                fontWeight: '600'
                                            }}>
                                                {activity.stage}
                                            </span>
                                        </div>
                                    </div>
                                ))}

                                {recentActivity.length === 0 && (
                                    <div style={{ textAlign: 'center', padding: '24px', color: '#6b7280' }}>
                                        No recent activity
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default Reporting;
