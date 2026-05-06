import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLocation, useNavigate } from 'react-router-dom';
import PlacementService from '../services/placement.service';
import StudentService from '../services/student.service';
import {
    Building2, FileEdit, Users, CheckCircle2, XCircle, Plus, Edit2, ChevronRight, Briefcase, ArrowLeft, Eye, ExternalLink, Download, Trash2, UploadCloud
} from 'lucide-react';
import * as XLSX from 'xlsx';

const StatCard = ({ icon, label, value, color, onClick }) => (
    <div
        onClick={onClick}
        className={`bg-white rounded-xl p-6 shadow-sm border border-gray-100 flex flex-col items-center justify-center hover:shadow-md transition-shadow cursor-pointer transform hover:scale-105 active:scale-95`}
    >
        <div className={`p-3 rounded-lg bg-${color}-50 text-${color}-600 mb-2`}>
            {icon}
        </div>
        <span className="font-semibold text-gray-600 mb-1 text-center">{label}</span>
        <span className={`text-4xl font-bold text-${color}-600`}>{value}</span>
    </div>
);

const PlacementUpdates = () => {
    const { user } = useAuth();
    const isStaff = user?.roles?.some(r => ['ROLE_HOD', 'ROLE_TPO', 'ROLE_PRINCIPAL'].includes(r));
    const isTPO = user?.roles?.some(r => r === 'ROLE_TPO');
    const navigate = useNavigate();

    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [studentProfile, setStudentProfile] = useState(null);
    const [filterType, setFilterType] = useState('ALL'); // 'ALL' or 'INTERNSHIP'
    const [loading, setLoading] = useState(true);

    // TPO Management States
    const [showJobModal, setShowJobModal] = useState(false);
    const [selectedJob, setSelectedJob] = useState(null);
    const [jobForm, setJobForm] = useState({
        companyName: '', role: '', description: '', startDate: '', deadline: '', status: 'OPEN', logoUrl: '', googleFormUrl: '', circularFile: '', branch: 'All', type: 'PLACEMENT'
    });

    const [selectedJobApps, setSelectedJobApps] = useState([]);
    const [showAppsModal, setShowAppsModal] = useState(false);
    const [selectedBranch, setSelectedBranch] = useState('All');
    const [stats, setStats] = useState({ totalCompanies: 0, totalApplications: 0, totalShortlisted: 0, totalOffers: 0 });

    // Status update internal state
    const [statusEnrollment, setStatusEnrollment] = useState('');
    const [statusValue, setStatusValue] = useState('SHORTLISTED');

    // Details Dashboard States
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [detailTitle, setDetailTitle] = useState('');
    const [detailData, setDetailData] = useState([]);
    const [detailLoading, setDetailLoading] = useState(false);

    // New Dashboards States
    const [showShortlistDash, setShowShortlistDash] = useState(false);
    const [showSelectedDash, setShowSelectedDash] = useState(false);
    const [showInternshipDash, setShowInternshipDash] = useState(false);
    const [showRejectedDash, setShowRejectedDash] = useState(false);
    const [dashData, setDashData] = useState([]);
    const [dashLoading, setDashLoading] = useState(false);
    const [dashCompanyFilter, setDashCompanyFilter] = useState('All');

    // Excel Upload States
    const [uploadJobId, setUploadJobId] = useState('');
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [pendingExcelData, setPendingExcelData] = useState(null);
    const [uploadType, setUploadType] = useState(''); // 'SHORTLISTED', 'SELECTED', 'REJECTED'
    const [uploading, setUploading] = useState(false);

    // Application Confirmation States
    const [showApplyModal, setShowApplyModal] = useState(false);
    const [applyingJob, setApplyingJob] = useState(null);
    const [applyStatus, setApplyStatus] = useState('idle'); // 'idle', 'applying', 'success'
    const [formOpened, setFormOpened] = useState(false);
    const [formSubmitted, setFormSubmitted] = useState(false);

    // Circular Preview States
    const [showCircularPreviewModal, setShowCircularPreviewModal] = useState(false);
    const [circularPreviewJob, setCircularPreviewJob] = useState(null);




    const location = useLocation();

    useEffect(() => {
        // Auto-set branch for HOD if not already set
        if (user?.roles?.includes('ROLE_HOD') && user?.branch && selectedBranch === 'All') {
            setSelectedBranch(user.branch);
            return; // useEffect will re-run with new selectedBranch
        }

        loadData();
        // Check for ?action=add in URL
        const params = new URLSearchParams(location.search);
        if (params.get('action') === 'add' && isTPO) {
            openJobModal();
        }
    }, [user, location, selectedBranch]);

    const loadData = async () => {
        setLoading(true);
        try {
            const jobsRes = await PlacementService.getAllJobs();
            const jobsList = jobsRes.data || [];

            // 1. Set Jobs immediately
            setJobs(jobsList);

            // 2. Set Basic Stats (Total Companies) immediately to prevent "0" while loading detail
            setStats(prev => ({
                ...prev,
                totalCompanies: jobsList.length
            }));

            if (isStaff || !user) {
                try {
                    const branchParam = selectedBranch === 'All' ? null : selectedBranch;
                    const statsRes = await PlacementService.getTPOStats(branchParam);
                    setStats(prev => ({
                        ...prev,
                        ...statsRes.data,
                        totalCompanies: jobsList.length // Ensure sync
                    }));
                } catch (e) { console.error("TPO Stats Error", e); }
            } else if (user?.id) {
                try {
                    const profRes = await StudentService.getMyProfile(user.id);
                    setStudentProfile(profRes.data);

                    if (profRes.data?.id) {
                        const appsRes = await PlacementService.getStudentApplications(profRes.data.id);
                        setApplications(appsRes.data);

                        try {
                            const statsRes = await PlacementService.getStudentStats(profRes.data.id);
                            setStats(prev => ({
                                ...prev,
                                totalCompanies: jobsList.length,
                                totalApplications: statsRes.data.myApplications || 0,
                                totalShortlisted: statsRes.data.shortlisted || 0,
                                totalOffers: statsRes.data.offers || 0
                            }));
                        } catch (statErr) {
                            console.error("Student Stats Error", statErr);
                            // Fallback: If stats API fails, calculate from local applications array
                            const apps = appsRes.data || [];
                            setStats(prev => ({
                                ...prev,
                                totalCompanies: jobsList.length,
                                totalApplications: apps.length,
                                totalShortlisted: apps.filter(a => a.status === 'SHORTLISTED').length,
                                totalOffers: apps.filter(a => a.status === 'SELECTED').length
                            }));
                        }
                    }
                } catch (e) {
                    console.log("Profile not ready yet or error:", e);
                }
            }
        } catch (err) {
            console.error("Critical Load Error:", err);
        } finally {
            setLoading(false);
        }
    };

    // --- TPO Functions ---

    const handleCreateJob = async (e) => {
        e.preventDefault();
        try {
            console.log("Creating job data:", jobForm);
            await PlacementService.createJob(jobForm);
            setShowJobModal(false);
            setJobForm({});
            loadData();
        } catch (err) {
            console.error("Create Error:", err);
            alert('Failed to create job');
        }
    };

    const handleEditJob = async (e) => {
        e.preventDefault();
        try {
            console.log("Saving job data:", jobForm);
            await PlacementService.updateJob(selectedJob.id, jobForm);
            setShowJobModal(false);
            setJobForm({});
            setSelectedJob(null);
            loadData();
        } catch (err) {
            console.error("Save Error:", err);
            alert('Failed to update job');
        }
    };

    const openJobModal = (job = null) => {
        if (job) {
            setSelectedJob(job);
            setJobForm({
                ...job,
                circularFile: job.circularFile || ''
            });
        } else {
            setSelectedJob(null);
            setJobForm({ companyName: '', role: '', description: '', startDate: '', deadline: '', status: 'OPEN', googleFormUrl: '', circularFile: '', branch: 'All', type: 'PLACEMENT' });
        }
        setShowJobModal(true);
    };

    const handleCircularFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 10 * 1024 * 1024) { // 10MB limit
                alert("File size too large. Please select a file smaller than 10MB.");
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setJobForm(prev => ({ ...prev, circularFile: reader.result }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleDeleteJob = async (id, name) => {
        if (window.confirm(`Are you sure you want to delete ${name}? This will permanently remove all associated applications and data.`)) {
            try {
                console.log("Attempting to delete job with ID:", id);
                const response = await PlacementService.deleteJob(id);
                console.log("Delete response:", response.data);
                alert("Company deleted successfully");
                loadData();
            } catch (err) {
                console.error("Delete error details:", err);
                if (err.response?.status === 401) {
                    alert("Your session has expired. Please log out and log in again as a TPO.");
                    navigate('/login');
                } else {
                    const errorDetail = err.response?.data?.message || err.response?.data || err.message;
                    alert("Failed to delete company: " + errorDetail);
                }
            }
        }
    };

    const viewApplications = async (job) => {
        setSelectedJob(job);
        try {
            const res = await PlacementService.getJobApplications(job.id);
            setSelectedJobApps(res.data);
            setShowAppsModal(true);
        } catch (err) { alert("Error fetching applications"); }
    };


    const handleStatusUpdate = async () => {
        if (!statusEnrollment) return alert("Enter Register No!");
        try {
            await PlacementService.updateApplicationStatus(selectedJob.id, statusEnrollment, statusValue);
            alert("Status Updated!");

            // Refresh applications list
            const res = await PlacementService.getJobApplications(selectedJob.id);
            setSelectedJobApps(res.data);

            setStatusEnrollment('');
        } catch (err) {
            alert(err.response?.data?.message || "Failed to update status");
        }
    };
    const openNewDashboard = async (type) => {
        setDashLoading(true);
        setDashCompanyFilter('All');
        if (type === 'shortlist') { setShowShortlistDash(true); setFilterType('ALL'); }
        if (type === 'selected') { setShowSelectedDash(true); setFilterType('ALL'); }
        if (type === 'rejected') { setShowRejectedDash(true); setFilterType('ALL'); }
        if (type === 'internship') setShowInternshipDash(true);

        try {
            const res = await PlacementService.getAllApplications();
            let allApps = res.data || [];

            // Branch filtering for Staff
            const activeBranchFilter = (selectedBranch === 'All' && user?.roles?.includes('ROLE_HOD'))
                ? user.branch
                : selectedBranch;

            if (activeBranchFilter !== 'All') {
                allApps = allApps.filter(a => a.student?.branch === activeBranchFilter);
            }

            if (type === 'shortlist') setDashData(allApps.filter(a => a.status === 'SHORTLISTED'));
            if (type === 'selected') setDashData(allApps.filter(a => a.status === 'SELECTED' || a.status === 'OFFERED'));
            if (type === 'rejected') setDashData(allApps.filter(a => a.status === 'REJECTED'));
            if (type === 'internship') {
                setFilterType('INTERNSHIP');
                setDashData(allApps.filter(a => {
                    const job = a.jobPosting;
                    if (!job) return false;
                    return job.type === 'INTERNSHIP' ||
                        `${job.companyName} ${job.role}`.toLowerCase().includes('intern');
                }));
            }

        } catch (err) {
            console.error("Dashboard Load Error", err);
        } finally {
            setDashLoading(false);
        }
    };

    const downloadDashExcel = (title) => {
        if (!dashData || dashData.length === 0) return;

        // Header Structure based on Screenshot
        const collegeHeader = ["SANJAY GANDHI POLYTECHNIC, BALLARI"];
        const subHeaders = [
            "SI", "Register", "Name of student", "Placed in Company", "Internship",
            "Ge", "Bran", "Prefer after Dip", "Date of Birth",
            "% SSLC", "SSLC passing year", "PUC %", "year of passing",
            "ITI %", "year of passing", "1r sem", "2r sem", "3r sem", "4t sem",
            "Diploma Agg", "No of Back", "History of Back", "Mobile No",
            "Alternative Contact", "Em ID", "Address"
        ];

        // Map data rows with all student fields
        const dataRows = dashData
            .filter(app => dashCompanyFilter === 'All' || app.jobPosting?.companyName === dashCompanyFilter)
            .map((app, index) => [
                index + 1,
                app.student?.enrollmentNumber || '',
                app.student?.fullName || '',
                '-', // Placed in Company
                app.jobPosting?.companyName || '-',
                app.student?.gender || '',
                app.student?.branch || '',
                app.student?.preference || '',
                app.student?.dob || '',
                app.student?.sslcPercentage || '',
                app.student?.sslcYear || '',
                app.student?.pucPercentage || '',
                app.student?.pucYear || '',
                app.student?.itiPercentage || '',
                app.student?.itiYear || '',
                app.student?.diplomaSem1 || '',
                app.student?.diplomaSem2 || '',
                app.student?.diplomaSem3 || '',
                app.student?.diplomaSem4 || '',
                app.student?.diplomaAggregate || '',
                app.student?.currentBacklogs || '',
                app.student?.historyBacklogs || '',
                app.student?.phone || '',
                app.student?.altPhone || '',
                app.student?.email || '',
                app.student?.address || ''
            ]);

        // Create Worksheet
        const wsData = [
            collegeHeader,
            subHeaders,
            ...dataRows
        ];

        const ws = XLSX.utils.aoa_to_sheet(wsData);

        // Styling: Column Widths
        const colWidths = [
            { wch: 4 }, { wch: 15 }, { wch: 25 }, { wch: 15 }, { wch: 15 },
            { wch: 4 }, { wch: 6 }, { wch: 12 }, { wch: 12 }, { wch: 8 },
            { wch: 10 }, { wch: 8 }, { wch: 10 }, { wch: 8 }, { wch: 10 },
            { wch: 7 }, { wch: 7 }, { wch: 7 }, { wch: 7 }, { wch: 10 },
            { wch: 8 }, { wch: 10 }, { wch: 12 }, { wch: 15 }, { wch: 20 }, { wch: 30 }
        ];
        ws['!cols'] = colWidths;

        // Merge college header
        if (!ws['!merges']) ws['!merges'] = [];
        ws['!merges'].push({ s: { r: 0, c: 0 }, e: { r: 0, c: subHeaders.length - 1 } });

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Registry");

        // Use precise filename for TPO records
        const fileName = `Registry_${title}_${new Date().toISOString().split('T')[0]}.xlsx`;
        XLSX.writeFile(wb, fileName);
    };

    const triggerUpload = (type) => {
        setUploadType(type);
        document.getElementById('excel-upload-input').click();
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            try {
                const bstr = evt.target.result;
                const wb = XLSX.read(bstr, { type: 'binary' });
                const wsname = wb.SheetNames[0];
                const ws = wb.Sheets[wsname];
                const data = XLSX.utils.sheet_to_json(ws);

                if (data.length === 0) return alert("Excel file is empty!");

                // Extract enrollment numbers (look for common column names)
                const enrollments = data.map(row => {
                    const key = Object.keys(row).find(k =>
                        k.toLowerCase().includes('register') ||
                        k.toLowerCase().includes('enrollment') ||
                        k.toLowerCase().includes('roll') ||
                        k.toLowerCase().includes('no')
                    );
                    return row[key] ? String(row[key]).trim().toUpperCase() : null;
                }).filter(Boolean);

                if (enrollments.length === 0) return alert("No Register Numbers found in Excel! Please ensure a 'Register No' column exists.");

                setPendingExcelData(enrollments);
                setShowUploadModal(true);
            } catch (err) {
                alert("Failed to parse Excel file.");
            }
        };
        reader.readAsBinaryString(file);
        e.target.value = ''; // Reset input
    };

    const processBulkUpload = async () => {
        if (!uploadJobId || !pendingExcelData) return alert("Please select a company!");
        setUploading(true);
        let success = 0;
        let fail = 0;

        try {
            for (const enrollment of pendingExcelData) {
                try {
                    await PlacementService.updateApplicationStatus(uploadJobId, enrollment, uploadType);
                    success++;
                } catch (e) {
                    fail++;
                }
            }
            alert(`Upload Complete!\nSuccess: ${success}\nFailed: ${fail}`);
            setShowUploadModal(false);
            setPendingExcelData(null);
            setUploadJobId('');
            // Refresh data
            const typeKey = uploadType === 'SHORTLISTED' ? 'shortlist' : uploadType === 'SELECTED' ? 'selected' : 'rejected';
            openNewDashboard(typeKey);
        } catch (err) {
            alert("An error occurred during bulk update.");
        } finally {
            setUploading(false);
        }
    };

    const downloadExcel = () => {
        if (!selectedJobApps || selectedJobApps.length === 0) {
            alert("No data to download!");
            return;
        }

        const data = selectedJobApps.map(app => ({
            "Student Name": app.student?.fullName || 'N/A',
            "Register No": app.student?.enrollmentNumber || 'N/A',
            "Branch": app.student?.branch || '-',
            "Phone": app.student?.phone || '-',
            "Status": app.status || 'REGISTERED'
        }));

        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Applications");
        XLSX.writeFile(wb, `${selectedJob.companyName}_Applicants.xlsx`);
    };

    const handleCardClick = async (type) => {
        if (!isStaff) {
            // Students can click too, but maybe just scroll to table or show their own stuff
            return;
        }

        setDetailLoading(true);
        setShowDetailModal(true);

        let title = '';
        let filter = null;

        if (type === 'companies') {
            title = 'All Companies / Jobs';
            setDetailTitle(title);
            setDetailData(jobs.map(j => ({
                name: j.companyName,
                role: j.role,
                status: j.status,
                other: `Deadline: ${j.deadline}`
            })));
            setDetailLoading(false);
            return;
        }

        try {
            const res = await PlacementService.getAllApplications();
            let allApps = res.data || [];

            // Filter apps by branch if selected
            // Use user.branch as fallback for HODs if selectedBranch is still 'All'
            const activeBranchFilter = (selectedBranch === 'All' && user?.roles?.includes('ROLE_HOD'))
                ? user.branch
                : selectedBranch;

            if (activeBranchFilter !== 'All') {
                allApps = allApps.filter(a => a.student?.branch === activeBranchFilter);
                title = `${title} (${activeBranchFilter})`;
            }

            if (type === 'applications') {
                setDetailData(allApps);
            } else if (type === 'shortlisted') {
                setDetailData(allApps.filter(a => a.status === 'SHORTLISTED'));
            } else if (type === 'offers') {
                setDetailData(allApps.filter(a => a.status === 'SELECTED' || a.status === 'OFFERED'));
            }

            setDetailTitle(title);
        } catch (err) {
            console.error("Error fetching detail data", err);
        } finally {
            setDetailLoading(false);
        }
    };

    const downloadDetailExcel = () => {
        if (!detailData || detailData.length === 0) return;

        let data = [];
        if (detailTitle.includes('Companies')) {
            data = detailData.map(d => ({ Company: d.name, Role: d.role, Status: d.status, Info: d.other }));
        } else {
            data = detailData.map(app => ({
                "Student Name": app.student?.fullName || 'N/A',
                "Register No": app.student?.enrollmentNumber || 'N/A',
                "Branch": app.student?.branch || '-',
                "Company": app.jobPosting?.companyName || '-',
                "Status": app.status || 'REGISTERED'
            }));
        }

        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Details");
        XLSX.writeFile(wb, `${detailTitle.replace(/\s+/g, '_')}.xlsx`);
    };

    // --- Student Functions --- 

    const handleApply = (job) => {
        // 1. Require authentication
        if (!user) {
            alert("Please login as a student to register for this drive.");
            navigate('/login');
            return;
        }

        if (!studentProfile?.id) {
            alert("Please complete your profile first to register!");
            navigate('/profile');
            return;
        }

        // 2. CHECK DEADLINE
        if (job.deadline) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const deadlineDate = new Date(job.deadline);
            deadlineDate.setHours(23, 59, 59, 999);
            if (today > deadlineDate || job.status === 'CLOSED') {
                alert(`⚠️ Registration Closed!\n\nThe deadline for ${job.companyName} was ${job.deadline}.`);
                return;
            }
        }

        // 3. CHECK FORM URL
        if (!job.googleFormUrl || job.googleFormUrl.trim() === "") {
            alert("⚠️ Registration Form Not Found! Contact the Placement Cell.");
            return;
        }

        // Set state to show modal instead of window.confirm
        setApplyingJob(job);
        setApplyStatus('idle');
        setFormOpened(false); // Reset for new click
        setFormSubmitted(false); // Reset for new click
        setShowApplyModal(true);
    };



    const confirmRegistration = async () => {
        if (!applyingJob || !studentProfile?.id) return;

        setApplyStatus('applying');
        try {
            await PlacementService.applyForJob(applyingJob.id, studentProfile.id);
            setApplyStatus('success');
            setTimeout(() => {
                setShowApplyModal(false);
                setApplyingJob(null);
                setApplyStatus('idle');
                loadData();
            }, 2000);
        } catch (err) {
            console.error("Registration error:", err);
            setApplyStatus('idle');
            const errorMsg = err.response?.data?.message || "Failed to confirm registration. Please try again.";
            alert(errorMsg);
        }
    };


    const getMyStatus = (jobId) => {
        const app = applications.find(a => a.jobPosting?.id === jobId);
        return app ? app.status : null;
    };

    // --- Render Helpers ---

    const getStatusBadge = (status) => {
        const colors = {
            'OPEN': 'bg-green-100 text-green-700',
            'CLOSED': 'bg-red-100 text-red-700',
            'REGISTERED': 'bg-blue-600 text-white shadow-sm ring-1 ring-blue-700/10 font-black px-4',
            'SHORTLISTED': 'bg-orange-100 text-orange-700',
            'SELECTED': 'bg-green-100 text-green-800 border border-green-200',
            'REJECTED': 'bg-red-50 text-red-600',
        };
        const statusLabel = status === 'APPLIED' ? 'REGISTERED' : status;
        return <span className={`px-3 py-1 rounded-full text-[10px] md:text-xs font-bold uppercase tracking-wider transition-all duration-300 ${colors[status] || (status === 'APPLIED' ? colors['REGISTERED'] : 'bg-gray-100')}`}>{statusLabel}</span>;
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading placement data...</div>;

    return (
        <div className="min-h-screen bg-gray-50 pb-12 pt-[140px]">
            {/* Header */}
            <div className="bg-white/80 backdrop-blur-md sticky top-[80px] z-[40] border-b border-gray-100 transition-all">
                <div className="container mx-auto px-4 py-6">
                    {/* Back Button - Top Aligned */}
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 text-gray-500 hover:text-purple-600 mb-4 font-bold transition-all group w-fit text-sm"
                    >
                        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                        <span>Back to Previous</span>
                    </button>

                    <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-6">
                        <div>
                            <h1 className="text-4xl font-black text-gray-900 tracking-tight leading-none mb-2">
                                {!isStaff && studentProfile?.fullName ? (
                                    <>Welcome, {studentProfile.fullName.split(' ')[0]}</>
                                ) : (
                                    'Placement Dashboard'
                                )}
                            </h1>
                            <div className="flex flex-wrap items-center gap-3">
                                <p className="text-gray-500 font-medium">Manage drives and registrations</p>

                                {(user?.roles?.includes('ROLE_PRINCIPAL') || user?.roles?.includes('ROLE_TPO')) && (
                                    <div className="flex items-center gap-2 bg-purple-50 px-4 py-1.5 rounded-full border border-purple-100 shadow-sm">
                                        <label className="text-[10px] font-black text-purple-700 uppercase tracking-widest">Department:</label>
                                        <select
                                            className="bg-transparent border-none outline-none text-xs font-bold text-purple-900 cursor-pointer pr-2"
                                            value={selectedBranch}
                                            onChange={(e) => setSelectedBranch(e.target.value)}
                                        >
                                            <option value="All">All Students</option>
                                            <option value="Computer Science">Computer Science (CS)</option>
                                            <option value="Electrical Engineering">Electrical Engineering (EE)</option>
                                            <option value="Mechanical Engineering">Mechanical Engineering (ME)</option>
                                            <option value="Civil Engineering">Civil Engineering (CE)</option>
                                            <option value="Metallurgy">Metallurgy (MT)</option>
                                        </select>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            {isTPO && (
                                <>
                                    <button
                                        onClick={() => navigate('/dashboard')}
                                        className="flex items-center gap-2 bg-white text-gray-700 px-5 py-2.5 rounded-xl font-bold hover:bg-gray-50 transition-all border border-gray-200 shadow-sm"
                                    >
                                        <Eye size={18} className="text-gray-400" /> Dashboard
                                    </button>
                                    <button
                                        onClick={() => openJobModal()}
                                        className="flex items-center gap-2 bg-purple-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-purple-700 hover:shadow-lg hover:shadow-purple-200 transition-all transform active:scale-95 shadow-md"
                                    >
                                        <Plus size={18} /> Add Company
                                    </button>
                                    <button
                                        onClick={() => navigate('/company-forms')}
                                        className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-200 transition-all transform active:scale-95 shadow-md"
                                    >
                                        <FileEdit size={18} /> Company Form
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                {/* Stats Section (Visible to all, data varies) */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
                    <StatCard
                        icon={<Building2 size={24} />}
                        label="Total Companies"
                        value={stats.totalCompanies}
                        color="indigo"
                        onClick={() => handleCardClick('companies')}
                    />
                    <StatCard
                        icon={<FileEdit size={24} />}
                        label={isStaff ? "Total Registrations" : "My Registrations"}
                        value={stats.totalApplications}
                        color="blue"
                        onClick={() => handleCardClick('applications')}
                    />
                    <StatCard
                        icon={<Users size={24} />}
                        label="Shortlisted"
                        value={stats.totalShortlisted}
                        color="green"
                        onClick={() => handleCardClick('shortlisted')}
                    />
                    <StatCard
                        icon={<Briefcase size={24} />}
                        label="Offers Received"
                        value={stats.totalOffers}
                        color="purple"
                        onClick={() => handleCardClick('offers')}
                    />
                </div>


                {/* Main Table */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 bg-purple-50/30 flex flex-col md:flex-row justify-between items-center gap-4">
                        <h2 className="text-xl font-bold text-gray-800">Placement Drives</h2>

                        {isStaff && (
                            <div className="flex flex-wrap gap-2">
                                <button
                                    onClick={() => openNewDashboard('internship')}
                                    className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:shadow-lg hover:shadow-indigo-100 transition-all transform active:scale-95 shadow-sm border border-indigo-500"
                                >
                                    Internship Dashboard
                                </button>
                                <button
                                    onClick={() => openNewDashboard('shortlist')}
                                    className="px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:shadow-lg hover:shadow-orange-100 transition-all transform active:scale-95 shadow-sm border border-orange-400"
                                >
                                    Shortlist Dashboard
                                </button>
                                <button
                                    onClick={() => openNewDashboard('selected')}
                                    className="px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:shadow-lg hover:shadow-green-100 transition-all transform active:scale-95 shadow-sm border border-green-500"
                                >
                                    Selected Dashboard
                                </button>
                                <button
                                    onClick={() => openNewDashboard('rejected')}
                                    className="px-4 py-2 bg-gradient-to-r from-red-500 to-rose-600 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:shadow-lg hover:shadow-red-100 transition-all transform active:scale-95 shadow-sm border border-red-400"
                                >
                                    Rejected Dashboard
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50/50 text-left">
                                <tr>
                                    <th className="px-6 py-4 text-sm font-semibold text-gray-500">Company</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-gray-500">Role</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-gray-500">Status</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-gray-500">Start Date</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-gray-500">End Date</th>
                                    <th className="px-6 py-4 text-left font-semibold text-gray-600">Applicants</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-gray-500">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {jobs
                                    .filter(job => isStaff || !job.branch || job.branch === 'All' || job.branch.split(',').includes(studentProfile?.branch))
                                    .filter(job => {
                                        if (filterType === 'INTERNSHIP') {
                                            if (job.type === 'INTERNSHIP') return true;
                                            const searchStr = `${job.companyName} ${job.role}`.toLowerCase();
                                            return searchStr.includes('intern');
                                        }
                                        return true;
                                    })
                                    .map((job) => (
                                        <tr key={job.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4 font-semibold text-purple-700">
                                                <div className="flex items-center gap-3">
                                                    <img
                                                        src={job.logoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(job.companyName)}&background=random&color=fff`}
                                                        alt={job.companyName}
                                                        className="w-10 h-10 rounded-full object-cover border border-gray-100 shadow-sm bg-white"
                                                        onError={(e) => {
                                                            e.target.onerror = null;
                                                            e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(job.companyName)}&background=random&color=fff`;
                                                        }}
                                                    />
                                                    <span>{job.companyName}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-gray-600">{job.role}</td>
                                            <td className="px-6 py-4">{getStatusBadge(isStaff ? job.status : (getMyStatus(job.id) || job.status))}</td>
                                            <td className="px-6 py-4 text-gray-500">{job.startDate}</td>
                                            <td className="px-6 py-4 text-gray-500">{job.deadline}</td>
                                            <td className="px-6 py-4 text-gray-600 font-bold">
                                                {isStaff ? (
                                                    <button
                                                        onClick={() => viewApplications(job)}
                                                        className="text-blue-600 hover:text-blue-800 hover:underline focus:outline-none"
                                                        title="Click to view applicants"
                                                    >
                                                        {job.applicantCount || 0}
                                                    </button>
                                                ) : (
                                                    job.applicantCount || 0
                                                )}
                                            </td>
                                            <td className="px-6 py-4 flex gap-2">
                                                {!isStaff && (
                                                    <>
                                                        <div className="flex items-center gap-2">
                                                            {(() => {
                                                                const today = new Date();
                                                                today.setHours(0, 0, 0, 0);
                                                                const deadlineDate = new Date(job.deadline);
                                                                deadlineDate.setHours(23, 59, 59, 999);
                                                                const isExpired = today > deadlineDate || job.status === 'CLOSED';

                                                                if (getMyStatus(job.id)) {
                                                                    return (
                                                                        <span className="inline-flex items-center gap-1.5 text-blue-700 text-sm font-black bg-blue-50 px-4 py-1.5 rounded-full border border-blue-200 shadow-sm uppercase tracking-tighter">
                                                                            <CheckCircle2 size={16} className="text-blue-600" /> Registered
                                                                        </span>
                                                                    );
                                                                } else if (isExpired) {
                                                                    return (
                                                                        <span className="inline-flex items-center gap-1.5 text-red-600 text-xs font-black uppercase bg-red-50 px-3 py-1.5 rounded-lg border border-red-100 shadow-sm italic tracking-tight">
                                                                            <XCircle size={14} /> Deadline Passed
                                                                        </span>
                                                                    );
                                                                } else {
                                                                    return (
                                                                        <button
                                                                            onClick={() => {
                                                                                setCircularPreviewJob(job);
                                                                                setShowCircularPreviewModal(true);
                                                                            }}
                                                                            className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-bold rounded-xl hover:shadow-lg hover:scale-105 active:scale-95 transition-all shadow-md flex items-center gap-2"
                                                                        >
                                                                            <FileEdit size={16} /> View Circular
                                                                        </button>
                                                                    );
                                                                }
                                                            })()}
                                                        </div>
                                                    </>
                                                )}
                                                {isStaff && (
                                                    <div className="flex items-center gap-2">
                                                        {job.circularFile && (
                                                            <button
                                                                onClick={() => {
                                                                    setCircularPreviewJob(job);
                                                                    setShowCircularPreviewModal(true);
                                                                }}
                                                                className="px-4 py-2 bg-blue-50 text-blue-600 text-xs font-bold rounded-lg hover:bg-blue-100 transition-all border border-blue-200 flex items-center gap-1.5"
                                                                title="View Circular"
                                                            >
                                                                <FileEdit size={14} /> Circular
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={() => viewApplications(job)}
                                                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                                            title="View Applications"
                                                        >
                                                            <Eye size={18} />
                                                        </button>
                                                        {isTPO && (
                                                            <>
                                                                <button
                                                                    onClick={() => openJobModal(job)}
                                                                    className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-all"
                                                                    title="Edit / Add Form"
                                                                >
                                                                    <Edit2 size={18} />
                                                                </button>
                                                                {job.googleFormUrl && (
                                                                    <a
                                                                        href={job.googleFormUrl}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-all"
                                                                        title="Open Form"
                                                                    >
                                                                        <ExternalLink size={18} />
                                                                    </a>
                                                                )}
                                                                <button
                                                                    onClick={() => handleDeleteJob(job.id, job.companyName)}
                                                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                                                    title="Delete Company"
                                                                >
                                                                    <Trash2 size={18} />
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                {jobs.length === 0 && (
                                    <tr><td colSpan="5" className="p-8 text-center text-gray-500">No active placement drives.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* --- MODALS --- */}

            {/* Job Modal (Add/Edit) */}
            {showJobModal && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in p-4">
                    <div className="bg-white rounded-2xl p-8 max-w-lg w-full shadow-2xl scale-100 overflow-y-auto max-h-[90vh]">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold">{selectedJob ? 'Edit Company' : 'Add New Company'}</h3>
                            <button onClick={() => setShowJobModal(false)}><XCircle className="text-gray-400 hover:text-red-500" /></button>
                        </div>
                        <form onSubmit={selectedJob ? handleEditJob : handleCreateJob} className="space-y-4">
                            <div>
                                <label className="text-sm font-semibold text-gray-600">Company Name</label>
                                <input className="w-full p-2 border rounded mt-1 focus:ring-2 focus:ring-purple-500 outline-none" required value={jobForm.companyName || ''} onChange={e => setJobForm({ ...jobForm, companyName: e.target.value })} />
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-gray-600">Role</label>
                                <input className="w-full p-2 border rounded mt-1 focus:ring-2 focus:ring-purple-500 outline-none" required value={jobForm.role || ''} onChange={e => setJobForm({ ...jobForm, role: e.target.value })} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-semibold text-gray-600">Start Date</label>
                                    <input type="date" className="w-full p-2 border rounded mt-1 focus:ring-2 focus:ring-purple-500 outline-none" required value={jobForm.startDate || ''} onChange={e => setJobForm({ ...jobForm, startDate: e.target.value })} />
                                </div>
                                <div>
                                    <label className="text-sm font-semibold text-gray-600">Deadline</label>
                                    <input type="date" className="w-full p-2 border rounded mt-1 focus:ring-2 focus:ring-purple-500 outline-none" required value={jobForm.deadline || ''} onChange={e => setJobForm({ ...jobForm, deadline: e.target.value })} />
                                </div>
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-gray-600">Status</label>
                                <select className="w-full p-2 border rounded mt-1 focus:ring-2 focus:ring-purple-500 outline-none" value={jobForm.status || 'OPEN'} onChange={e => setJobForm({ ...jobForm, status: e.target.value })}>
                                    <option value="OPEN">Open</option>
                                    <option value="CLOSED">Closed</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-gray-600 uppercase tracking-wider text-[10px]">Entry Type</label>
                                <select className="w-full p-2 border rounded mt-1 focus:ring-2 focus:ring-purple-500 outline-none font-bold text-gray-700" value={jobForm.type || 'PLACEMENT'} onChange={e => setJobForm({ ...jobForm, type: e.target.value })}>
                                    <option value="PLACEMENT">PLACEMENT DRIVE (JOB)</option>
                                    <option value="INTERNSHIP">INTERNSHIP DRIVE</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-gray-600 mb-2 block">Eligible Branches</label>
                                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 border rounded bg-gray-50">
                                    <label className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 p-1 rounded">
                                        <input
                                            type="checkbox"
                                            className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                                            checked={!jobForm.branch || jobForm.branch === 'All'}
                                            onChange={() => setJobForm({ ...jobForm, branch: 'All' })}
                                        />
                                        <span className="text-sm text-gray-700">All Branches</span>
                                    </label>
                                    {['Computer Science', 'Electrical Engineering', 'Mechanical Engineering', 'Civil Engineering', 'Metallurgy'].map(branch => (
                                        <label key={branch} className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 p-1 rounded">
                                            <input
                                                type="checkbox"
                                                className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                                                checked={jobForm.branch !== 'All' && jobForm.branch?.split(',').includes(branch)}
                                                onChange={(e) => {
                                                    let current = (!jobForm.branch || jobForm.branch === 'All') ? [] : jobForm.branch.split(',');
                                                    if (e.target.checked) {
                                                        current.push(branch);
                                                    } else {
                                                        current = current.filter(b => b !== branch);
                                                    }
                                                    setJobForm({ ...jobForm, branch: current.length > 0 ? current.join(',') : 'All' });
                                                }}
                                            />
                                            <span className="text-sm text-gray-700">{branch}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="text-sm font-semibold text-gray-600">Google Form Link (Optional)</label>
                                <input
                                    type="url"
                                    placeholder="https://forms.gle/..."
                                    className="w-full p-2 border rounded mt-1 focus:ring-2 focus:ring-purple-500 outline-none"
                                    value={jobForm.googleFormUrl || ''}
                                    onChange={e => setJobForm({ ...jobForm, googleFormUrl: e.target.value })}
                                />
                                <p className="text-[10px] text-gray-400 mt-1">Students will see a "Fill Form" button if this is provided.</p>
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-gray-600 block mb-2">Circular / Eligibility Criteria (PDF or Image)</label>
                                <div className="flex flex-col gap-2">
                                    <input
                                        type="file"
                                        id="circularFile"
                                        className="hidden"
                                        accept="application/pdf,image/*"
                                        onChange={handleCircularFileChange}
                                    />
                                    <div className="flex items-center gap-3">
                                        <label
                                            htmlFor="circularFile"
                                            className="px-6 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl cursor-pointer transition-all border border-gray-300 flex items-center gap-2"
                                        >
                                            <UploadCloud size={18} /> {jobForm.circularFile ? 'Change Circular' : 'Add Circular'}
                                        </label>
                                        {jobForm.circularFile && (
                                            <div className="flex items-center gap-2 text-green-600 text-xs font-bold">
                                                <CheckCircle2 size={16} /> Attached
                                                <button
                                                    type="button"
                                                    onClick={() => setJobForm({ ...jobForm, circularFile: '' })}
                                                    className="text-red-500 hover:text-red-700 ml-2"
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                    <p className="text-[10px] text-gray-400">Accepted formats: PDF, PNG, JPG, JPEG (Max 10MB).</p>
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 mt-6">
                                <button type="button" onClick={() => setShowJobModal(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 rounded">Cancel</button>
                                <button type="submit" className="px-6 py-2 bg-purple-600 text-white rounded hover:bg-purple-700">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Applications Management Modal */}
            {showAppsModal && selectedJob && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-md animate-in fade-in p-4 md:p-8">
                    <div className="bg-white rounded-3xl p-8 max-w-5xl w-full shadow-2xl h-[90vh] flex flex-col border border-white/20">
                        <div className="flex justify-between items-center mb-6 border-b pb-4">
                            <div>
                                <h3 className="text-xl font-bold text-gray-800">Manage Registrations</h3>
                                <p className="text-sm text-gray-500">For {selectedJob.companyName} - {selectedJob.role}</p>
                            </div>
                            <div className="flex items-center gap-4">
                                <button
                                    onClick={downloadExcel}
                                    className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-green-700 transition-all shadow-md hover:shadow-lg transform active:scale-95"
                                >
                                    <Download size={18} />
                                    Download Excel Sheet
                                </button>
                                <button onClick={() => setShowAppsModal(false)}><XCircle className="text-gray-400 hover:text-red-500" size={28} /></button>
                            </div>
                        </div>

                        {/* Status Update Form (TPO Only) */}
                        {isTPO && (
                            <div className="bg-blue-50 p-4 rounded-xl mb-6 flex flex-col md:flex-row gap-4 items-end border border-blue-100 shadow-sm">
                                <div className="flex-1 w-full">
                                    <label className="text-xs font-bold text-blue-800 uppercase tracking-wider">Student Register No</label>
                                    <input
                                        placeholder="Ex: 459CS23045"
                                        className="w-full p-2 border border-blue-200 rounded mt-1 uppercase focus:ring-2 focus:ring-blue-500 outline-none font-mono"
                                        value={statusEnrollment}
                                        onChange={e => setStatusEnrollment(e.target.value)}
                                    />
                                </div>
                                <div className="w-full md:w-48">
                                    <label className="text-xs font-bold text-blue-800 uppercase tracking-wider">New Status</label>
                                    <select
                                        className="w-full p-2 border border-blue-200 rounded mt-1 focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={statusValue}
                                        onChange={e => setStatusValue(e.target.value)}
                                    >
                                        <option value="SHORTLISTED">Shortlisted</option>
                                        <option value="SELECTED">Selected</option>
                                        <option value="REJECTED">Rejected</option>
                                    </select>
                                </div>
                                <button
                                    onClick={handleStatusUpdate}
                                    className="w-full md:w-auto px-6 py-2 bg-blue-600 text-white font-medium rounded hover:bg-blue-700 shadow-sm transition-colors h-[42px]"
                                >
                                    Update
                                </button>
                            </div>
                        )}

                        {/* List */}
                        <div className="flex-1 overflow-auto border border-gray-100 rounded-lg">
                            <table className="w-full text-left">
                                <thead className="bg-gray-100 sticky top-0 bg-gray-50">
                                    <tr>
                                        <th className="p-4 text-sm font-semibold text-gray-600">Student Name</th>
                                        <th className="p-4 text-sm font-semibold text-gray-600">Register No</th>
                                        <th className="p-4 text-sm font-semibold text-gray-600">Branch</th>
                                        <th className="p-4 text-sm font-semibold text-gray-600">Phone</th>
                                        <th className="p-4 text-sm font-semibold text-gray-600">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {selectedJobApps.map(app => (
                                        <tr key={app.id} className="hover:bg-gray-50">
                                            <td className="p-4 font-medium text-gray-900">{app.student?.fullName || 'N/A'}</td>
                                            <td className="p-4 font-mono text-sm text-gray-600">{app.student?.enrollmentNumber || 'N/A'}</td>
                                            <td className="p-4 text-sm text-gray-500">{app.student?.branch || '-'}</td>
                                            <td className="p-4 text-sm text-gray-500">{app.student?.phone || '-'}</td>
                                            <td className="p-4">{getStatusBadge(app.status)}</td>
                                        </tr>
                                    ))}
                                    {selectedJobApps.length === 0 && (
                                        <tr><td colSpan="4" className="p-8 text-center text-gray-500 italic">No applications found for this job yet.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* General Detail Modal (For Stat Cards) */}
            {showDetailModal && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-md animate-in fade-in p-4 md:p-8">
                    <div className="bg-white rounded-3xl p-8 max-w-6xl w-full shadow-2xl h-[85vh] flex flex-col border border-gray-100">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 border-b border-gray-100 pb-6">
                            <div>
                                <h3 className="text-3xl font-extrabold text-gray-900 tracking-tight">{detailTitle}</h3>
                                <p className="text-sm font-medium text-gray-500 mt-1">Showing results for: <span className="text-purple-600 font-bold">{selectedBranch}</span></p>
                            </div>
                            <div className="flex items-center gap-3 self-end md:self-auto">
                                <button
                                    onClick={downloadDetailExcel}
                                    className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg hover:shadow-emerald-200 active:scale-95"
                                >
                                    <Download size={20} />
                                    Download List
                                </button>
                                <button
                                    onClick={() => setShowDetailModal(false)}
                                    className="p-1 hover:bg-red-50 rounded-full transition-colors"
                                >
                                    <XCircle className="text-gray-400 hover:text-red-500" size={32} />
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-auto border border-gray-100 rounded-2xl shadow-inner bg-gray-50/30">
                            {detailLoading ? (
                                <div className="flex flex-col items-center justify-center h-full text-gray-500 gap-3">
                                    <div className="w-10 h-10 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
                                    <p className="font-semibold">Fetching data...</p>
                                </div>
                            ) : detailData.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full py-20 text-center">
                                    <div className="bg-gray-100 p-6 rounded-full mb-4">
                                        <Briefcase size={40} className="text-gray-400" />
                                    </div>
                                    <p className="text-xl font-bold text-gray-400">No Records Found</p>
                                    <p className="text-gray-500 mt-1 uppercase text-xs tracking-widest font-bold">Category: {detailTitle}</p>
                                </div>
                            ) : (
                                <table className="w-full text-left border-collapse">
                                    <thead className="bg-white sticky top-0 z-20 shadow-sm">
                                        {detailTitle.includes('Companies') ? (
                                            <tr>
                                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Company Name</th>
                                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Role</th>
                                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Status</th>
                                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Important Info</th>
                                            </tr>
                                        ) : (
                                            <tr>
                                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Student Name</th>
                                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-center">Register No</th>
                                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-center">Branch</th>
                                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-center">Applied For</th>
                                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-center">Current Status</th>
                                            </tr>
                                        )}
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 whitespace-nowrap bg-white">
                                        {detailTitle.includes('Companies') ? (
                                            detailData.map((d, idx) => (
                                                <tr key={idx} className="hover:bg-purple-50/30 transition-colors group">
                                                    <td className="px-6 py-5 font-black text-purple-800 text-lg">{d.name}</td>
                                                    <td className="px-6 py-5 font-semibold text-gray-700">{d.role}</td>
                                                    <td className="px-6 py-5">{getStatusBadge(d.status)}</td>
                                                    <td className="px-6 py-5 text-sm text-gray-500 italic font-medium">{d.other}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            detailData.map((app, idx) => (
                                                <tr key={idx} className="hover:bg-blue-50/30 transition-colors group">
                                                    <td className="px-6 py-5">
                                                        <div className="font-black text-gray-900">{app.student?.fullName || 'N/A'}</div>
                                                    </td>
                                                    <td className="px-6 py-5 text-center">
                                                        <span className="font-mono text-sm font-bold text-indigo-600 bg-indigo-50/50 px-3 py-1.5 rounded-lg">
                                                            {app.student?.enrollmentNumber || 'N/A'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-5 text-center">
                                                        <span className="px-3 py-1 bg-gray-100 rounded-full text-xs font-extrabold text-gray-600 uppercase tracking-tighter">
                                                            {app.student?.branch || '-'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-5 text-gray-700 font-bold text-center">
                                                        {app.jobPosting?.companyName || '-'}
                                                    </td>
                                                    <td className="px-6 py-5">
                                                        <div className="flex justify-center">
                                                            {getStatusBadge(app.status)}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>
            )}
            {/* --- NEW DASHBOARD MODALS --- */}

            {/* Reuseable Dashboard Component */}
            {(showShortlistDash || showSelectedDash || showRejectedDash || showInternshipDash) && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-gray-900/60 backdrop-blur-xl animate-in fade-in p-4 md:p-12">
                    <div className="bg-white rounded-[40px] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.3)] w-full max-w-7xl h-[92vh] flex flex-col overflow-hidden border border-white/20">
                        {/* Dash Header */}
                        <div className={`p-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 ${showShortlistDash ? 'bg-gradient-to-br from-orange-600 to-amber-500' :
                            showSelectedDash ? 'bg-gradient-to-br from-emerald-600 to-green-500' :
                                showInternshipDash ? 'bg-gradient-to-br from-indigo-600 to-purple-500' :
                                    'bg-gradient-to-br from-rose-600 to-red-500'
                            } text-white shadow-inner relative`}>
                            <div className="flex items-center gap-8">
                                <div className="p-5 bg-white/20 backdrop-blur-xl rounded-3xl border border-white/40 shadow-xl">
                                    {showShortlistDash && <Users size={48} className="text-white" />}
                                    {showSelectedDash && <CheckCircle2 size={48} className="text-white" />}
                                    {showRejectedDash && <XCircle size={48} className="text-white" />}
                                    {showInternshipDash && <Briefcase size={48} className="text-white" />}
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-5xl font-black tracking-tighter leading-none mb-1">
                                        {showShortlistDash && "Shortlisted"}
                                        {showSelectedDash && "Selected"}
                                        {showRejectedDash && "Rejected"}
                                        {showInternshipDash && "Internship"}
                                        <span className="block text-2xl font-bold opacity-90 mt-1">Student Registry</span>
                                    </h3>
                                    <div className="flex items-center gap-3 opacity-70 uppercase text-[11px] font-black tracking-[0.3em]">
                                        <span className="bg-white/20 px-2 py-0.5 rounded">Official Release</span>
                                        <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                                        <span>{selectedBranch}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 w-full lg:w-auto">
                                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/20">
                                    <label className="text-[10px] font-black text-white/60 uppercase tracking-widest ml-2">Filter Drive:</label>
                                    <select
                                        className="bg-transparent border-none outline-none text-sm font-black text-white cursor-pointer pr-8"
                                        value={dashCompanyFilter}
                                        onChange={(e) => setDashCompanyFilter(e.target.value)}
                                    >
                                        <option value="All" className="text-gray-900">All Companies</option>
                                        {[...new Set(
                                            showInternshipDash
                                                ? jobs.filter(j => j.type === 'INTERNSHIP' || `${j.companyName} ${j.role}`.toLowerCase().includes('intern')).map(j => j.companyName)
                                                : dashData.map(app => app.jobPosting?.companyName)
                                        )].filter(Boolean).sort().map(company => (
                                            <option key={company} value={company} className="text-gray-900">{company}</option>
                                        ))}
                                    </select>
                                </div>
                                <button
                                    onClick={() => triggerUpload(showShortlistDash ? 'SHORTLISTED' : showSelectedDash ? 'SELECTED' : showInternshipDash ? 'SELECTED' : 'REJECTED')}
                                    className="flex-1 lg:flex-none flex items-center justify-center gap-3 bg-white/10 hover:bg-white/20 backdrop-blur-md px-8 py-4 rounded-2xl font-black text-sm transition-all border border-white/30 shadow-2xl active:scale-95 group"
                                >
                                    <Plus size={22} className="group-hover:rotate-90 transition-transform" />
                                    Upload Registry
                                </button>
                                <button
                                    onClick={() => downloadDashExcel(showShortlistDash ? "Shortlisted" : showSelectedDash ? "Selected" : showInternshipDash ? "Internship" : "Rejected")}
                                    className="flex-1 lg:flex-none flex items-center justify-center gap-3 bg-white/20 hover:bg-white/30 backdrop-blur-md px-8 py-4 rounded-2xl font-black text-sm transition-all border border-white/30 active:scale-95"
                                >
                                    <Download size={22} />
                                    Export Registry
                                </button>
                                <button
                                    onClick={() => {
                                        setShowShortlistDash(false);
                                        setShowSelectedDash(false);
                                        setShowRejectedDash(false);
                                        setShowInternshipDash(false);
                                        setDashData([]);
                                        setFilterType('ALL');
                                    }}
                                    className="p-4 bg-black/20 hover:bg-red-500/80 backdrop-blur-md rounded-2xl transition-all border border-white/10 hover:scale-110 active:scale-95 shadow-xl"
                                >
                                    <XCircle size={24} />
                                </button>
                            </div>
                        </div>

                        {/* Dash Stats Mini Bar */}
                        <div className="grid grid-cols-2 md:grid-cols-4 border-b border-gray-100">
                            {[
                                { label: "Total Students", value: dashData.length, color: "blue" },
                                { label: "Verified Data", value: "100%", color: "green" },
                                { label: "Active Branch", value: selectedBranch, color: "purple" },
                                { label: "Current Wave", value: "2024-25", color: "orange" }
                            ].map((s, idx) => (
                                <div key={idx} className="p-6 border-r border-gray-50 flex flex-col">
                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{s.label}</span>
                                    <span className="text-2xl font-black text-gray-900 line-clamp-1">{s.value}</span>
                                </div>
                            ))}
                        </div>

                        {/* Dash Content */}
                        <div className="flex-1 overflow-auto bg-gray-50/50 p-8">
                            {dashLoading ? (
                                <div className="h-full flex flex-col items-center justify-center gap-4">
                                    <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
                                    <span className="font-black text-purple-600 uppercase tracking-tighter">Syncing Records...</span>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                    {(() => {
                                        const filteredRows = dashData.filter(app => dashCompanyFilter === 'All' || app.jobPosting?.companyName === dashCompanyFilter);
                                        if (filteredRows.length === 0) {
                                            return (
                                                <div className="col-span-full py-20 text-center">
                                                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                                        <Users size={32} className="text-gray-300" />
                                                    </div>
                                                    <h5 className="text-xl font-black text-gray-300 uppercase tracking-tighter">No Records Found</h5>
                                                    <p className="text-gray-400 text-sm mt-1">
                                                        {dashCompanyFilter === 'All'
                                                            ? `No students have been assigned this status in "${selectedBranch}" yet.`
                                                            : `No students found for "${dashCompanyFilter}" in "${selectedBranch}".`}
                                                    </p>
                                                </div>
                                            );
                                        }
                                        return filteredRows.map((app) => (
                                            <div key={app.id} className="bg-white p-6 rounded-[24px] border border-gray-100 shadow-sm hover:shadow-xl hover:border-purple-200 transition-all group flex items-start gap-4">
                                                <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center overflow-hidden border border-gray-100 shadow-inner group-hover:scale-110 transition-transform">
                                                    <img
                                                        src={app.jobPosting?.logoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(app.student?.fullName || 'S')}&background=random&color=fff`}
                                                        alt="Student"
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <h4 className="font-black text-gray-900 text-lg group-hover:text-purple-700 transition-colors uppercase leading-none">{app.student?.fullName}</h4>
                                                            <p className="font-mono text-xs font-bold text-gray-500 mt-1">{app.student?.enrollmentNumber}</p>
                                                        </div>
                                                        <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter ${showShortlistDash ? 'bg-orange-100 text-orange-700' :
                                                            showSelectedDash ? 'bg-green-100 text-green-700' :
                                                                showInternshipDash ? 'bg-indigo-100 text-indigo-700' :
                                                                    'bg-red-100 text-red-700'
                                                            }`}>
                                                            {app.status}
                                                        </span>
                                                    </div>
                                                    <div className="mt-4 pt-4 border-t border-gray-50 grid grid-cols-2 gap-4">
                                                        <div>
                                                            <span className="block text-[8px] font-black text-gray-400 uppercase tracking-widest">Company Recruited</span>
                                                            <span className="font-bold text-gray-700 text-sm whitespace-nowrap overflow-hidden text-ellipsis block">{app.jobPosting?.companyName}</span>
                                                        </div>
                                                        <div>
                                                            <span className="block text-[8px] font-black text-gray-400 uppercase tracking-widest">Job Role</span>
                                                            <span className="font-bold text-gray-700 text-sm whitespace-nowrap overflow-hidden text-ellipsis block">{app.jobPosting?.role}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ));
                                    })()}
                                </div>
                            )}
                        </div>

                        {/* Dash Footer */}
                        <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
                            <span className="text-xs font-bold text-gray-500 italic">Antigravity Smart Placement Intelligence Dashboard &copy; 2026</span>
                            <div className="flex gap-4">
                                <span className="flex items-center gap-1.5 text-[10px] font-black text-gray-400 uppercase"><span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span> SQL SERVER ONLINE</span>
                                <span className="flex items-center gap-1.5 text-[10px] font-black text-gray-400 uppercase"><span className="w-2 h-2 bg-blue-500 rounded-full"></span> JWT AUTH ACTIVE</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Bulk Upload Configuration Modal */}
            {showUploadModal && (
                <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/80 backdrop-blur-lg animate-in zoom-in-95">
                    <div className="bg-white rounded-3xl p-8 max-w-md w-full m-4 shadow-2xl border border-gray-100 flex flex-col gap-6">
                        <div className="flex justify-between items-center">
                            <div>
                                <h4 className="text-2xl font-black text-gray-900 tracking-tighter uppercase">
                                    {filterType === 'INTERNSHIP' ? 'Internship Registry' : 'Confirm Bulk Update'}
                                </h4>
                                <p className="text-xs font-bold text-gray-400 mt-1 uppercase tracking-widest">{pendingExcelData?.length} Students ready to process</p>
                            </div>
                            <button onClick={() => setShowUploadModal(false)}><XCircle size={32} className="text-gray-300 hover:text-red-500 transition-colors" /></button>
                        </div>

                        <div className="space-y-4">
                            <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100">
                                <label className="text-[10px] font-black text-blue-700 uppercase tracking-widest block mb-1.5">Apply Status To Company/Drive</label>
                                <select
                                    className="w-full p-3 bg-white border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold text-blue-900"
                                    value={uploadJobId}
                                    onChange={e => setUploadJobId(e.target.value)}
                                >
                                    <option value="">Select a Company</option>
                                    {jobs.filter(j => filterType === 'ALL' || j.type === filterType).map(job => (
                                        <option key={job.id} value={job.id}>{job.companyName} - {job.role}</option>
                                    ))}
                                </select>
                            </div>

                            <div className={`p-4 rounded-2xl border ${uploadType === 'SHORTLISTED' ? 'bg-orange-50 border-orange-100' :
                                uploadType === 'SELECTED' ? 'bg-green-50 border-green-100' :
                                    'bg-red-50 border-red-100'
                                }`}>
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Action Setting</span>
                                <span className={`text-sm font-black uppercase ${uploadType === 'SHORTLISTED' ? 'text-orange-700' :
                                    uploadType === 'SELECTED' ? 'text-green-700' :
                                        'text-red-700'
                                    }`}>Set status to: {uploadType}</span>
                            </div>
                        </div>

                        <button
                            disabled={uploading || !uploadJobId}
                            onClick={processBulkUpload}
                            className={`w-full py-4 rounded-2xl text-white font-black uppercase tracking-widest text-sm shadow-xl transition-all transform active:scale-95 flex items-center justify-center gap-2 ${uploading ? 'bg-gray-400' : 'bg-purple-600 hover:bg-purple-700 hover:shadow-purple-200'
                                }`}
                        >
                            {uploading ? (
                                <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> Processing...</>
                            ) : (
                                <><Plus size={20} /> Execute Bulk Status Map</>
                            )}
                        </button>
                    </div>
                </div>
            )}

            {/* Student Registration Confirmation Modal */}
            {showApplyModal && applyingJob && (
                <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-white rounded-[32px] p-8 max-w-lg w-full shadow-2xl animate-in slide-up bounce-in border border-gray-100">
                        <div className="flex justify-between items-start mb-6">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center shadow-inner">
                                    <FileEdit className="text-purple-600" size={28} />
                                </div>
                                <h3 className="text-2xl font-black text-gray-900 tracking-tight leading-tight">
                                    Drive Registration
                                </h3>
                            </div>
                            {applyStatus === 'idle' && (
                                <button onClick={() => setShowApplyModal(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400">
                                    <XCircle size={28} />
                                </button>
                            )}
                        </div>

                        {applyStatus === 'success' ? (
                            <div className="py-10 text-center flex flex-col items-center gap-4 animate-in zoom-in">
                                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-2 shadow-lg shadow-green-100">
                                    <CheckCircle2 className="text-green-600" size={40} />
                                </div>
                                <h4 className="text-2xl font-black text-gray-900 uppercase tracking-tighter">Registration Successful!</h4>
                                <p className="text-gray-500 font-medium text-center">Your application for {applyingJob.companyName} has been recorded.<br />Redirecting...</p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div className="p-5 bg-purple-50 rounded-2xl border border-purple-100">
                                    <p className="text-sm font-bold text-purple-900 leading-relaxed italic">
                                        "You are about to register for <span className="text-purple-700 underline underline-offset-4">{applyingJob.companyName}</span>.
                                        Please make sure to open and fill the Google Form provided by the company."
                                    </p>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex flex-col gap-2">
                                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Step 1: Required Form</span>
                                        <a
                                            href={applyingJob.googleFormUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            onClick={() => setFormOpened(true)}
                                            className="flex items-center justify-center gap-3 w-full py-4 bg-white border-2 border-primary text-primary rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-primary/5 transition-all active:scale-95 shadow-sm"
                                        >
                                            <ExternalLink size={18} /> Open Google Form
                                        </a>
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Step 2: Self Declaration</span>
                                        <label className={`flex items-center gap-3 p-4 rounded-2xl border-2 transition-all cursor-pointer ${!formOpened ? 'opacity-50 cursor-not-allowed bg-gray-50 border-gray-100' :
                                            formSubmitted ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200 hover:border-purple-300'
                                            }`}>
                                            <input
                                                type="checkbox"
                                                className="w-5 h-5 rounded border-gray-300 text-purple-600 focus:ring-purple-500 transition-all"
                                                disabled={!formOpened}
                                                checked={formSubmitted}
                                                onChange={(e) => setFormSubmitted(e.target.checked)}
                                            />
                                            <span className={`text-xs font-bold ${formSubmitted ? 'text-green-700' : 'text-gray-600'}`}>
                                                I confirm that I have filled and submitted the Google Form successfully.
                                            </span>
                                        </label>
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Step 3: Confirm on Portal</span>
                                        <button
                                            onClick={confirmRegistration}
                                            disabled={applyStatus === 'applying' || !formOpened || !formSubmitted}
                                            className={`flex items-center justify-center gap-3 w-full py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all active:scale-95 shadow-lg ${(!formOpened || !formSubmitted)
                                                ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
                                                : 'bg-primary text-white hover:shadow-xl hover:shadow-primary/20'
                                                }`}
                                        >
                                            {applyStatus === 'applying' ? (
                                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                            ) : (
                                                <>Confirm Registration on Portal</>
                                            )}
                                        </button>
                                    </div>
                                    {!formOpened ? (
                                        <p className="text-[9px] text-red-500 font-bold uppercase tracking-tight text-center">
                                            ⚠️ You must open the Google Form first!
                                        </p>
                                    ) : !formSubmitted && (
                                        <p className="text-[9px] text-orange-600 font-bold uppercase tracking-tight text-center">
                                            ⚠️ Please check the declaration box after submitting the form.
                                        </p>
                                    )}


                                </div>

                                <p className="text-[10px] text-center text-gray-400 font-bold uppercase tracking-tighter italic">
                                    * Your data will be synced with the TPO Office instantly.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Circular Preview Modal */}
            {showCircularPreviewModal && circularPreviewJob && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-md animate-in fade-in p-4">
                    <div className="bg-white rounded-3xl w-full max-w-5xl h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-white/20">
                        {/* Header */}
                        <div className="p-6 bg-gradient-to-r from-gray-900 to-indigo-950 text-white flex justify-between items-center shrink-0">
                            <div>
                                <h3 className="text-xl font-bold flex items-center gap-2">
                                    <FileEdit className="text-indigo-400" />
                                    Placement Circular: {circularPreviewJob.companyName}
                                </h3>
                                <p className="text-xs text-indigo-300/80 mt-1 uppercase tracking-widest font-semibold">{circularPreviewJob.role}</p>
                            </div>
                            <button
                                onClick={() => setShowCircularPreviewModal(false)}
                                className="p-2 hover:bg-white/10 rounded-full transition-colors"
                            >
                                <XCircle size={24} />
                            </button>
                        </div>

                        {/* Content (Circular) */}
                        <div className="grow bg-gray-100/50 relative overflow-auto">
                            {circularPreviewJob.circularFile ? (
                                circularPreviewJob.circularFile.startsWith('data:image/') ? (
                                    <div className="w-full h-full flex items-center justify-center p-4">
                                        <img
                                            src={circularPreviewJob.circularFile}
                                            alt="Circular"
                                            className="max-w-full max-h-full object-contain shadow-lg rounded"
                                        />
                                    </div>
                                ) : (
                                    <iframe
                                        src={circularPreviewJob.circularFile}
                                        className="w-full h-full border-0"
                                        title="Circular Preview"
                                    />
                                )
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-gray-400 p-8">
                                    <FileEdit size={48} className="mb-4 opacity-20" />
                                    <p className="text-lg font-bold">No circular document uploaded for this drive.</p>
                                    <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-dashed border-gray-200 text-[10px] font-mono">
                                        Debug Info: Fields present in job object: {Object.keys(circularPreviewJob).join(', ')}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Footer (Actions) */}
                        <div className="p-6 bg-white border-t border-gray-100 flex justify-between items-center shrink-0">
                            <div className="text-gray-500 text-xs font-medium">
                                <p>Deadline: <span className="text-red-500 font-bold">{circularPreviewJob.deadline}</span></p>
                                <p className="mt-0.5">Please ensure you meet all eligibility criteria before registering.</p>
                            </div>
                            <div className="flex gap-4">
                                <button
                                    onClick={() => setShowCircularPreviewModal(false)}
                                    className="px-6 py-3 text-gray-500 font-bold hover:bg-gray-100 rounded-2xl transition-all"
                                >
                                    Close Preview
                                </button>
                                {!isStaff && !getMyStatus(circularPreviewJob.id) && (
                                    <button
                                        onClick={() => {
                                            setShowCircularPreviewModal(false);
                                            handleApply(circularPreviewJob);
                                        }}
                                        className="px-10 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black uppercase tracking-widest rounded-2xl hover:shadow-2xl hover:shadow-indigo-200 transform hover:-translate-y-1 active:translate-y-0 transition-all"
                                    >
                                        Register Now
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Hidden Input for Excel */}
            <input
                type="file"
                id="excel-upload-input"
                className="hidden"
                accept=".xlsx, .xls, .csv"
                onChange={handleFileChange}
            />
        </div>
    );
};

export default PlacementUpdates;
