import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import StudentService from '../services/student.service';
import PlacementService from '../services/placement.service';
import ArchiveService from '../services/archive.service';
import ManageStaff from '../components/ManageStaff';
import {
    Users,
    MessageSquare,
    Search,
    Download,
    Filter,
    TrendingUp,
    CheckCircle,
    Clock,
    GraduationCap,
    ChevronRight,
    ExternalLink,
    Plus,
    Eye,
    LogOut,
    Briefcase,
    Building2,
    FileSpreadsheet,
    Database,
    Trash
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [students, setStudents] = useState([]);
    const [applications, setApplications] = useState([]);
    const [studentProfile, setStudentProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterBranch, setFilterBranch] = useState('');
    const [activeView, setActiveView] = useState('students');
    const [archiveYears, setArchiveYears] = useState([]);
    const [showArchiveOptions, setShowArchiveOptions] = useState(false);

    useEffect(() => {
        if (user?.roles?.includes('ROLE_TPO')) {
            ArchiveService.getArchiveYears().then(res => {
                setArchiveYears(res.data);
            }).catch(e => console.error(e));
        }
    }, [user]);

    const handleArchiveAndStore = () => {
        const year = prompt("Enter the academic year to archive (e.g. 2023-2024):");
        if (!year) return;
        if (!window.confirm("WARNING: This will remove ALL student and company records from the active system and store them in the database for future retrieval. Do you wish to continue?")) return;
        
        ArchiveService.storeArchive(year).then(res => {
            alert(res.data.message);
            window.location.reload();
        }).catch(err => {
            alert(err.response?.data?.message || err.message);
        });
    };

    const handleDownloadArchiveData = (year) => {
        if (!year) return;
        ArchiveService.getArchiveData(year).then(res => {
            const data = res.data;
            const students = JSON.parse(data.studentData || "[]");
            const companies = JSON.parse(data.companyData || "{}");
            
            // Download students
            if (students.length > 0) {
                const ws = XLSX.utils.json_to_sheet(students.map(s => ({ "Name": s.fullName, "Enrollment": s.enrollmentNumber, "Branch": s.branch, "Phone": s.phone, "Email": s.email })));
                const wb = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(wb, ws, "Students");
                XLSX.writeFile(wb, `Archived_Students_${year}.xlsx`);
            }
            
            // Download companies
            if (companies.jobs && companies.jobs.length > 0) {
                const ws2 = XLSX.utils.json_to_sheet(companies.jobs.map(j => ({ "Company": j.companyName, "Role": j.role, "CTC": j.ctc })));
                const wb2 = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(wb2, ws2, "Jobs");
                XLSX.writeFile(wb2, `Archived_Jobs_${year}.xlsx`);
            }

            // Download placements / applications
            if (companies.applications && companies.applications.length > 0) {
                const ws3 = XLSX.utils.json_to_sheet(companies.applications.map(a => ({
                    "Student Name": a.student?.fullName || "Unknown",
                    "Enrollment": a.student?.enrollmentNumber || "Unknown",
                    "Branch": a.student?.branch || "Unknown",
                    "Company Name": a.jobPosting?.companyName || "Unknown",
                    "Role": a.jobPosting?.role || "Unknown",
                    "Status": a.status || "Unknown",
                    "Applied Date": a.appliedDate || "Unknown"
                })));
                const wb3 = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(wb3, ws3, "Placements & Applications");
                XLSX.writeFile(wb3, `Archived_Placements_${year}.xlsx`);
            }
            
            alert(`Downloaded data for ${year}`);
            setShowArchiveOptions(false);
        }).catch(err => alert("Error downloading archive data"));
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const isStaff = user?.roles?.some(r => ['ROLE_HOD', 'ROLE_TPO', 'ROLE_PRINCIPAL'].includes(r));
    const isPrincipal = user?.roles?.includes('ROLE_PRINCIPAL');

    useEffect(() => {
        if (user?.branch && user.branch !== 'All') {
            const b = user.branch.toUpperCase();
            if (b.includes('COMPUTER')) setFilterBranch('CS');
            else if (b.includes('ELECTRICAL')) setFilterBranch('EE');
            else if (b.includes('MECHANICAL')) setFilterBranch('ME');
            else if (b.includes('CIVIL')) setFilterBranch('CE');
            else if (b.includes('METALLURGY')) setFilterBranch('MT');
        }

        if (isStaff) {
            StudentService.getAllStudents()
                .then(res => {
                    setStudents(res.data);
                    setLoading(false);
                })
                .catch(() => setLoading(false));
        } else if (user?.id) {
            StudentService.getMyProfile(user.id)
                .then(profileRes => {
                    if (profileRes.data) {
                        setStudentProfile(profileRes.data);
                        if (profileRes.data.id) {
                            PlacementService.getStudentApplications(profileRes.data.id)
                                .then(appRes => {
                                    setApplications(appRes.data);
                                    setLoading(false);
                                })
                                .catch(() => setLoading(false));
                        } else {
                            setLoading(false);
                        }
                    } else {
                        setLoading(false);
                    }
                })
                .catch(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, [isStaff, user]);

    const isStudentList = activeView === 'students';

    const displayedStudents = filterBranch
        ? students.filter(s => {
            const branch = (s.branch || '').toUpperCase();
            const enroll = (s.enrollmentNumber || '').toUpperCase();
            if (filterBranch === 'CS') return branch === 'COMPUTER SCIENCE' || enroll.includes('CS');
            if (filterBranch === 'EE') return branch === 'ELECTRICAL ENGINEERING' || enroll.includes('EE');
            if (filterBranch === 'MT') return branch === 'METALLURGY' || branch === 'MINING' || enroll.includes('MT');
            if (filterBranch === 'CE') return branch === 'CIVIL ENGINEERING' || enroll.includes('CE') || enroll.includes('CV');
            if (filterBranch === 'ME') return branch === 'MECHANICAL ENGINEERING' || enroll.includes('ME');
            return branch === filterBranch.toUpperCase();
        })
        : students;

    const filteredStudents = displayedStudents.filter(s => {
        const name = (s.fullName || '').toLowerCase();
        const enroll = (s.enrollmentNumber || '').toLowerCase();
        const search = searchTerm.toLowerCase();
        return name.includes(search) || enroll.includes(search);
    });

    const stats = {
        total: displayedStudents.length,
        updated: displayedStudents.filter(s => s.fullName).length
    };

    const handleDownloadExcel = () => {
        if (!filteredStudents || filteredStudents.length === 0) {
            alert('No student data available to download.');
            return;
        }

        const dataToExport = filteredStudents.map(student => ({
            "Full Name": student.fullName || 'N/A',
            "Register No": student.enrollmentNumber || 'N/A',
            "Gender": student.gender || 'N/A',
            "Branch": student.branch || 'N/A',
            "Date of Birth": student.dob || 'N/A',
            "SSLC %": student.sslcPercentage || 'N/A',
            "SSLC Year": student.sslcYear || 'N/A',
            "PUC %": student.pucPercentage || 'N/A',
            "PUC Year": student.pucYear || 'N/A',
            "ITI %": student.itiPercentage || 'N/A',
            "ITI Year": student.itiYear || 'N/A',
            "Diploma Agg %": student.diplomaAggregate || 'N/A',
            "Current Backlogs": student.currentBacklogs || '0',
            "History of Backlogs": student.historyBacklogs || 'No',
            "Mobile No": student.phone || 'N/A',
            "Email": student.email || 'N/A',
            "Skills": student.skills || 'N/A',
            "Projects": student.projects || 'N/A',
            "Achievements": student.achievements || 'N/A'
        }));

        const ws = XLSX.utils.json_to_sheet(dataToExport);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Students");

        const fileName = filterBranch
            ? `Students_${filterBranch}_${new Date().toLocaleDateString()}.xlsx`
            : `All_Students_${new Date().toLocaleDateString()}.xlsx`;

        XLSX.writeFile(wb, fileName);
    };

    const branches = [...new Set(students.map(s => s.branch))].filter(Boolean);

    if (isStaff) {
        const roleName = user?.roles?.[0]?.split('_')?.[1]?.toLowerCase() || 'Staff';
        return (
            <div className="flex min-h-screen bg-gray-50/50 pt-[80px]">
                {/* Fixed Sidebar */}
                <aside className="w-80 bg-white border-r border-gray-100 flex flex-col fixed h-[calc(100vh-80px)] overflow-y-auto z-40">
                    <div className="p-8 flex flex-col h-full">
                        <div className="mb-10">
                            <h1 className="text-2xl font-black text-gray-900 leading-tight capitalize mb-1">
                                {user?.branch && user.branch !== 'All' ? `${user.branch} HOD` : (isPrincipal ? 'Principal' : roleName)} Dashboard
                            </h1>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest italic">Placement Control Center</p>
                        </div>

                        {/* Navigation Menu */}
                        <div className="space-y-2 flex-grow">
                            {isPrincipal && (
                                <div className="flex gap-2 p-1 bg-gray-100 rounded-2xl mb-8">
                                    <button
                                        onClick={() => setActiveView('students')}
                                        className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-tighter transition-all ${activeView === 'students' ? 'bg-white shadow-sm text-primary' : 'text-gray-400 hover:text-gray-600'}`}
                                    >
                                        Student List
                                    </button>
                                    <button
                                        onClick={() => setActiveView('staff')}
                                        className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-tighter transition-all ${activeView === 'staff' ? 'bg-white shadow-sm text-primary' : 'text-gray-400 hover:text-gray-600'}`}
                                    >
                                        Manage Staff
                                    </button>
                                </div>
                            )}

                            <button
                                onClick={() => navigate('/placement-updates')}
                                className="w-full flex items-center justify-between px-5 py-4 bg-purple-50 text-purple-700 rounded-2xl font-bold border border-purple-100 hover:bg-purple-600 hover:text-white transition-all group shadow-sm hover:shadow-purple-200"
                            >
                                <div className="flex items-center gap-3">
                                    <TrendingUp size={20} className="group-hover:scale-110 transition-transform" />
                                    <span>Placement Updates</span>
                                </div>
                                <ChevronRight size={16} className="opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-x-1" />
                            </button>

                            {(user?.roles?.includes('ROLE_PRINCIPAL') || user?.roles?.includes('ROLE_TPO') || user?.roles?.includes('ROLE_HOD')) && (
                                <button
                                    onClick={() => navigate('/feedbacks')}
                                    className="w-full flex items-center justify-between px-5 py-4 bg-indigo-50 text-indigo-700 rounded-2xl font-bold border border-indigo-100 hover:bg-indigo-600 hover:text-white transition-all group shadow-sm hover:shadow-indigo-200"
                                >
                                    <div className="flex items-center gap-3">
                                        <MessageSquare size={20} className="group-hover:scale-110 transition-transform" />
                                        <span>Recruiter Feedback</span>
                                    </div>
                                    <ChevronRight size={16} className="opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-x-1" />
                                </button>
                            )}

                            {user?.roles?.includes('ROLE_TPO') && (
                                <button
                                    onClick={() => navigate('/company-forms')}
                                    className="w-full flex items-center justify-between px-5 py-4 bg-blue-50 text-blue-700 rounded-2xl font-bold border border-blue-100 hover:bg-blue-600 hover:text-white transition-all group shadow-sm hover:shadow-blue-200"
                                >
                                    <div className="flex items-center gap-3">
                                        <Plus size={20} className="group-hover:scale-110 transition-transform" />
                                        <span>Company Form</span>
                                    </div>
                                    <ChevronRight size={16} className="opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-x-1" />
                                </button>
                            )}
                        </div>

                        {/* Bottom Actions Cluster */}
                        <div className="space-y-4 pt-8 border-t border-gray-100">
                            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-6 text-white shadow-xl shadow-blue-100 relative overflow-hidden group">
                                <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                                    <GraduationCap size={120} />
                                </div>
                                <div className="relative z-10 flex flex-col gap-4">
                                    <div>
                                        <p className="text-3xl font-black">{students.length}</p>
                                        <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Verified Students</p>
                                    </div>
                                    <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-white transition-all duration-1000"
                                            style={{ width: `${(students.filter(s => s.fullName).length / students.length) * 100}%` }}
                                        ></div>
                                    </div>
                                    <p className="text-[10px] font-bold opacity-80 italic">
                                        {students.filter(s => s.fullName).length} profiles ready for placement
                                    </p>
                                </div>
                            </div>

                            {user?.roles?.includes('ROLE_TPO') && (
                                <div className="grid grid-cols-2 gap-2 mt-2 border-b border-gray-100 pb-4">
                                    <button
                                        onClick={handleArchiveAndStore}
                                        className="flex flex-col items-center justify-center gap-2 p-4 bg-red-50 text-red-600 rounded-3xl border border-red-100 hover:bg-red-600 hover:text-white transition-all shadow-sm font-bold text-[10px] uppercase tracking-tighter"
                                        title="Delete current records and store in database"
                                    >
                                        <Trash size={24} />
                                        <span>Delete & Store</span>
                                    </button>
                                    <div className="relative">
                                        <button
                                            onClick={() => setShowArchiveOptions(!showArchiveOptions)}
                                            className="w-full h-full flex flex-col items-center justify-center gap-2 p-4 bg-blue-50 text-blue-600 rounded-3xl border border-blue-100 hover:bg-blue-600 hover:text-white transition-all shadow-sm font-bold text-[10px] uppercase tracking-tighter"
                                        >
                                            <Database size={24} />
                                            <span>Data</span>
                                        </button>
                                        {showArchiveOptions && (
                                            <div className="absolute bottom-full left-0 mb-2 w-full bg-white border border-gray-100 rounded-[20px] shadow-2xl overflow-hidden z-50">
                                                <div className="p-3 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center border-b border-gray-50 bg-gray-50/50">Select Year</div>
                                                <div className="max-h-32 overflow-y-auto">
                                                    {archiveYears.length === 0 ? <div className="p-4 text-xs font-bold text-center text-gray-400">No data</div> : archiveYears.map(year => (
                                                        <button key={year} onClick={() => handleDownloadArchiveData(year)} className="w-full p-3 text-xs font-black text-gray-600 hover:bg-blue-50 hover:text-blue-600 transition-colors text-center block">
                                                            {year}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    onClick={handleDownloadExcel}
                                    className="flex flex-col items-center justify-center gap-2 p-4 bg-emerald-50 text-emerald-600 rounded-3xl border border-emerald-100 hover:bg-emerald-600 hover:text-white transition-all shadow-sm font-bold text-[10px] uppercase tracking-tighter"
                                >
                                    <FileSpreadsheet size={24} />
                                    <span>Export Sheet</span>
                                </button>
                                <button
                                    onClick={handleLogout}
                                    className="flex flex-col items-center justify-center gap-2 p-4 bg-rose-50 text-rose-600 rounded-3xl border border-rose-100 hover:bg-rose-600 hover:text-white transition-all shadow-sm font-bold text-[10px] uppercase tracking-tighter"
                                >
                                    <LogOut size={24} />
                                    <span>Sign Out</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Main Content Scrollable Area */}
                <main className="flex-grow ml-80 p-8 pt-4">
                    {isStudentList ? (
                        <div className="max-w-6xl mx-auto">
                            <div className="glass p-8 rounded-[32px] shadow-sm border border-gray-100 mb-8 bg-white/80 backdrop-blur-xl">
                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
                                    {(!user?.branch || user.branch === 'All') && (
                                        <div className="flex flex-wrap gap-2">
                                            {['CS', 'EE', 'MT', 'CE', 'ME'].map(branch => (
                                                <button
                                                    key={branch}
                                                    onClick={() => setFilterBranch(filterBranch === branch ? '' : branch)}
                                                    className={`px-6 py-2.5 rounded-2xl font-black uppercase tracking-tighter text-xs transition-all transform active:scale-95 ${filterBranch === branch
                                                        ? 'bg-primary text-white shadow-lg shadow-primary/20 scale-105'
                                                        : 'bg-gray-50 border border-gray-100 text-gray-400 hover:border-primary hover:text-primary hover:bg-white'
                                                        }`}
                                                >
                                                    {branch}
                                                </button>
                                            ))}
                                            {filterBranch && (
                                                <button
                                                    onClick={() => setFilterBranch('')}
                                                    className="px-4 py-2 text-xs font-black text-rose-500 hover:text-rose-600 transition-colors uppercase tracking-widest"
                                                >
                                                    Clear filter
                                                </button>
                                            )}
                                        </div>
                                    )}

                                    <div className="relative flex-grow max-w-md w-full">
                                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                                        <input
                                            type="text"
                                            placeholder="Quick search student or enroll no..."
                                            className="w-full pl-12 pr-4 py-4 bg-gray-50/50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all font-medium"
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center gap-8">
                                    <div className="flex -space-x-4">
                                        {[1, 2, 3, 4].map(i => (
                                            <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-gray-200 flex items-center justify-center text-[10px] font-black text-gray-400">
                                                <Users size={16} />
                                            </div>
                                        ))}
                                    </div>
                                    <div>
                                        <p className="text-xl font-black text-gray-900 leading-none">
                                            {stats.total} <span className="text-gray-400 text-sm font-bold uppercase tracking-widest ml-1">{filterBranch || 'Total'} Students</span>
                                        </p>
                                        <p className="text-xs font-bold text-emerald-500 mt-1 uppercase tracking-tighter">
                                            {stats.updated} profiles fully completed & verified
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {loading ? (
                                <div className="bg-white rounded-3xl p-20 text-center border border-gray-100 shadow-sm flex flex-col items-center gap-4">
                                    <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                                    <p className="font-black text-gray-400 uppercase tracking-widest text-xs">Syncing Database...</p>
                                </div>
                            ) : filteredStudents.length === 0 ? (
                                <div className="bg-white rounded-[40px] p-20 text-center border-2 border-dashed border-gray-100">
                                    <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                        <Search size={40} className="text-gray-200" />
                                    </div>
                                    <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">No Match Found</h3>
                                    <p className="text-gray-400 font-medium max-w-xs mx-auto mt-2">Try adjusting your filters or search keywords to find what you're looking for.</p>
                                </div>
                            ) : (
                                <div className="bg-white rounded-[40px] shadow-sm border border-gray-100 overflow-hidden">
                                    <table className="w-full text-left">
                                        <thead className="bg-gray-50/50 border-b border-gray-100">
                                            <tr>
                                                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Identity & Registration</th>
                                                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Academic Track</th>
                                                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Status</th>
                                                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {filteredStudents.map(student => (
                                                <tr key={student.id} className="hover:bg-blue-50/20 transition-all group">
                                                    <td className="px-8 py-6">
                                                        <div className="font-black text-gray-900 leading-none mb-1 group-hover:text-primary transition-colors">{student.fullName || 'INCOMPLETE PROFILE'}</div>
                                                        <div className="text-xs font-mono font-bold text-gray-400 tracking-tighter uppercase">{student.enrollmentNumber || 'NO ENROLL ID'}</div>
                                                    </td>
                                                    <td className="px-8 py-6 text-center">
                                                        <div className="text-xs font-black text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-100 inline-block uppercase tracking-tighter">
                                                            {student.branch || 'PENDING'}
                                                        </div>
                                                        <div className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-widest italic">{student.semester ? `Semester ${student.semester}` : 'Term Unknown'}</div>
                                                    </td>
                                                    <td className="px-8 py-6 text-center">
                                                        <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm ring-1 ring-inset ${student.fullName ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-amber-50 text-amber-700 ring-amber-200'
                                                            }`}>
                                                            {student.fullName ? 'Verified' : 'Pending'}
                                                        </span>
                                                    </td>
                                                    <td className="px-8 py-6">
                                                        <div className="flex items-center justify-end gap-3">
                                                            <button
                                                                onClick={() => navigate(`/student-details/${student.id}`)}
                                                                className="p-3 bg-white border border-gray-200 text-gray-500 hover:border-primary hover:text-primary rounded-2xl transition-all shadow-sm active:scale-95"
                                                                title="View Full Identity"
                                                            >
                                                                <Eye size={18} />
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    if (student.fullName) {
                                                                        StudentService.downloadResume(student.id, student.fullName);
                                                                    } else {
                                                                        alert('Identity verification is pending');
                                                                    }
                                                                }}
                                                                className="flex items-center gap-2 bg-primary text-white px-5 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:shadow-xl hover:shadow-primary/30 transition-all active:scale-95 disabled:opacity-20 disabled:grayscale"
                                                                disabled={!student.fullName}
                                                            >
                                                                <Download size={16} />
                                                                Export CV
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="max-w-6xl mx-auto rounded-[40px] shadow-sm border border-gray-100 p-0 overflow-hidden bg-white">
                            <ManageStaff user={user} isEmbedded={true} />
                        </div>
                    )}
                </main>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="max-w-7xl mx-auto px-4 pt-[140px] pb-8 flex items-center justify-center min-h-[500px]">
                <div className="text-center">
                    <p className="text-gray-500">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-gray-50/50 pt-[80px]">
            {/* Fixed Sidebar */}
            <aside className="w-80 bg-white border-r border-gray-100 flex flex-col fixed h-[calc(100vh-80px)] overflow-y-auto z-40">
                <div className="p-8 flex flex-col h-full">
                    {/* Identity Section */}
                    <div className="mb-10">
                        <h1 className="text-2xl font-black text-gray-900 leading-tight mb-1">
                            Welcome, <span className="text-primary">{studentProfile?.fullName?.split(' ')[0] || user?.username || 'Student'}</span>
                        </h1>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest italic">Personal Career Portal</p>
                    </div>

                    {/* Navigation Menu */}
                    <div className="space-y-3 flex-grow">
                        <button
                            onClick={() => navigate('/profile')}
                            className="w-full flex items-center justify-between px-5 py-4 bg-blue-50 text-blue-700 rounded-2xl font-bold border border-blue-100 hover:bg-blue-600 hover:text-white transition-all group shadow-sm hover:shadow-blue-200"
                        >
                            <div className="flex items-center gap-3">
                                <Users size={20} className="group-hover:scale-110 transition-transform" />
                                <span>Build Profile</span>
                            </div>
                            <ChevronRight size={16} className="opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-x-1" />
                        </button>

                        <button
                            onClick={() => navigate('/placement-updates')}
                            className="w-full flex items-center justify-between px-5 py-4 bg-purple-50 text-purple-700 rounded-2xl font-bold border border-purple-100 hover:bg-purple-600 hover:text-white transition-all group shadow-sm hover:shadow-purple-200"
                        >
                            <div className="flex items-center gap-3">
                                <TrendingUp size={20} className="group-hover:scale-110 transition-transform" />
                                <span>Placement Drives</span>
                            </div>
                            <ChevronRight size={16} className="opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-x-1" />
                        </button>

                        <button
                            onClick={() => {
                                if (studentProfile?.id && studentProfile?.fullName) {
                                    StudentService.downloadResume(studentProfile.id, studentProfile.fullName);
                                } else {
                                    alert('Please complete your profile first');
                                }
                            }}
                            className="w-full flex items-center justify-between px-5 py-4 bg-indigo-50 text-indigo-700 rounded-2xl font-bold border border-indigo-100 hover:bg-indigo-600 hover:text-white transition-all group shadow-sm hover:shadow-indigo-200"
                        >
                            <div className="flex items-center gap-3">
                                <Download size={20} className="group-hover:scale-110 transition-transform" />
                                <span>Get Resume PDF</span>
                            </div>
                            <ExternalLink size={16} className="opacity-0 group-hover:opacity-100 transition-all" />
                        </button>
                    </div>

                    {/* Profile Progress Card */}
                    <div className="space-y-4 pt-8 border-t border-gray-100">
                        <div className={`rounded-3xl p-6 text-white shadow-xl relative overflow-hidden group ${studentProfile?.fullName ? 'bg-gradient-to-br from-emerald-600 to-green-500 shadow-green-100' : 'bg-gradient-to-br from-amber-600 to-orange-500 shadow-orange-100'}`}>
                            <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                                <GraduationCap size={120} />
                            </div>
                            <div className="relative z-10 flex flex-col gap-3">
                                <div className="flex justify-between items-center">
                                    <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Identity Status</p>
                                    <span className="p-1 bg-white/20 rounded-lg">
                                        {studentProfile?.fullName ? <CheckCircle size={14} /> : <Clock size={14} />}
                                    </span>
                                </div>
                                <p className="text-xl font-black leading-none">{studentProfile?.fullName ? 'Verified Profile' : 'Pending Update'}</p>
                                <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden mt-2">
                                    <div
                                        className="h-full bg-white transition-all duration-1000"
                                        style={{ width: studentProfile?.fullName ? '100%' : '30%' }}
                                    ></div>
                                </div>
                                <p className="text-[10px] font-bold opacity-80 italic">
                                    {studentProfile?.fullName ? 'Your digital resume is active.' : 'Complete profile to unlock resume.'}
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center justify-center gap-3 p-4 bg-rose-50 text-rose-600 rounded-2xl border border-rose-100 hover:bg-rose-600 hover:text-white transition-all shadow-sm font-black text-xs uppercase tracking-widest active:scale-95"
                        >
                            <LogOut size={18} />
                            <span>Sign Out</span>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-grow ml-80 p-8 pt-4">
                <div className="max-w-5xl mx-auto space-y-8">
                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 hover:shadow-xl hover:border-blue-100 transition-all group">
                            <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                <TrendingUp size={28} />
                            </div>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Applied Drives</p>
                            <h3 className="text-4xl font-black text-gray-900">{(applications || []).length}</h3>
                            <div className="mt-4 flex items-center gap-2 text-emerald-500 font-bold text-xs uppercase tracking-tighter">
                                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                                Active Trackers
                            </div>
                        </div>

                        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 hover:shadow-xl hover:border-emerald-100 transition-all group">
                            <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                <CheckCircle size={28} />
                            </div>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Shortlisted</p>
                            <h3 className="text-4xl font-black text-gray-900">{(applications || []).filter(a => a.status === 'SHORTLISTED').length}</h3>
                            <div className="mt-4 flex items-center gap-2 text-indigo-500 font-bold text-xs uppercase tracking-tighter">
                                <TrendingUp size={12} /> Progressing
                            </div>
                        </div>

                        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 hover:shadow-xl hover:border-purple-100 transition-all group">
                            <div className="w-14 h-14 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                <MessageSquare size={28} />
                            </div>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Feedback</p>
                            <h3 className="text-4xl font-black text-gray-900">{(applications || []).filter(a => a.status === 'SELECTED').length}</h3>
                            <div className="mt-4 flex items-center gap-2 text-purple-500 font-bold text-xs uppercase tracking-tighter">
                                <GraduationCap size={12} /> Hired / Selected
                            </div>
                        </div>
                    </div>

                    {/* Bottom Split Layout */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Recent Activity Card */}
                        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
                            <div className="flex justify-between items-center mb-8">
                                <h4 className="text-xl font-black text-gray-900 tracking-tight flex items-center gap-3 uppercase text-sm">
                                    <Clock className="text-primary" size={20} />
                                    Journey Log
                                </h4>
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Real-time update</span>
                            </div>
                            <div className="space-y-8">
                                <div className="relative pl-8 border-l-2 border-emerald-100">
                                    <div className="absolute -left-[9px] top-0 w-4 h-4 bg-emerald-500 rounded-full border-4 border-white shadow-sm" />
                                    <p className="text-sm font-black text-gray-900 uppercase tracking-tighter">Profile Initialized</p>
                                    <p className="text-xs text-gray-500 font-medium mt-1">Successfully registered on the Sanjay Gandhi Polytechnic Placement Portal.</p>
                                    <span className="text-[9px] font-bold text-gray-400 uppercase mt-2 block tracking-widest">Historical node</span>
                                </div>
                                <div className="relative pl-8 border-l-2 border-blue-100 pb-2">
                                    <div className="absolute -left-[9px] top-0 w-4 h-4 bg-blue-500 rounded-full border-4 border-white shadow-sm" />
                                    <p className="text-sm font-black text-gray-900 uppercase tracking-tighter">New Opportunities Logged</p>
                                    <p className="text-xs text-gray-500 font-medium mt-1">Found <span className="text-blue-600 font-black">{(applications || []).length + 3}</span> matching drives in your department recently.</p>
                                    <span className="text-[9px] font-bold text-gray-400 uppercase mt-2 block tracking-widest">Active node</span>
                                </div>
                            </div>
                        </div>

                        {/* Quick Tips Card */}
                        <div className="bg-gradient-to-br from-indigo-900 to-slate-900 p-8 rounded-[40px] text-white shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                            <div className="relative z-10">
                                <h4 className="text-xl font-black tracking-tight mb-6 uppercase text-sm">Pro Tips for Success</h4>
                                <div className="space-y-6">
                                    <div className="flex gap-4">
                                        <div className="p-3 bg-white/10 rounded-2xl">
                                            <FileSpreadsheet size={20} className="text-indigo-300" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-black uppercase tracking-wider mb-1">Resume Polish</p>
                                            <p className="text-[11px] opacity-70 leading-relaxed font-medium">Add your high-quality projects to stand out to recruiters during the shortlisting phase.</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-4">
                                        <div className="p-3 bg-white/10 rounded-2xl">
                                            <TrendingUp size={20} className="text-indigo-300" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-black uppercase tracking-wider mb-1">Stay Active</p>
                                            <p className="text-[11px] opacity-70 leading-relaxed font-medium">Regularly check "Placement Drives" for limited-time internship opportunities.</p>
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => navigate('/placement-updates')}
                                    className="w-full mt-10 py-4 bg-white text-indigo-900 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-indigo-50 transition-colors shadow-xl"
                                >
                                    Explore Drives
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
