import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ExternalLink } from 'lucide-react';

const CompanyRegistrationForm = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { job } = location.state || {};

    if (!job || !job.googleFormUrl) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl p-8 shadow-lg max-w-md w-full text-center">
                    <div className="text-red-500 text-6xl mb-4">⚠️</div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">No Form Available</h2>
                    <p className="text-gray-600 mb-6">
                        This company hasn't set up a registration form yet.
                    </p>
                    <button
                        onClick={() => navigate('/placement-updates')}
                        className="px-6 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all"
                    >
                        Back to Placement Updates
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 pt-[80px]">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 sticky top-[80px] z-10 shadow-sm">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => navigate('/placement-updates')}
                                className="p-2 hover:bg-gray-100 rounded-xl transition-all text-gray-600 hover:text-purple-600"
                            >
                                <ArrowLeft size={24} />
                            </button>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">
                                    {job.companyName} Registration
                                </h1>
                                <p className="text-gray-500 text-sm">{job.role}</p>
                            </div>
                        </div>
                        <a
                            href={job.googleFormUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl font-bold hover:bg-blue-100 transition-all border border-blue-200"
                        >
                            <ExternalLink size={18} />
                            Open in New Tab
                        </a>
                    </div>
                </div>
            </div>

            {/* Embedded Google Form */}
            <div className="container mx-auto px-4 py-6">
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden" style={{ height: 'calc(100vh - 140px)' }}>
                    <iframe
                        src={job.googleFormUrl}
                        width="100%"
                        height="100%"
                        frameBorder="0"
                        marginHeight="0"
                        marginWidth="0"
                        title={`${job.companyName} Registration Form`}
                        className="w-full h-full"
                    >
                        Loading form...
                    </iframe>
                </div>
            </div>
        </div>
    );
};

export default CompanyRegistrationForm;
