import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import sgpLogo from '../assets/sgp-logo-2.jpg';


const Navbar = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const { user, logout } = useAuth();
    const location = useLocation();
    const isHome = location.pathname === '/';
    const [scrolled, setScrolled] = useState(!isHome);

    useEffect(() => {
        if (!isHome) {
            setScrolled(true);
            return;
        }

        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };

        // Initial check
        handleScroll();

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [isHome]);

    return (
        <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
            <div className="container navbar-container">
                <Link to="/" className="logo">
                    <img src={sgpLogo} alt="SGP Logo" style={{ height: '80px', width: 'auto' }} />
                    <span>SANJAY GANDHI POLYTECHNIC PLACEMENT PORTAL</span>
                </Link>

                {/* Desktop Nav */}
                <ul className="nav-links hidden md:flex">
                    <li><NavLink to="/" className="nav-link">Home</NavLink></li>
                    <li><NavLink to="/about" className="nav-link">About</NavLink></li>
                    <li><NavLink to="/contact" className="nav-link">Contact</NavLink></li>
                    {user ? (
                        <>
                            <li><NavLink to="/placement-updates" className="nav-link">Dashboard</NavLink></li>
                            <li>
                                <button
                                    onClick={logout}
                                    className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-xl transition-all font-semibold"
                                >
                                    <LogOut size={18} />
                                    Logout
                                </button>
                            </li>
                        </>
                    ) : (
                        <>
                            <li><NavLink to="/login" className="nav-link">Login</NavLink></li>
                            <li><Link to="/register" className="btn btn-primary">Register</Link></li>
                        </>
                    )}
                </ul>

                {/* Mobile Toggle */}
                <button
                    className="md:hidden text-primary"
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                >
                    {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
                </button>
            </div>

            {/* Mobile Menu */}
            {isMenuOpen && (
                <div className="md:hidden bg-white border-t border-gray-100 p-4 fade-in">
                    <ul className="flex flex-col gap-4 list-none">
                        <li><NavLink to="/" className="nav-link" onClick={() => setIsMenuOpen(false)}>Home</NavLink></li>
                        <li><NavLink to="/about" className="nav-link" onClick={() => setIsMenuOpen(false)}>About</NavLink></li>
                        <li><NavLink to="/contact" className="nav-link" onClick={() => setIsMenuOpen(false)}>Contact</NavLink></li>
                        {user ? (
                            <>
                                <li><NavLink to="/placement-updates" className="nav-link" onClick={() => setIsMenuOpen(false)}>Dashboard</NavLink></li>
                                <li>
                                    <button
                                        onClick={() => { logout(); setIsMenuOpen(false); }}
                                        className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-xl transition-all font-semibold w-full"
                                    >
                                        <LogOut size={18} />
                                        Logout
                                    </button>
                                </li>
                            </>
                        ) : (
                            <>
                                <li><NavLink to="/login" className="nav-link" onClick={() => setIsMenuOpen(false)}>Login</NavLink></li>
                                <li><Link to="/register" className="btn btn-primary w-full text-center" onClick={() => setIsMenuOpen(false)}>Register</Link></li>
                            </>
                        )}
                    </ul>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
