import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../../config/supabase';
import './NavBar.css';

const NavBar = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/');
    };

    const navItems = [
        { path: '/dashboard', label: 'Dashboard', icon: '📊' },
        { path: '/maintenance', label: 'Maintenance', icon: '🔧' },
        { path: '/calendar', label: 'Calendar', icon: '📅' },
        { path: '/equipment', label: 'Equipment', icon: '🏭' },
        { path: '/work-centers', label: 'Work Centers', icon: '⚙️' },
        { path: '/reporting', label: 'Reporting', icon: '📈' },
        { path: '/teams', label: 'Teams', icon: '👥' },
    ];

    return (
        <nav className="navbar">
            <div className="navbar-brand">
                <span className="brand-icon">⚙️</span>
                <span className="brand-name">GearGuard</span>
            </div>
            <div className="nav-links">
                {navItems.map((item) => (
                    <Link
                        key={item.path}
                        to={item.path}
                        className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
                    >
                        {item.icon} {item.label}
                    </Link>
                ))}
                <button
                    onClick={handleLogout}
                    className="nav-link logout-btn"
                    style={{
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontFamily: 'inherit',
                        padding: '8px 16px'
                    }}
                >
                    🚪 Logout
                </button>
            </div>
        </nav>
    );
};

export default NavBar;
