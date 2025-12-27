import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';

const Home = () => {
    const navigate = useNavigate();

    return (
        <div className="home-page">
            <nav className="home-nav">
                <div className="nav-content">
                    <div className="logo-section">
                        <span className="logo-icon">⚙️</span>
                        <span className="logo-text">GearGuard</span>
                    </div>
                    <div className="nav-buttons">
                        <button className="btn-nav-login" onClick={() => navigate('/login')}>
                            Login
                        </button>
                        <button className="btn-nav-signup" onClick={() => navigate('/signup')}>
                            Sign Up
                        </button>
                    </div>
                </div>
            </nav>

            <section className="hero-section">
                <div className="hero-content">
                    <h1 className="hero-title">
                        <span className="gradient-text">GearGuard</span>
                    </h1>
                    <p className="hero-subtitle">
                        Your Complete Maintenance Management Solution
                    </p>
                    <p className="hero-description">
                        Streamline equipment tracking, schedule maintenance, manage teams, and ensure optimal performance with intelligent analytics.
                    </p>
                    <div className="hero-buttons">
                        <button className="btn-primary-large" onClick={() => navigate('/signup')}>
                            Get Started Free
                        </button>
                        <button className="btn-secondary-large" onClick={() => navigate('/login')}>
                            Sign In
                        </button>
                    </div>
                </div>

                <div className="hero-visual">
                    <div className="floating-card card-1">
                        <div className="card-icon">📊</div>
                        <div className="card-content">
                            <div className="card-title">Real-time Analytics</div>
                            <div className="card-value">98% Uptime</div>
                        </div>
                    </div>
                    <div className="floating-card card-2">
                        <div className="card-icon">🔧</div>
                        <div className="card-content">
                            <div className="card-title">Active Requests</div>
                            <div className="card-value">24 Tasks</div>
                        </div>
                    </div>
                    <div className="floating-card card-3">
                        <div className="card-icon">👥</div>
                        <div className="card-content">
                            <div className="card-title">Team Members</div>
                            <div className="card-value">12 Online</div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="features-section">
                <div className="features-grid">
                    <div className="feature-card">
                        <div className="feature-icon">🏭</div>
                        <h3>Equipment Management</h3>
                        <p>Track all your equipment with detailed health monitoring and maintenance history</p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-icon">📅</div>
                        <h3>Smart Scheduling</h3>
                        <p>Automated maintenance scheduling with calendar integration and reminders</p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-icon">👨‍🔧</div>
                        <h3>Team Coordination</h3>
                        <p>Manage technicians, assign tasks, and monitor workload distribution</p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-icon">📈</div>
                        <h3>Detailed Reports</h3>
                        <p>Comprehensive analytics and insights to optimize your maintenance operations</p>
                    </div>
                </div>
            </section>

            <footer className="home-footer">
                <p>&copy; 2025 GearGuard. All rights reserved.</p>
            </footer>
        </div>
    );
};

export default Home;
