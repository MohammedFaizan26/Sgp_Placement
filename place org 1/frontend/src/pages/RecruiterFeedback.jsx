import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
    MessageSquare,
    Send,
    LogOut,
    CheckCircle,
    User,
    Building,
    Mail,
    Briefcase,
    Phone
} from 'lucide-react';

const API_URL = "http://localhost:9090";

const RecruiterFeedback = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        companyName: '',
        recruiterName: '',
        designation: '',
        email: '',
        visitDate: '',
        academicProficiency: '',
        technicalKnowledge: '',
        communicationSkills: '',
        theoreticalKnowledge: '',
        practicalKnowledge: '',
        confidence: '',
        attitude: '',
        behaviorGrooming: '',
        resumePreparation: '',
        selectionProcessPreparedness: '',
        writtenTestPerformance: '',
        interviewPerformance: '',
        infrastructureFacilities: '',
        coordinationPlacementOfficer: '',
        suggestions: '',
        overallExperience: '',
        phoneNumber: ''
    });
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const token = user?.token;
            const payload = { ...formData };

            // Ensure numeric values are integers or null
            const numericFields = [
                'academicProficiency', 'technicalKnowledge', 'communicationSkills',
                'theoreticalKnowledge', 'practicalKnowledge', 'confidence', 'attitude',
                'behaviorGrooming', 'resumePreparation', 'selectionProcessPreparedness',
                'writtenTestPerformance', 'interviewPerformance',
                'infrastructureFacilities', 'coordinationPlacementOfficer'
            ];

            numericFields.forEach(field => {
                if (payload[field] && payload[field] !== '') {
                    payload[field] = parseInt(payload[field]);
                } else {
                    payload[field] = null;
                }
            });

            console.log("Submitting feedback with payload:", payload);

            await axios.post(`${API_URL}/api/feedback/submit`, payload, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            setSubmitted(true);
        } catch (err) {
            console.error("Feedback submission error detail:", err);
            // Extract meaningful error message
            let errorMessage = err.response?.data?.message || err.response?.data || err.message || "Failed to submit feedback. Please check your connection and try again.";

            if (err.message === "Network Error") {
                errorMessage = "Network Error: Could not reach backend server (localhost:9090).";
            }

            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };



    return (
        <div className="min-h-screen bg-gray-50 flex flex-col pt-[140px]">
            {/* Header */}
            <div className="bg-white sticky top-[80px] z-10 border-b border-gray-200">
                <div className="container mx-auto px-4 py-4 md:py-6">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight flex items-center gap-2">
                                <MessageSquare className="text-purple-600" />
                                Campus Recruiter Feedback
                            </h1>
                            <p className="text-gray-500 font-medium text-sm md:text-base">Help us improve our placement process</p>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-50 text-red-600 font-bold hover:bg-red-100 transition-colors"
                        >
                            <LogOut size={18} />
                            <span className="hidden md:inline">Logout</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <main className="flex-grow container mx-auto px-4 py-8">
                <div className="max-w-4xl mx-auto">
                    {submitted ? (
                        <div className="bg-white rounded-2xl p-12 text-center shadow-lg border border-green-100 animate-in fade-in zoom-in duration-500">
                            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 text-green-600">
                                <CheckCircle size={40} />
                            </div>
                            <h2 className="text-3xl font-bold text-gray-900 mb-4">Thank You!</h2>
                            <p className="text-gray-600 text-lg mb-8">
                                Your valuable feedback has been recorded successfully. We appreciate your time and insights to help us grow.
                            </p>
                            <button
                                onClick={() => {
                                    setSubmitted(false); setFormData({
                                        companyName: '',
                                        recruiterName: '',
                                        designation: '',
                                        email: '',
                                        visitDate: '',
                                        academicProficiency: '',
                                        technicalKnowledge: '',
                                        communicationSkills: '',
                                        theoreticalKnowledge: '',
                                        practicalKnowledge: '',
                                        confidence: '',
                                        attitude: '',
                                        behaviorGrooming: '',
                                        resumePreparation: '',
                                        selectionProcessPreparedness: '',
                                        writtenTestPerformance: '',
                                        interviewPerformance: '',
                                        infrastructureFacilities: '',
                                        coordinationPlacementOfficer: '',
                                        suggestions: '',
                                        phoneNumber: ''
                                    });
                                }}
                                className="px-8 py-3 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-700 transition-all shadow-lg hover:shadow-purple-200"
                            >
                                Submit Another Response
                            </button>
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                            <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6 md:p-8 text-white">
                                <h2 className="text-xl md:text-2xl font-bold mb-2">Feedback Form</h2>
                                <p className="opacity-90">Please share your experience visiting Sanjay Gandhi Polytechnic.</p>
                            </div>

                            <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
                                <div className="grid md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                                            <Building size={16} className="text-purple-600" /> Company Name
                                        </label>
                                        <input
                                            type="text"
                                            name="companyName"
                                            required
                                            value={formData.companyName}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all"
                                            placeholder="Ex: Tata Motors"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                                            <User size={16} className="text-purple-600" /> Recruiter Name
                                        </label>
                                        <input
                                            type="text"
                                            name="recruiterName"
                                            required
                                            value={formData.recruiterName}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all"
                                            placeholder="Your Name"
                                        />
                                    </div>
                                </div>

                                <div className="grid md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                                            <Briefcase size={16} className="text-purple-600" /> Designation
                                        </label>
                                        <input
                                            type="text"
                                            name="designation"
                                            required
                                            value={formData.designation}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all"
                                            placeholder="Ex: HR Manager / Technical Lead"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                                            <Mail size={16} className="text-purple-600" /> Email Address
                                        </label>
                                        <input
                                            type="email"
                                            name="email"
                                            required
                                            value={formData.email}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all"
                                            placeholder="Ex: recruiter@company.com"
                                        />
                                    </div>
                                </div>

                                <div className="grid md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                                            <Phone size={16} className="text-purple-600" /> Phone Number
                                        </label>
                                        <input
                                            type="tel"
                                            name="phoneNumber"
                                            required
                                            value={formData.phoneNumber}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all"
                                            placeholder="Ex: +91 98765 43210"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Date of Visit</label>
                                        <input
                                            type="date"
                                            name="visitDate"
                                            required
                                            value={formData.visitDate}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-6 pt-4 border-t border-gray-100">
                                    <p className="text-gray-600 italic mb-4">
                                        Rating: Excellent (5), Very Good (4), Good (3), Satisfactory (2), Poor (1)
                                    </p>

                                    {/* I. Student Attributes */}
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">I. Student Attributes</h3>
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm text-center text-gray-700">
                                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                                                    <tr>
                                                        <th className="px-4 py-3 w-10 text-left">S.No.</th>
                                                        <th className="px-4 py-3 text-left">Attributes</th>
                                                        {[5, 4, 3, 2, 1].map(rating => (
                                                            <th key={rating} className="px-2 py-3 w-12">{rating}</th>
                                                        ))}
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {[
                                                        { key: 'academicProficiency', label: 'Academic proficiency' },
                                                        { key: 'technicalKnowledge', label: 'Technical Knowledge' },
                                                        { key: 'communicationSkills', label: 'Communication Skills' },
                                                        { key: 'theoreticalKnowledge', label: 'Theoretical Knowledge' },
                                                        { key: 'practicalKnowledge', label: 'Practical Knowledge' },
                                                        { key: 'confidence', label: 'Confidence' },
                                                        { key: 'attitude', label: 'Attitude' },
                                                        { key: 'behaviorGrooming', label: 'General behavior & grooming' },
                                                        { key: 'resumePreparation', label: 'Resume preparation' },
                                                        { key: 'selectionProcessPreparedness', label: 'Student Preparedness for the selection process' },
                                                        { key: 'writtenTestPerformance', label: 'Performance in written tests' },
                                                        { key: 'interviewPerformance', label: 'Performance in Interviews' },
                                                    ].map((item, index) => (
                                                        <tr key={item.key} className="bg-white border-b hover:bg-gray-50">
                                                            <td className="px-4 py-3 font-medium text-gray-900 text-left">{index + 1}</td>
                                                            <td className="px-4 py-3 text-left">{item.label}</td>
                                                            {[5, 4, 3, 2, 1].map(rating => (
                                                                <td key={rating} className="px-2 py-3">
                                                                    <div className="flex justify-center">
                                                                        <input
                                                                            type="radio"
                                                                            name={item.key}
                                                                            value={rating}
                                                                            checked={parseInt(formData[item.key]) === rating}
                                                                            onChange={handleChange}
                                                                            className="w-4 h-4 text-purple-600 bg-gray-100 border-gray-300 focus:ring-purple-500 cursor-pointer"
                                                                            required
                                                                        />
                                                                    </div>
                                                                </td>
                                                            ))}
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>

                                    {/* II. Administrative Attributes */}
                                    <div className="pt-4">
                                        <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">II. Administrative Attributes</h3>
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm text-center text-gray-700">
                                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                                                    <tr>
                                                        <th className="px-4 py-3 w-10 text-left">S.No.</th>
                                                        <th className="px-4 py-3 text-left">Attributes</th>
                                                        {[5, 4, 3, 2, 1].map(rating => (
                                                            <th key={rating} className="px-2 py-3 w-12">{rating}</th>
                                                        ))}
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {[
                                                        { key: 'infrastructureFacilities', label: 'Infrastructure facilities' },
                                                        { key: 'coordinationPlacementOfficer', label: 'Coordination of the Placement Officer' },
                                                    ].map((item, index) => (
                                                        <tr key={item.key} className="bg-white border-b hover:bg-gray-50">
                                                            <td className="px-4 py-3 font-medium text-gray-900 text-left">{index + 1}</td>
                                                            <td className="px-4 py-3 text-left">{item.label}</td>
                                                            {[5, 4, 3, 2, 1].map(rating => (
                                                                <td key={rating} className="px-2 py-3">
                                                                    <div className="flex justify-center">
                                                                        <input
                                                                            type="radio"
                                                                            name={item.key}
                                                                            value={rating}
                                                                            checked={parseInt(formData[item.key]) === rating}
                                                                            onChange={handleChange}
                                                                            className="w-4 h-4 text-purple-600 bg-gray-100 border-gray-300 focus:ring-purple-500 cursor-pointer"
                                                                            required
                                                                        />
                                                                    </div>
                                                                </td>
                                                            ))}
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4 pt-4 border-t border-gray-100">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Suggestions for Improvement</label>
                                        <textarea
                                            name="suggestions"
                                            rows="3"
                                            value={formData.suggestions}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all resize-none"
                                            placeholder="Any specific areas we should focus on?"
                                        ></textarea>
                                    </div>
                                </div>

                                {error && (
                                    <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-200 text-sm font-medium animate-in fade-in slide-in-from-top-2">
                                        {error}
                                    </div>
                                )}

                                <div className="pt-6">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-lg rounded-xl hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                                    >
                                        {loading ? (
                                            <>Processing...</>
                                        ) : (
                                            <><Send size={20} /> Submit Feedback</>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default RecruiterFeedback;
