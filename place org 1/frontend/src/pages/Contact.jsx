import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, Linkedin, Twitter, Facebook, Instagram } from 'lucide-react';

const Contact = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });

    const [submitted, setSubmitted] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // Here you would typically send the form data to your backend
        console.log('Form submitted:', formData);
        setSubmitted(true);
        setFormData({ name: '', email: '', subject: '', message: '' });
        setTimeout(() => setSubmitted(false), 3000);
    };

    return (
        <div className="navbar-offset fade-in">
            {/* Hero Section */}
            <section className="hero bg-gradient-to-r from-primary to-secondary">
                <div className="container hero-grid">
                    <div className="hero-content text-white">
                        <h1 className="slide-up text-black">
                            Get in <br />
                            <span className="text-black">Touch With Us</span>
                        </h1>
                        <p className="slide-up text-gray-100" style={{ animationDelay: '0.2s' }}>
                            Have questions? We're here to help. Reach out to us anytime.
                        </p>
                    </div>
                </div>
            </section>

            {/* Contact Info Section */}
            <section className="section-padding">
                <div className="container">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
                        <div className="contact-info-card slide-up text-center">
                            <div className="flex justify-center mb-4">
                                <Phone size={40} className="text-primary" />
                            </div>
                            <h3 className="font-bold text-gray-900 mb-2">Phone</h3>
                            <p className="text-gray-600">+91 (011) XXXX-XXXX</p>
                        </div>
                        <div className="contact-info-card slide-up text-center" style={{ animationDelay: '0.1s' }}>
                            <div className="flex justify-center mb-4">
                                <Mail size={40} className="text-primary" />
                            </div>
                            <h3 className="font-bold text-gray-900 mb-2">Email</h3>
                            <p className="text-gray-600">placement@sgp.edu.in</p>
                        </div>
                        <div className="contact-info-card slide-up text-center" style={{ animationDelay: '0.2s' }}>
                            <div className="flex justify-center mb-4">
                                <MapPin size={40} className="text-primary" />
                            </div>
                            <h3 className="font-bold text-gray-900 mb-2">Location</h3>
                            <p className="text-gray-600">Sanjay Gandhi Polytechnic, Ballari</p>
                        </div>
                        <div className="contact-info-card slide-up text-center" style={{ animationDelay: '0.3s' }}>
                            <div className="flex justify-center mb-4">
                                <Clock size={40} className="text-primary" />
                            </div>
                            <h3 className="font-bold text-gray-900 mb-2">Hours</h3>
                            <p className="text-gray-600">Mon - Fri: 9 AM - 5 PM</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Contact Form Section */}
            <section className="section-padding bg-gray-light">
                <div className="container">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <div className="slide-up">
                            <h2 className="section-title">Send us a Message</h2>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div>
                                    <label className="block text-gray-700 font-semibold mb-2">Full Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-primary transition"
                                        placeholder="Your name"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-700 font-semibold mb-2">Email Address</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-primary transition"
                                        placeholder="Your email"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-700 font-semibold mb-2">Subject</label>
                                    <input
                                        type="text"
                                        name="subject"
                                        value={formData.subject}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-primary transition"
                                        placeholder="Message subject"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-700 font-semibold mb-2">Message</label>
                                    <textarea
                                        name="message"
                                        value={formData.message}
                                        onChange={handleChange}
                                        required
                                        rows="5"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-primary transition resize-none"
                                        placeholder="Your message"
                                    ></textarea>
                                </div>
                                <button
                                    type="submit"
                                    className="btn btn-primary w-full flex items-center justify-center"
                                >
                                    Send Message <Send size={20} className="ml-2" />
                                </button>
                                {submitted && (
                                    <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg">
                                        Thank you for your message! We'll get back to you soon.
                                    </div>
                                )}
                            </form>
                        </div>

                        <div className="slide-up" style={{ animationDelay: '0.2s' }}>
                            <div className="bg-white p-8 rounded-xl shadow-lg">
                                <h3 className="text-2xl font-bold text-gray-900 mb-6">Why Contact Us?</h3>
                                <ul className="space-y-4 text-gray-700">
                                    <li className="flex items-start">
                                        <span className="text-primary font-bold mr-3">✓</span>
                                        <span>Get answers to placement-related queries</span>
                                    </li>
                                    <li className="flex items-start">
                                        <span className="text-primary font-bold mr-3">✓</span>
                                        <span>Report technical issues with the portal</span>
                                    </li>
                                    <li className="flex items-start">
                                        <span className="text-primary font-bold mr-3">✓</span>
                                        <span>Submit recruitment partnership proposals</span>
                                    </li>
                                    <li className="flex items-start">
                                        <span className="text-primary font-bold mr-3">✓</span>
                                        <span>Provide feedback and suggestions</span>
                                    </li>
                                    <li className="flex items-start">
                                        <span className="text-primary font-bold mr-3">✓</span>
                                        <span>Request documentation and forms</span>
                                    </li>
                                </ul>
                                <div className="mt-8 pt-8 border-t border-gray-200">
                                    <h4 className="font-bold text-gray-900 mb-4">Follow Us</h4>
                                    <div className="flex gap-4">
                                        <a href="https://www.facebook.com/sanjaygandhipolytechnic.bellary/" target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:text-primary transition">
                                            <Facebook size={24} />
                                        </a>
                                        <a href="#" className="text-gray-600 hover:text-primary transition">
                                            <Twitter size={24} />
                                        </a>
                                        <a href="#" className="text-gray-600 hover:text-primary transition">
                                            <Linkedin size={24} />
                                        </a>
                                        <a href="https://www.instagram.com/sanjaygandhi_polytechnic/" target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:text-primary transition">
                                            <Instagram size={24} />
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Map Section (Optional) */}
            <section className="section-padding">
                <div className="container">
                    <h2 className="section-title text-center mb-8">Our Location</h2>
                    <div className="bg-gray-300 rounded-xl overflow-hidden h-96 flex items-center justify-center">
                        <iframe
                            width="100%"
                            height="100%"
                            style={{ border: 0 }}
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3504.2651717640426!2d77.00598!3d28.5921!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390ce6cd2345a6ad%3A0x3d3f3f3f3f3f3f3f!2sSanjay%20Gandhi%20Polytechnic!5e0!3m2!1sen!2sin!4v1234567890"
                            allowFullScreen=""
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                        ></iframe>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Contact;
