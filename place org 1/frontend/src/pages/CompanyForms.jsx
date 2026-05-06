import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PlacementService from '../services/placement.service';
import {
    ArrowLeft,
    ExternalLink,
    Link as LinkIcon,
    Search,
    Building2,
    CheckCircle,
    XCircle,
    Save,
    Trash2
} from 'lucide-react';

const CompanyForms = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [editingJob, setEditingJob] = useState(null);
    const [formUrl, setFormUrl] = useState('');
    const [notification, setNotification] = useState(null);

    const isTPO = user?.roles?.includes('ROLE_TPO');

    useEffect(() => {
        if (!isTPO) {
            navigate('/dashboard');
            return;
        }
        loadJobs();
    }, [user]);

    const loadJobs = async () => {
        setLoading(true);
        try {
            const res = await PlacementService.getAllJobs();
            setJobs(res.data || []);
        } catch (err) {
            console.error("Error loading jobs:", err);
            showNotification("Failed to load companies", "error");
        } finally {
            setLoading(false);
        }
    };

    const showNotification = (message, type = 'success') => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 3000);
    };

    const handleEditClick = (job) => {
        setEditingJob(job);
        setFormUrl(job.googleFormUrl || '');
    };

    const handleSaveForm = async (e) => {
        e.preventDefault();
        try {
            const updatedJob = { ...editingJob, googleFormUrl: formUrl };
            await PlacementService.updateJob(editingJob.id, updatedJob);
            showNotification(`Updated form for ${editingJob.companyName}`);
            setEditingJob(null);
            loadJobs();
        } catch (err) {
            showNotification("Failed to update form link", "error");
        }
    };

    const handleDeleteForm = async (job) => {
        if (!window.confirm(`Are you sure you want to remove the form link for ${job.companyName}?`)) return;
        try {
            const updatedJob = { ...job, googleFormUrl: '' };
            await PlacementService.updateJob(job.id, updatedJob);
            showNotification("Form link removed");
            loadJobs();
        } catch (err) {
            showNotification("Failed to remove link", "error");
        }
    };

    const filteredJobs = jobs.filter(job =>
        job.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.role?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 pt-[140px] pb-12 fade-in">
            {/* Notification */}
            {notification && (
                <div className={`fixed top-24 right-8 z-50 px-6 py-3 rounded-xl shadow-lg border animate-slide-in flex items-center gap-3 ${notification.type === 'error' ? 'bg-red-50 border-red-100 text-red-600' : 'bg-green-50 border-green-100 text-green-600'
                    }`}>
                    {notification.type === 'error' ? <XCircle size={20} /> : <CheckCircle size={20} />}
                    <span className="font-bold">{notification.message}</span>
                </div>
            )}

            {/* Header */}
            <div className="bg-white/80 backdrop-blur-md sticky top-[80px] z-30 border-b border-gray-100">
                <div className="container mx-auto px-4 py-8">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => navigate('/dashboard')}
                                className="p-2 hover:bg-gray-100 rounded-xl transition-all text-gray-400 hover:text-primary"
                            >
                                <ArrowLeft size={24} />
                            </button>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">Manage Company Forms</h1>
                                <p className="text-gray-500">Add or update Google Forms for placement drives</p>
                            </div>
                        </div>

                        <div className="relative w-full md:w-80">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search companies or roles..."
                                className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredJobs.map(job => (
                        <div key={job.id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all flex flex-col justify-between group">
                            <div>
                                <div className="flex justify-between items-start mb-4">
                                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl group-hover:scale-110 transition-transform">
                                        <Building2 size={24} />
                                    </div>
                                    {job.googleFormUrl ? (
                                        <div className="flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-600 rounded-full text-xs font-bold">
                                            <CheckCircle size={14} /> Linked
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-1.5 px-3 py-1 bg-gray-50 text-gray-400 rounded-full text-xs font-bold">
                                            <XCircle size={14} /> No Form
                                        </div>
                                    )}
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary transition-colors">{job.companyName}</h3>
                                <p className="text-gray-500 text-sm mb-4 font-medium uppercase tracking-wider">{job.role}</p>

                                {job.googleFormUrl && (
                                    <a
                                        href={job.googleFormUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-bold mb-6 bg-blue-50/50 px-3 py-2 rounded-lg break-all"
                                    >
                                        <ExternalLink size={14} /> View Active Form
                                    </a>
                                )}
                            </div>

                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleEditClick(job)}
                                    className="flex-1 flex items-center justify-center gap-2 bg-primary text-white py-2.5 rounded-xl font-bold hover:shadow-lg hover:shadow-primary/20 transition-all active:scale-95"
                                >
                                    <LinkIcon size={18} /> {job.googleFormUrl ? 'Update Form' : 'Attach Form'}
                                </button>
                                {job.googleFormUrl && (
                                    <button
                                        onClick={() => handleDeleteForm(job)}
                                        className="p-2.5 text-red-400 hover:bg-red-50 hover:text-red-500 rounded-xl transition-all"
                                        title="Remove link"
                                    >
                                        <Trash2 size={20} />
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {filteredJobs.length === 0 && !loading && (
                    <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-gray-200">
                        <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-50 rounded-full text-gray-300 mb-4">
                            <Building2 size={40} />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900">No companies found</h3>
                        <p className="text-gray-500">Try adjusting your search results</p>
                    </div>
                )}
            </div>

            {/* Edit Modal */}
            {editingJob && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl animate-in slide-up bounce-in">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h3 className="text-2xl font-bold text-gray-900">Link Google Form</h3>
                                <p className="text-gray-500">{editingJob.companyName} - {editingJob.role}</p>
                            </div>
                            <button onClick={() => setEditingJob(null)} className="p-2 hover:bg-gray-100 rounded-full transition-all text-gray-400">
                                <XCircle size={28} />
                            </button>
                        </div>

                        <form onSubmit={handleSaveForm} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-gray-700 block ml-1">Google Form URL</label>
                                <div className="relative">
                                    <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                    <input
                                        type="url"
                                        required
                                        placeholder="https://forms.gle/..."
                                        className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-transparent focus:border-primary focus:bg-white rounded-2xl outline-none transition-all font-medium"
                                        value={formUrl}
                                        onChange={(e) => setFormUrl(e.target.value)}
                                        autoFocus
                                    />
                                </div>
                                <p className="text-xs text-gray-400 ml-1 italic">
                                    * Students will see a "Form" button on the placement drive table if this is provided.
                                </p>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setEditingJob(null)}
                                    className="flex-1 py-4 text-gray-500 font-bold hover:bg-gray-100 rounded-2xl transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-[2] py-4 bg-primary text-white rounded-2xl font-bold shadow-lg shadow-primary/30 hover:shadow-primary/40 hover:-translate-y-1 transition-all flex items-center justify-center gap-2"
                                >
                                    <Save size={20} /> Save Configuration
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CompanyForms;
