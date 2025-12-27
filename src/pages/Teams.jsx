import React, { useEffect, useState } from 'react';
import { supabase } from '../config/supabase';
import NavBar from '../components/common/NavBar';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import SearchBar from '../components/common/SearchBar';
import TeamForm from '../components/forms/TeamForm';
import { getTeams, createTeam } from '../services/dataService';
import './PageLayout.css';
import './Teams.css';

const Teams = () => {
    const [teams, setTeams] = useState([]);
    const [technicians, setTechnicians] = useState([]);
    const [selectedTeam, setSelectedTeam] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalType, setModalType] = useState('view'); // 'view' or 'create'
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);

    const loadData = async () => {
        try {
            const [teamsData, techData] = await Promise.all([
                getTeams(),
                supabase.from('technicians').select('*')
            ]);

            setTeams(teamsData || []);
            setTechnicians(techData.data || []);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();

        // Real-time updates
        const subscription = supabase
            .channel('teams-changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'teams' }, () => {
                loadData();
            })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'technicians' }, () => {
                loadData();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(subscription);
        };
    }, []);

    const getTeamMembers = (teamId) => {
        return technicians.filter(tech => tech.team_id === teamId);
    };

    const getTeamStats = (teamId) => {
        const members = getTeamMembers(teamId);
        const activeMembers = members.filter(m => m.status === 'Active').length;
        const avgWorkload = members.length > 0
            ? Math.round(members.reduce((sum, m) => sum + (m.workload_percentage || 0), 0) / members.length)
            : 0;
        return { totalMembers: members.length, activeMembers, avgWorkload };
    };

    const openNewTeamModal = () => {
        setModalType('create');
        setSelectedTeam(null);
        setIsModalOpen(true);
    };

    const viewTeamDetails = (team) => {
        setModalType('view');
        setSelectedTeam(team);
        setIsModalOpen(true);
    };

    const handleCreateTeam = async (teamData) => {
        try {
            await createTeam(teamData);
            setIsModalOpen(false);
            // Data auto-refreshes via Real-time subscription
        } catch (error) {
            alert('Error creating team: ' + error.message);
        }
    };

    // Filter teams based on search
    const filteredTeams = teams.filter(team =>
        team.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        team.description?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="page-layout">
            <NavBar />
            <div className="page-container" style={{ background: '#f1f5f9', borderRadius: '16px' }}>
                {/* Odoo-style Header */}
                <div className="page-header" style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: '20px'
                }}>
                    <div className="title-block">
                        <h1 className="page-title" style={{ fontSize: '22px', fontWeight: '500', color: '#0f172a', margin: 0 }}>
                            Teams
                        </h1>
                        <p style={{
                            marginTop: '4px',
                            fontSize: '14px',
                            color: '#64748b',
                            position: 'relative',
                            paddingLeft: '28px'
                        }}>
                            <span style={{
                                content: '⚙',
                                position: 'absolute',
                                left: 0,
                                top: '-2px',
                                fontSize: '20px',
                                opacity: 0.18,
                                color: '#1e3a8a'
                            }}>⚙</span>
                            Manage maintenance teams and their members
                        </p>
                    </div>

                    <Button
                        variant="primary"
                        onClick={openNewTeamModal}
                        style={{
                            background: '#1e3a8a',
                            color: 'white',
                            padding: '9px 16px',
                            borderRadius: '8px',
                            fontSize: '14px',
                            fontWeight: '500'
                        }}
                    >
                        New team
                    </Button>
                </div>

                {/* Search Toolbar */}
                <div className="table-toolbar" style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '12px'
                }}>
                    <SearchBar
                        placeholder="Search teams…"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{
                            width: '240px',
                            padding: '8px 12px',
                            borderRadius: '8px',
                            border: '1px solid #e2e8f0',
                            fontSize: '14px',
                            background: 'white'
                        }}
                    />
                    <span style={{ fontSize: '13px', color: '#64748b' }}>
                        {filteredTeams.length} team{filteredTeams.length !== 1 ? 's' : ''} • {technicians.length} technician{technicians.length !== 1 ? 's' : ''}
                    </span>
                </div>

                {loading ? (
                    <div className="loading-state">Loading teams...</div>
                ) : (
                    <>
                        {/* Odoo-style Table */}
                        <div className="table-surface" style={{
                            background: '#f8fafc',
                            borderRadius: '12px',
                            overflow: 'hidden',
                            border: '1px solid #e5e7eb',
                            marginBottom: '24px'
                        }}>
                            {filteredTeams.length === 0 ? (
                                <div style={{
                                    padding: '32px',
                                    textAlign: 'center',
                                    color: '#64748b',
                                    fontSize: '14px'
                                }}>
                                    No such team exists
                                </div>
                            ) : (
                                <table className="saas-table" style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
                                    <thead>
                                        <tr>
                                            <th style={{
                                                padding: '14px 18px',
                                                textAlign: 'left',
                                                fontSize: '13px',
                                                fontWeight: '500',
                                                color: '#64748b',
                                                background: '#f8fafc',
                                                borderBottom: '1px solid #e5e7eb'
                                            }}>Team name</th>
                                            <th style={{
                                                padding: '14px 18px',
                                                textAlign: 'left',
                                                fontSize: '13px',
                                                fontWeight: '500',
                                                color: '#64748b',
                                                background: '#f8fafc',
                                                borderBottom: '1px solid #e5e7eb'
                                            }}>Team members</th>
                                            <th style={{
                                                padding: '14px 18px',
                                                textAlign: 'left',
                                                fontSize: '13px',
                                                fontWeight: '500',
                                                color: '#64748b',
                                                background: '#f8fafc',
                                                borderBottom: '1px solid #e5e7eb'
                                            }}>Lead</th>
                                            <th style={{
                                                padding: '14px 18px',
                                                textAlign: 'center',
                                                fontSize: '13px',
                                                fontWeight: '500',
                                                color: '#64748b',
                                                background: '#f8fafc',
                                                borderBottom: '1px solid #e5e7eb'
                                            }}>Avg Workload</th>
                                            <th style={{
                                                padding: '14px 18px',
                                                textAlign: 'center',
                                                fontSize: '13px',
                                                fontWeight: '500',
                                                color: '#64748b',
                                                background: '#f8fafc',
                                                borderBottom: '1px solid #e5e7eb'
                                            }}>Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {filteredTeams.map(team => {
                                            const stats = getTeamStats(team.id);
                                            const members = getTeamMembers(team.id);
                                            return (
                                                <tr key={team.id} style={{
                                                    transition: 'background 0.15s ease',
                                                    cursor: 'pointer'
                                                }}
                                                    onMouseEnter={(e) => e.currentTarget.style.background = '#f1f5f9'}
                                                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                                    onClick={() => viewTeamDetails(team)}>
                                                    <td style={{
                                                        padding: '16px 18px',
                                                        fontSize: '14px',
                                                        borderBottom: '1px solid #f1f5f9',
                                                        fontWeight: '500',
                                                        color: '#0f172a'
                                                    }}>{team.name}</td>
                                                    <td style={{
                                                        padding: '16px 18px',
                                                        fontSize: '14px',
                                                        borderBottom: '1px solid #f1f5f9'
                                                    }}>
                                                        {members.length > 0
                                                            ? members.map(m => m.name).join(', ')
                                                            : <span style={{ color: '#64748b' }}>No members</span>
                                                        }
                                                    </td>
                                                    <td style={{
                                                        padding: '16px 18px',
                                                        fontSize: '14px',
                                                        borderBottom: '1px solid #f1f5f9',
                                                        color: '#64748b'
                                                    }}>
                                                        {team.lead_technician || '-'}
                                                    </td>
                                                    <td style={{
                                                        padding: '16px 18px',
                                                        fontSize: '14px',
                                                        borderBottom: '1px solid #f1f5f9',
                                                        textAlign: 'center',
                                                        fontVariantNumeric: 'tabular-nums'
                                                    }}>
                                                        {stats.avgWorkload}%
                                                    </td>
                                                    <td style={{
                                                        padding: '16px 18px',
                                                        fontSize: '14px',
                                                        borderBottom: '1px solid #f1f5f9',
                                                        textAlign: 'center'
                                                    }}>
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                viewTeamDetails(team);
                                                            }}
                                                            style={{
                                                                padding: '6px 12px',
                                                                background: '#1e3a8a',
                                                                color: 'white',
                                                                border: 'none',
                                                                borderRadius: '6px',
                                                                fontSize: '13px',
                                                                cursor: 'pointer'
                                                            }}
                                                        >
                                                            View
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            )}
                        </div>

                        {/* All Technicians List */}
                        <div style={{
                            background: 'white',
                            borderRadius: '12px',
                            padding: '24px',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                        }}>
                            <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', color: '#111827' }}>
                                All Technicians
                            </h2>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {technicians.map(tech => {
                                    const team = teams.find(t => t.id === tech.team_id);
                                    return (
                                        <div key={tech.id} style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            padding: '16px',
                                            background: '#f9fafb',
                                            borderRadius: '8px'
                                        }}>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ fontWeight: '600', color: '#111827', marginBottom: '4px' }}>
                                                    {tech.name}
                                                </div>
                                                <div style={{ fontSize: '14px', color: '#6b7280' }}>
                                                    {tech.specialization || 'General Maintenance'} • {team?.name || 'No Team'}
                                                </div>
                                            </div>
                                            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                                <div style={{
                                                    padding: '6px 12px',
                                                    background: tech.status === 'Active' ? '#d1fae5' : '#fee2e2',
                                                    color: tech.status === 'Active' ? '#065f46' : '#991b1b',
                                                    borderRadius: '6px',
                                                    fontSize: '12px',
                                                    fontWeight: '600'
                                                }}>
                                                    {tech.status || 'Active'}
                                                </div>
                                                <div style={{
                                                    padding: '6px 12px',
                                                    background: '#eff6ff',
                                                    color: '#1e40af',
                                                    borderRadius: '6px',
                                                    fontSize: '14px',
                                                    fontWeight: '600'
                                                }}>
                                                    {tech.workload_percentage || 0}% Load
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                                {technicians.length === 0 && (
                                    <div style={{ textAlign: 'center', padding: '24px', color: '#6b7280' }}>
                                        No technicians found
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Team Modal - Create or View */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setSelectedTeam(null);
                    setModalType('view');
                }}
                title={modalType === 'create' ? 'New Team' : selectedTeam?.name}
                maxWidth="600px"
            >
                {modalType === 'create' ? (
                    <TeamForm
                        onSubmit={handleCreateTeam}
                        onCancel={() => {
                            setIsModalOpen(false);
                            setModalType('view');
                        }}
                    />
                ) : selectedTeam && (
                    <div style={{ padding: '8px' }}>
                        <p style={{ color: '#6b7280', marginBottom: '24px', fontSize: '14px' }}>
                            {selectedTeam.description || 'No description available'}
                        </p>

                        {selectedTeam.lead_technician && (
                            <div style={{ marginBottom: '24px' }}>
                                <strong>Team Lead:</strong> {selectedTeam.lead_technician}
                            </div>
                        )}

                        <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', color: '#111827' }}>
                            Team Members ({getTeamMembers(selectedTeam.id).length})
                        </h3>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {getTeamMembers(selectedTeam.id).map(tech => (
                                <div key={tech.id} style={{
                                    padding: '16px',
                                    background: '#f9fafb',
                                    borderRadius: '8px',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                }}>
                                    <div>
                                        <div style={{ fontWeight: '600', color: '#111827', marginBottom: '4px' }}>
                                            {tech.name}
                                        </div>
                                        <div style={{ fontSize: '14px', color: '#6b7280' }}>
                                            {tech.specialization || 'General Maintenance'}
                                        </div>
                                        {tech.email && (
                                            <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>
                                                📧 {tech.email}
                                            </div>
                                        )}
                                        {tech.phone && (
                                            <div style={{ fontSize: '12px', color: '#6b7280' }}>
                                                📞 {tech.phone}
                                            </div>
                                        )}
                                    </div>
                                    <div style={{ display: 'flex', gap: '8px', flexDirection: 'column', alignItems: 'flex-end' }}>
                                        <span style={{
                                            padding: '4px 12px',
                                            background: tech.status === 'Active' ? '#d1fae5' : '#fee2e2',
                                            color: tech.status === 'Active' ? '#065f46' : '#991b1b',
                                            borderRadius: '12px',
                                            fontSize: '12px',
                                            fontWeight: '600'
                                        }}>
                                            {tech.status || 'Active'}
                                        </span>
                                        <span style={{
                                            padding: '4px 12px',
                                            background: '#eff6ff',
                                            color: '#1e40af',
                                            borderRadius: '12px',
                                            fontSize: '12px',
                                            fontWeight: '600'
                                        }}>
                                            {tech.workload_percentage || 0}% Workload
                                        </span>
                                    </div>
                                </div>
                            ))}

                            {getTeamMembers(selectedTeam.id).length === 0 && (
                                <div style={{
                                    textAlign: 'center',
                                    padding: '24px',
                                    color: '#6b7280',
                                    background: '#f9fafb',
                                    borderRadius: '8px'
                                }}>
                                    No team members assigned
                                </div>
                            )}
                        </div>

                        <div style={{ marginTop: '24px', textAlign: 'right' }}>
                            <Button variant="secondary" onClick={() => {
                                setIsModalOpen(false);
                                setSelectedTeam(null);
                            }}>
                                Close
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default Teams;
