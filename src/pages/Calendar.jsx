import React, { useState, useEffect } from 'react';
import { supabase } from '../config/supabase';
import NavBar from '../components/common/NavBar';
import Button from '../components/common/Button';
import './PageLayout.css';
import './Dashboard.css';

const Calendar = () => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [scheduleEvents, setScheduleEvents] = useState([]);
    const [selectedDate, setSelectedDate] = useState(null);
    const [loading, setLoading] = useState(true);

    const loadSchedule = async () => {
        try {
            // Load maintenance requests that are scheduled
            const { data, error } = await supabase
                .from('maintenance_requests')
                .select(`
                    *,
                    equipment:equipment_id(name),
                    technician:technician_id(name)
                `)
                .not('scheduled_date', 'is', null)
                .order('scheduled_date', { ascending: true });

            if (error) throw error;
            setScheduleEvents(data || []);
        } catch (error) {
            console.error('Error loading schedule:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadSchedule();

        const subscription = supabase
            .channel('calendar-changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'maintenance_requests' }, () => {
                loadSchedule();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(subscription);
        };
    }, []);

    const getDaysInMonth = (date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDayOfWeek = firstDay.getDay();

        return { daysInMonth, startingDayOfWeek, year, month };
    };

    // Helper function to format local date as YYYY-MM-DD without timezone conversion
    const formatLocalDate = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const getEventsForDate = (date) => {
        const dateStr = formatLocalDate(date);
        return scheduleEvents.filter(event => {
            // Extract date part from ISO string (e.g., "2025-12-27T00:00:00+00:00" -> "2025-12-27")
            const eventDateStr = event.scheduled_date ? event.scheduled_date.split('T')[0] : '';
            return eventDateStr === dateStr;
        });
    };

    const { daysInMonth, startingDayOfWeek, year, month } = getDaysInMonth(currentDate);

    const previousMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
    };

    const nextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
    };

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const today = new Date();
    const isToday = (day) => {
        return day === today.getDate() &&
            month === today.getMonth() &&
            year === today.getFullYear();
    };

    return (
        <div className="page-layout">
            <NavBar />
            <div className="page-container">
                <div className="dashboard-header" style={{ marginBottom: '24px' }}>
                    <h1 className="page-title">Maintenance Calendar</h1>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <Button variant="secondary" onClick={previousMonth}>← Previous</Button>
                        <Button variant="primary" onClick={() => setCurrentDate(new Date())}>Today</Button>
                        <Button variant="secondary" onClick={nextMonth}>Next →</Button>
                    </div>
                </div>

                <div style={{
                    background: 'white',
                    borderRadius: '12px',
                    padding: '24px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                }}>
                    <h2 style={{
                        textAlign: 'center',
                        fontSize: '24px',
                        fontWeight: '600',
                        marginBottom: '24px',
                        color: '#111827'
                    }}>
                        {monthNames[month]} {year}
                    </h2>

                    {/* Calendar Grid */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(7, 1fr)',
                        gap: '8px'
                    }}>
                        {/* Day headers */}
                        {dayNames.map(day => (
                            <div key={day} style={{
                                padding: '12px',
                                textAlign: 'center',
                                fontWeight: '600',
                                color: '#6b7280',
                                fontSize: '14px'
                            }}>
                                {day}
                            </div>
                        ))}

                        {/* Empty cells for days before month starts */}
                        {[...Array(startingDayOfWeek)].map((_, index) => (
                            <div key={`empty-${index}`} style={{
                                minHeight: '100px',
                                padding: '8px',
                                background: '#f9fafb',
                                borderRadius: '8px'
                            }} />
                        ))}

                        {/* Calendar days */}
                        {[...Array(daysInMonth)].map((_, index) => {
                            const day = index + 1;
                            const date = new Date(year, month, day);
                            const events = getEventsForDate(date);
                            const isTodayDate = isToday(day);

                            return (
                                <div
                                    key={day}
                                    onClick={() => setSelectedDate(date)}
                                    style={{
                                        minHeight: '100px',
                                        padding: '8px',
                                        background: isTodayDate ? '#eff6ff' : 'white',
                                        border: isTodayDate ? '2px solid #3b82f6' : '1px solid #e5e7eb',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s',
                                        position: 'relative'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.transform = 'scale(1.02)';
                                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.transform = 'scale(1)';
                                        e.currentTarget.style.boxShadow = 'none';
                                    }}
                                >
                                    <div style={{
                                        fontWeight: isTodayDate ? '700' : '500',
                                        color: isTodayDate ? '#3b82f6' : '#111827',
                                        marginBottom: '8px',
                                        fontSize: '16px'
                                    }}>
                                        {day}
                                    </div>

                                    {/* Events for this day */}
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                        {events.slice(0, 3).map(event => (
                                            <div
                                                key={event.id}
                                                style={{
                                                    padding: '4px 6px',
                                                    background: event.priority === 'Critical' ? '#fee2e2' :
                                                        event.priority === 'High' ? '#fef3c7' :
                                                            '#dbeafe',
                                                    color: event.priority === 'Critical' ? '#991b1b' :
                                                        event.priority === 'High' ? '#92400e' :
                                                            '#1e40af',
                                                    borderRadius: '4px',
                                                    fontSize: '11px',
                                                    fontWeight: '500',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap'
                                                }}
                                                title={event.subject}
                                            >
                                                {event.subject}
                                            </div>
                                        ))}
                                        {events.length > 3 && (
                                            <div style={{
                                                fontSize: '11px',
                                                color: '#6b7280',
                                                fontWeight: '500'
                                            }}>
                                                +{events.length - 3} more
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Selected Date Details */}
                {selectedDate && (
                    <div style={{
                        marginTop: '24px',
                        background: 'white',
                        borderRadius: '12px',
                        padding: '24px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#111827', margin: 0 }}>
                                Scheduled for {selectedDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                            </h3>
                            <button
                                onClick={() => setSelectedDate(null)}
                                style={{
                                    padding: '8px 16px',
                                    border: 'none',
                                    borderRadius: '6px',
                                    background: '#f3f4f6',
                                    cursor: 'pointer',
                                    fontWeight: '500'
                                }}
                            >
                                Close
                            </button>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {getEventsForDate(selectedDate).map(event => (
                                <div key={event.id} style={{
                                    padding: '16px',
                                    background: '#f9fafb',
                                    borderRadius: '8px',
                                    borderLeft: `4px solid ${event.priority === 'Critical' ? '#ef4444' :
                                        event.priority === 'High' ? '#f59e0b' :
                                            '#3b82f6'
                                        }`
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                        <h4 style={{ margin: 0, fontSize: '16px', fontWeight: '600', color: '#111827' }}>
                                            {event.subject}
                                        </h4>
                                        <span style={{
                                            padding: '4px 12px',
                                            borderRadius: '12px',
                                            background: event.priority === 'Critical' ? '#fee2e2' :
                                                event.priority === 'High' ? '#fef3c7' : '#dbeafe',
                                            color: event.priority === 'Critical' ? '#991b1b' :
                                                event.priority === 'High' ? '#92400e' : '#1e40af',
                                            fontSize: '12px',
                                            fontWeight: '600'
                                        }}>
                                            {event.priority}
                                        </span>
                                    </div>
                                    <p style={{ margin: '0 0 8px 0', color: '#6b7280', fontSize: '14px' }}>
                                        {event.description || 'No description'}
                                    </p>
                                    <div style={{ fontSize: '14px', color: '#6b7280' }}>
                                        <div><strong>Equipment:</strong> {event.equipment?.name || 'N/A'}</div>
                                        <div><strong>Technician:</strong> {event.technician?.name || 'Unassigned'}</div>
                                        <div><strong>Duration:</strong> {event.duration_hours || 'N/A'} hours</div>
                                        <div><strong>Status:</strong> {event.stage}</div>
                                    </div>
                                </div>
                            ))}

                            {getEventsForDate(selectedDate).length === 0 && (
                                <div style={{ textAlign: 'center', padding: '24px', color: '#6b7280' }}>
                                    No maintenance scheduled for this date
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Upcoming Schedule */}
                <div style={{
                    marginTop: '24px',
                    background: 'white',
                    borderRadius: '12px',
                    padding: '24px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                }}>
                    <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#111827', marginBottom: '16px' }}>
                        Upcoming Maintenance
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {scheduleEvents
                            .filter(e => {
                                // Compare dates without time component
                                const eventDate = new Date(e.scheduled_date);
                                const today = new Date();
                                today.setHours(0, 0, 0, 0);
                                eventDate.setHours(0, 0, 0, 0);
                                return eventDate >= today;
                            })
                            .slice(0, 5)
                            .map(event => (
                                <div key={event.id} style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '12px',
                                    background: '#f9fafb',
                                    borderRadius: '8px'
                                }}>
                                    <div>
                                        <div style={{ fontWeight: '600', color: '#111827' }}>{event.subject}</div>
                                        <div style={{ fontSize: '14px', color: '#6b7280' }}>
                                            {event.equipment?.name} • {event.technician?.name || 'Unassigned'}
                                        </div>
                                    </div>
                                    <div style={{
                                        padding: '6px 12px',
                                        background: '#eff6ff',
                                        color: '#1e40af',
                                        borderRadius: '6px',
                                        fontSize: '14px',
                                        fontWeight: '500'
                                    }}>
                                        {new Date(event.scheduled_date).toLocaleDateString()}
                                    </div>
                                </div>
                            ))}

                        {scheduleEvents.filter(e => {
                            const eventDate = new Date(e.scheduled_date);
                            const today = new Date();
                            today.setHours(0, 0, 0, 0);
                            eventDate.setHours(0, 0, 0, 0);
                            return eventDate >= today;
                        }).length === 0 && (
                                <div style={{ textAlign: 'center', padding: '24px', color: '#6b7280' }}>
                                    No upcoming maintenance scheduled
                                </div>
                            )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Calendar;
