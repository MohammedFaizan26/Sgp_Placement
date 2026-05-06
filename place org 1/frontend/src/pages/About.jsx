import React from 'react';
import { Users, Target, Heart, Award, ArrowRight, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import placementOfficerPhoto from '../assets/Placement-officer-photo.jpg';

const About = () => {
    return (
        <div className="navbar-offset fade-in">
            {/* Developer Attribution */}
            <div className="relative overflow-hidden bg-[#0a0518] py-8 border-b border-white/5">
                {/* Ambient Glows */}
                <div className="absolute top-0 left-1/4 w-[500px] h-[300px] bg-indigo-600/10 rounded-full blur-[100px] animate-pulse"></div>
                <div className="absolute bottom-0 right-1/4 w-[500px] h-[300px] bg-purple-600/10 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '1s' }}></div>

                <div className="container relative z-10 text-center">
                    <p className="text-white text-[9px] md:text-[11px] font-bold tracking-[0.5em] uppercase mb-5" style={{ fontFamily: "'Outfit', sans-serif" }}>
                        This Placement Management System is made by
                    </p>
                    <div className="flex flex-col md:flex-row items-center justify-center gap-5">
                        <div className="px-8 py-4 bg-white/[0.03] backdrop-blur-2xl rounded-[1.5rem] border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] group hover:border-white/20 transition-all duration-500 cursor-default">
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 via-white to-purple-300 font-extrabold text-sm md:text-xl tracking-[0.05em] drop-shadow-sm" style={{ fontFamily: "'Outfit', sans-serif" }}>
                                MOHAMMED FAIZAN <span className="mx-2 text-white/20 font-light">•</span> G VARUN KUMAR
                            </span>
                        </div>
                        <div className="px-5 py-2.5 bg-indigo-500/5 rounded-full border border-indigo-500/10 backdrop-blur-md">
                            <span className="text-indigo-200/60 text-[10px] md:text-xs font-semibold tracking-wider italic" style={{ fontFamily: "'Outfit', sans-serif" }}>DCS Class of 2025-26</span>
                        </div>
                    </div>
                </div>
            </div>
            {/* Hero Section */}
            <section className="hero bg-gradient-to-r from-primary to-secondary">
                <div className="container hero-grid">
                    <div className="hero-content text-white">
                        <h1 className="slide-up text-black">
                            About <br />
                            <span className="text-black">SGP Placement Portal</span>
                        </h1>
                        <p className="slide-up text-gray-100" style={{ animationDelay: '0.2s' }}>
                            Learn about our mission to bridge the gap between talented students and leading companies.
                        </p>
                    </div>
                </div>
            </section>

            {/* Placement Officer & Welcome Section */}
            <section className="section-padding bg-white">
                <div className="container">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-12 items-start">
                        {/* Officer Profile */}
                        <div className="md:col-span-1 text-center slide-up">
                            <div className="relative inline-block mb-6">
                                <div className="absolute inset-0 bg-primary/10 transform rotate-6 rounded-xl"></div>
                                <img
                                    src={placementOfficerPhoto}
                                    alt="Mr. K. Nayeem Basha"
                                    className="relative rounded-xl shadow-lg w-full max-w-[300px] h-auto object-cover mx-auto"
                                />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900">Mr. K. Nayeem Basha <span className="text-sm font-normal text-gray-500 block">MBA</span></h3>
                            <p className="text-primary font-medium mb-4">Placement Officer</p>

                            <div className="space-y-3 bg-gray-50 p-6 rounded-2xl border border-gray-100 max-w-[300px] mx-auto mt-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                                        <Mail size={20} />
                                    </div>
                                    <div className="text-left">
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Email Address</p>
                                        <p className="font-bold text-gray-700 text-xs md:text-sm">sgpplacement@gmail.com</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Welcome Text */}
                        <div className="md:col-span-2 slide-up" style={{ animationDelay: '0.2s' }}>
                            <h2 className="section-title text-left mb-6">Welcome to the Training & Placement Cell</h2>
                            <h3 className="text-xl font-semibold text-gray-800 mb-4">Sanjay Gandhi Polytechnic, Ballari</h3>

                            <div className="space-y-4 text-gray-700 leading-relaxed">
                                <p>
                                    Training and placement cell provides a platform to the students on a professional front for exposure & placement in industries and various other companies. Various reputed companies conduct campus drives in order to hire talented and meritorious diploma graduates and offer them jobs with competitive pay packages.
                                </p>
                                <p>
                                    The Centre provides pre-placement training in soft skills to all students to enable them to apprise to the modern corporate requirements. The placement training Division also provides training sessions beyond BTE curriculum, exclusively concentrating on CV Writing, Aptitude Assessment, Mock interviews, Group Discussion etc., for all final year students.
                                </p>
                                <p className="font-medium text-gray-900 bg-primary/5 p-4 rounded-lg border-l-4 border-primary">
                                    Our key recruiters include JSW, L&T, TATA motors etc. and every year 250 plus students are being placed in reputed companies.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Mission Section */}
            <section className="section-padding">
                <div className="container">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                        <div className="slide-up">
                            <h2 className="section-title">Our Mission</h2>
                            <p className="text-gray-700 text-lg leading-relaxed mb-6">
                                At Sanjay Gandhi Polytechnic, we believe in empowering our students with the skills and opportunities they need to succeed in their careers. Our placement portal serves as a competitive platform that connects talented students with leading organizations worldwide.
                            </p>
                            <p className="text-gray-700 text-lg leading-relaxed">
                                We are committed to ensuring every student finds the right career path and achieves their professional goals through dedicated support and industry partnerships.
                            </p>
                        </div>
                        <div className="slide-up" style={{ animationDelay: '0.2s' }}>
                            <div className="bg-gradient-to-br from-primary/10 to-secondary/10 p-8 rounded-xl">
                                <Target size={64} className="text-primary mb-4" />
                                <h3 className="text-2xl font-bold text-gray-900 mb-4">Goal</h3>
                                <p className="text-gray-700">
                                    To create a transparent and efficient placement ecosystem where merit meets opportunity, and every student can showcase their talents to global companies.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Values Section */}
            <section className="section-padding bg-gray-light">
                <div className="container">
                    <h2 className="section-title text-center mb-12">Our Core Values</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="feature-box text-center slide-up">
                            <div className="feature-icon mx-auto mb-4"><Heart size={48} className="text-red-500" /></div>
                            <h3>Excellence</h3>
                            <p>We strive for excellence in every aspect of our placement process, from student preparation to company partnerships.</p>
                        </div>
                        <div className="feature-box text-center slide-up" style={{ animationDelay: '0.1s' }}>
                            <div className="feature-icon mx-auto mb-4"><Users size={48} className="text-blue-500" /></div>
                            <h3>Collaboration</h3>
                            <p>We believe in fostering strong relationships between students, faculty, and industry partners for mutual growth.</p>
                        </div>
                        <div className="feature-box text-center slide-up" style={{ animationDelay: '0.2s' }}>
                            <div className="feature-icon mx-auto mb-4"><Award size={48} className="text-yellow-500" /></div>
                            <h3>Integrity</h3>
                            <p>We maintain transparency and fairness throughout the placement process, ensuring equal opportunities for all.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Statistics Section */}
            <section className="section-padding">
                <div className="container">
                    <h2 className="section-title text-center mb-12">Our Impact</h2>
                    <div className="stats-grid">
                        <div className="stat-card slide-up">
                            <div className="stat-number">1500+</div>
                            <div className="stat-label">Students Placed</div>
                        </div>
                        <div className="stat-card slide-up" style={{ animationDelay: '0.1s' }}>
                            <div className="stat-number">200+</div>
                            <div className="stat-label">Partner Companies</div>
                        </div>
                        <div className="stat-card slide-up" style={{ animationDelay: '0.2s' }}>
                            <div className="stat-number">95%</div>
                            <div className="stat-label">Placement Rate</div>
                        </div>
                        <div className="stat-card slide-up" style={{ animationDelay: '0.3s' }}>
                            <div className="stat-number">50+</div>
                            <div className="stat-label">Yearly Recruitment Drives</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="section-padding bg-gradient-to-r from-primary to-secondary">
                <div className="container text-center text-white">
                    <h2 className="section-title text-white mb-6">Ready to Start Your Journey?</h2>
                    <p className="text-gray-100 text-lg mb-8">Join thousands of students who have successfully launched their careers through our portal.</p>
                    <Link to="/register" className="btn btn-white inline-flex items-center">
                        Register Now <ArrowRight size={20} className="ml-2" />
                    </Link>
                </div>
            </section>
        </div>
    );
};

export default About;
