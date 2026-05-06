import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    User,
    Briefcase,
    ArrowLeft,
    Building,
    Calendar,
    CheckCircle2,
    Clock,
    ExternalLink,
    Loader2,
    Mail,
    Phone,
    GraduationCap,
    FileText
} from 'lucide-react';
import PlacementService from '../services/placement.service';
import StudentService from '../services/student.service';
import { useAuth } from '../context/AuthContext';

const StudentDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [student, setStudent] = useState(null);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError('');

                let studentData = null;
                // 1. Fetch Student Profile
                try {
                    const stdRes = await StudentService.getStudentById(id);
                    studentData = stdRes.data;
                } catch (stdErr) {
                    console.warn('Direct student fetch failed, trying search fallback...', stdErr);
                    try {
                        const allRes = await StudentService.getAllStudents();
                        studentData = allRes.data.find(s => s.id === parseInt(id));
                    } catch (fallbackErr) {
                        console.error('Fallback failed:', fallbackErr);
                    }
                }

                if (studentData) {
                    setStudent(studentData);
                } else {
                    setError(`Student Profile Not Found (ID: ${id})`);
                }

                // 2. Fetch Applications (Non-blocking for profile)
                if (studentData) {
                    try {
                        const appRes = await PlacementService.getStudentApplications(id);
                        setApplications(appRes.data || []);
                    } catch (appErr) {
                        console.error('Applications fetch error:', appErr);
                    }
                }
            } catch (err) {
                console.error('General fetch error:', err);
                setError('Failed to load student details');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
                <Loader2 className="animate-spin text-primary mb-4" size={48} />
                <p className="text-gray-600 font-medium">Crunching student data...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 p-8 flex flex-col items-center justify-center">
                <div className="bg-white p-8 rounded-3xl shadow-xl text-center max-w-md">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <ArrowLeft className="text-red-500" size={32} />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Error Loading Profile</h2>
                    <p className="text-gray-600 mb-2">{error}</p>
                    <p className="text-xs text-gray-400 mb-6">Student ID: {id}</p>
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="bg-primary text-white px-6 py-2 rounded-xl font-bold w-full"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    if (!student) return null;

    return (
        <div className="min-h-screen bg-gray-50 pt-[140px] pb-12 px-4 shadow-inner">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-8 slide-up">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 text-gray-500 hover:text-primary font-bold transition-all group"
                    >
                        <div className="w-10 h-10 bg-white rounded-xl shadow-sm border border-gray-100 flex items-center justify-center group-hover:shadow-md transition-all">
                            <ArrowLeft size={18} />
                        </div>
                        Back to Dashboard
                    </button>
                    <div className="flex gap-4">
                        <button
                            onClick={() => StudentService.downloadResume(student.id, student.fullName)}
                            className="bg-white border-2 border-primary/20 text-primary px-6 py-2.5 rounded-xl font-bold hover:bg-primary/5 transition-all shadow-sm flex items-center gap-2"
                        >
                            <FileText size={18} /> Download CV
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Sidebar: Student Info */}
                    <div className="lg:col-span-1 space-y-6 slide-up" style={{ animationDelay: '0.1s' }}>
                        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="h-24 bg-gradient-to-r from-blue-600 to-indigo-700" />
                            <div className="px-6 pb-6 -mt-12 text-center">
                                <div className="w-24 h-24 rounded-3xl bg-white p-1 shadow-lg mx-auto mb-4">
                                    <div className="w-full h-full rounded-2xl bg-gray-100 flex items-center justify-center overflow-hidden border border-gray-100">
                                        {student.profileImage ? (
                                            <img src={student.profileImage} alt={student.fullName} className="w-full h-full object-cover" />
                                        ) : (
                                            <User size={40} className="text-gray-400" />
                                        )}
                                    </div>
                                </div>
                                <h2 className="text-2xl font-black text-gray-900 tracking-tight">{student.fullName || 'Unnamed Student'}</h2>
                                <p className="text-blue-600 font-bold text-sm tracking-widest uppercase mb-4">{student.enrollmentNumber}</p>

                                <div className="grid grid-cols-2 gap-3 mt-6">
                                    <div className="bg-blue-50/50 p-3 rounded-2xl border border-blue-100">
                                        <p className="text-[10px] text-blue-500 font-black uppercase">Branch</p>
                                        <p className="text-sm font-bold text-gray-800">{student.branch || 'N/A'}</p>
                                    </div>
                                    <div className="bg-purple-50/50 p-3 rounded-2xl border border-purple-100">
                                        <p className="text-[10px] text-purple-500 font-black uppercase">Semester</p>
                                        <p className="text-sm font-bold text-gray-800">{student.semester || 'N/A'}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="border-t border-gray-50 px-6 py-6 space-y-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400">
                                        <Mail size={16} />
                                    </div>
                                    <div className="overflow-hidden">
                                        <p className="text-[10px] text-gray-400 font-bold uppercase">Email Address</p>
                                        <p className="text-sm font-bold text-gray-700 truncate">{student.email || 'N/A'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400">
                                        <Phone size={16} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-gray-400 font-bold uppercase">Phone Number</p>
                                        <p className="text-sm font-bold text-gray-700">{student.phone || 'N/A'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400">
                                        <GraduationCap size={16} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-gray-400 font-bold uppercase">Aggregate %</p>
                                        <p className="text-sm font-bold text-gray-700">{student.diplomaAggregate || student.pucPercentage || 'N/A'}%</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Main Content: Placements */}
                    <div className="lg:col-span-2 space-y-8 slide-up" style={{ animationDelay: '0.2s' }}>
                        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
                            <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-50">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center">
                                        <Building className="text-blue-600" size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900 leading-tight">Applied Companies</h3>
                                        <p className="text-gray-500 text-xs font-medium uppercase tracking-widest">Active Application History</p>
                                    </div>
                                </div>
                                <div className="bg-gray-100 px-4 py-1.5 rounded-full text-xs font-bold text-gray-600">
                                    {applications.length} Applications Found
                                </div>
                            </div>

                            {applications.length === 0 ? (
                                <div className="text-center py-20 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
                                    <Briefcase className="mx-auto text-gray-300 mb-4" size={48} />
                                    <h4 className="text-lg font-bold text-gray-900">No applications yet</h4>
                                    <p className="text-gray-500 max-w-xs mx-auto text-sm">This student hasn't registered for any placement opportunities so far.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {applications.map((app, index) => (
                                        <div
                                            key={app.id || index}
                                            className="group bg-white border border-gray-100 rounded-2xl p-5 hover:border-blue-200 hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="w-14 h-14 bg-gray-50 rounded-xl overflow-hidden border border-gray-100 flex items-center justify-center">
                                                    {app.jobPosting?.logoUrl ? (
                                                        <img src={app.jobPosting?.logoUrl} alt="Logo" className="w-full h-full object-contain p-2" />
                                                    ) : (
                                                        <Building className="text-gray-300" size={24} />
                                                    )}
                                                </div>
                                                <div>
                                                    <h4 className="font-black text-gray-900 group-hover:text-blue-600 transition-colors">{app.jobPosting?.companyName}</h4>
                                                    <p className="text-gray-500 text-sm font-semibold">{app.jobPosting?.role}</p>
                                                    <div className="flex items-center gap-3 mt-1">
                                                        <div className="flex items-center gap-1 text-[11px] text-gray-400 font-bold uppercase">
                                                            <Calendar size={12} />
                                                            {app.appliedDate ? new Date(app.appliedDate).toLocaleDateString() : 'Manual Entry'}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between md:justify-end gap-6">
                                                <div className="text-right hidden md:block">
                                                    <p className="text-[10px] text-gray-300 font-bold uppercase tracking-widest">Application Status</p>
                                                    <div className="flex items-center gap-1 text-primary font-black uppercase text-xs tracking-tighter">
                                                        {app.status === 'SELECTED' ? (
                                                            <><CheckCircle2 size={14} className="text-green-500" /> <span className="text-green-600 font-black">Offer Letter Received</span></>
                                                        ) : app.status === 'SHORTLISTED' ? (
                                                            <><Clock size={14} className="text-blue-500" /> <span className="text-blue-600">Shortlisted / Interview</span></>
                                                        ) : (
                                                            <span className="text-gray-600">{app.status}</span>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider md:hidden ${app.status === 'SELECTED' ? 'bg-green-100 text-green-700' :
                                                    app.status === 'SHORTLISTED' ? 'bg-blue-100 text-blue-700' :
                                                        'bg-gray-100 text-gray-600'
                                                    }`}>
                                                    {app.status}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Additional Info Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12">
                                <div className="bg-gradient-to-br from-indigo-50 to-white rounded-2xl p-6 border border-indigo-100 border-l-4 border-l-indigo-600">
                                    <h4 className="text-indigo-900 font-black text-sm uppercase mb-2">Technical Skills & Profile</h4>
                                    <p className="text-xs text-indigo-700 font-medium leading-relaxed">
                                        {student.skills || 'No skills listed in profile.'}
                                    </p>
                                </div>
                                <div className="bg-gradient-to-br from-blue-50 to-white rounded-2xl p-6 border border-blue-100 border-l-4 border-l-blue-600">
                                    <h4 className="text-blue-900 font-black text-sm uppercase mb-2">Projects & Achievements</h4>
                                    <p className="text-xs text-blue-700 font-medium leading-relaxed">
                                        {student.projects || 'No projects documented so far.'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentDetails;
