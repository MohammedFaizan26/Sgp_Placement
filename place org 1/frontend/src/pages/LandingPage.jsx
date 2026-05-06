import React from 'react';
import { Link } from 'react-router-dom';
import CompanyTicker from '../components/CompanyTicker';
import campusPlacement from "../assets/campus-placement.png";
import {
    ArrowRight,
    GraduationCap,
    Users,
    Building2,
    Award,
    CheckCircle2,
    LayoutDashboard,
    UploadCloud,
    TrendingUp,
    Facebook,
    Twitter,
    Linkedin,
    Instagram
} from 'lucide-react';

const LandingPage = () => {
    return (
        <div className="landing-page navbar-offset">
            <CompanyTicker />
            {/* Hero Section */}
            <section className="hero">
                <div className="container hero-grid">
                    <div className="hero-content">
                        <h1>
                            Empowering Your <br />
                            <span>Future at SGP</span>
                        </h1>
                        <p>
                            Welcome to the official Placement Portal of Sanjay Gandhi Polytechnic.
                            Bridging the gap between talented students and top industrialists to kickstart your dream career.
                        </p>
                        <div className="hero-btns">
                            <Link to="/register" className="btn btn-primary">
                                Get Started <ArrowRight size={20} className="ml-2" />
                            </Link>
                            <Link to="/login" className="btn btn-secondary">
                                Student Login
                            </Link>
                        </div>
                    </div>


                    <div className="hero-image">
                        <img
                            src={campusPlacement}
                            alt="Sanjay Gandhi Polytechnic Campus Placements"
                            className="hero-img-bg"
                        />
                    </div>

                </div>
            </section>

            {/* Statistics Section */}
            <section className="section-padding">
                <div className="container">
                    <h2 className="section-title">Success in Numbers</h2>
                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-icon"><GraduationCap size={48} /></div>
                            <div className="stat-number">1500+</div>
                            <div className="stat-label">Students Placed</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon"><Building2 size={48} /></div>
                            <div className="stat-number">200+</div>
                            <div className="stat-label">Partner Companies</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon"><TrendingUp size={48} /></div>
                            <div className="stat-number">50+</div>
                            <div className="stat-label">Yearly Recruitment</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon"><Award size={48} /></div>
                            <div className="stat-number">95%</div>
                            <div className="stat-label">Placement Rate</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="section-padding bg-gray-light">
                <div className="container">
                    <h2 className="section-title">Our Platform Features</h2>
                    <div className="features-grid">
                        <div className="feature-box">
                            <div className="feature-icon"><CheckCircle2 /></div>
                            <h3>Easy Registration</h3>
                            <p>One-click student sign up and profile completion to join our placement database.</p>

                        </div>
                        <div className="feature-box">
                            <div className="feature-icon"><LayoutDashboard /></div>
                            <h3>Recruiter Dashboard</h3>
                            <p>Advanced tools for recruiters to filter talent and post job opportunities directly.</p>

                        </div>
                        <div className="feature-box">
                            <div className="feature-icon"><Users /></div>
                            <h3>Placement Updates</h3>
                            <p>Real-time notifications about upcoming drives, interviews, and selection results.</p>

                        </div>
                        <div className="feature-box">
                            <div className="feature-icon"><UploadCloud /></div>
                            <h3>Resume Management</h3>
                            <p>Seamlessly upload, update, and track your resume performance with top companies.</p>

                        </div>
                    </div>
                </div>
            </section>



            {/* CTA Section */}
            <section className="section-padding">
                <div className="container">
                    <div className="cta-section">
                        <h2>Ready to Start Your Career Journey?</h2>
                        <Link to="/register" className="btn btn-secondary btn-lg" style={{ padding: '1.2rem 3rem', fontSize: '1.2rem' }}>
                            Register Now
                        </Link>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="footer">
                <div className="container">
                    <div className="footer-grid">
                        <div>
                            <div className="logo footer-logo">
                                <GraduationCap size={32} />
                                <span>Sanjay Gandhi Polytechnic</span>
                            </div>
                            <p>Empowering students through technical excellence and industry-leading placement opportunities since 1992.</p>
                        </div>
                        <div className="footer-links">
                            <h4>Quick Links</h4>
                            <ul>
                                <li><Link to="/">Home</Link></li>
                                <li><Link to="/about">About Us</Link></li>
                                <li><a href="#" onClick={(e) => e.preventDefault()}>Placements</a></li>
                                <li><Link to="/contact">Contact Us</Link></li>
                            </ul>
                        </div>
                        <div className="footer-links">
                            <h4>Resources</h4>
                            <ul>
                                <li><Link to="/login">Student Portal</Link></li>
                                <li><Link to="/login">Recruiter Portal</Link></li>
                                <li><Link to="/login">Resume Tips</Link></li>
                                <li><Link to="/login">Privacy Policy</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h4>Connect With Us</h4>
                            <div className="social-icons" style={{ marginTop: '1.5rem' }}>
                                <a href="https://www.facebook.com/sanjaygandhipolytechnic.bellary/" target="_blank" rel="noopener noreferrer" className="social-icon"><Facebook size={20} /></a>
                                <a href="#" className="social-icon"><Twitter size={20} /></a>
                                <a href="#" className="social-icon"><Linkedin size={20} /></a>like 
                                <a href="https://www.instagram.com/sanjaygandhi_polytechnic/" target="_blank" rel="noopener noreferrer" className="social-icon"><Instagram size={20} /></a>
                            </div>
                        </div>
                    </div>
                    <div className="footer-bottom">
                        <p>© 2026 Sanjay Gandhi Polytechnic Placement Portal. All Rights Reserved.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
