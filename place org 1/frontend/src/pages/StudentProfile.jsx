import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import StudentService from '../services/student.service';
import {
    User,
    BookOpen,
    Briefcase,
    Save,
    Download,
    Loader2,
    CheckCircle2,
    Phone,
    Hash,
    GraduationCap,
    Calendar,
    Award,
    Code,
    MapPin,
    Mail,
    AlertCircle,
    FileText,
    Upload,
    Camera,
    ArrowLeft,
    X
} from 'lucide-react';

const StudentProfile = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [isDirty, setIsDirty] = useState(false);
    const [student, setStudent] = useState({
        fullName: '',
        enrollmentNumber: '',
        gender: '',
        branch: '',
        preference: '',
        dob: '',
        sslcPercentage: '',
        sslcYear: '',
        pucPercentage: '',
        pucYear: '',
        itiPercentage: '',
        itiYear: '',
        diplomaSem1: '',
        diplomaSem2: '',
        diplomaSem3: '',
        diplomaSem4: '',
        diplomaAggregate: '',
        currentBacklogs: '0',
        historyBacklogs: 'No',
        phone: '',
        altPhone: '',
        email: '',
        confirmEmail: '',
        address: '',
        skills: '',
        projects: '',
        achievements: '',
        educationDetails: '',
        profileImage: ''
    });

    useEffect(() => {
        if (user) {
            if (!student.email && user.email) {
                setStudent(prev => ({ ...prev, email: user.email, confirmEmail: user.email }));
            }

            StudentService.getMyProfile(user.id)
                .then((response) => {
                    if (response.data) {
                        setStudent(prev => ({
                            ...prev,
                            ...response.data,
                            confirmEmail: response.data.email || ''
                        }));
                    }
                    setLoading(false);
                })
                .catch(() => {
                    setLoading(false);
                });
        }
    }, [user]);

    useEffect(() => {
        const s1 = parseFloat(student.diplomaSem1);
        const s2 = parseFloat(student.diplomaSem2);
        const s3 = parseFloat(student.diplomaSem3);
        const s4 = parseFloat(student.diplomaSem4);

        let total = 0;
        let count = 0;

        if (!isNaN(s1) && !isNaN(s2) && !isNaN(s3) && !isNaN(s4)) {
            total = s1 + s2 + s3 + s4;
            count = 4;
        }
        else if ((isNaN(s1) || student.diplomaSem1 === '') &&
            (isNaN(s2) || student.diplomaSem2 === '') &&
            !isNaN(s3) && !isNaN(s4)) {
            total = s3 + s4;
            count = 2;
        }

        if (count > 0) {
            const avg = total / count;
            const calculatedAggregate = avg.toFixed(2);
            if (student.diplomaAggregate !== calculatedAggregate) {
                setStudent(prev => ({ ...prev, diplomaAggregate: calculatedAggregate }));
            }
        }
    }, [student.diplomaSem1, student.diplomaSem2, student.diplomaSem3, student.diplomaSem4, student.diplomaAggregate]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        let finalValue = value;

        if (name === 'fullName' || name === 'enrollmentNumber') {
            finalValue = value.toUpperCase();
        }

        setStudent(prev => ({ ...prev, [name]: finalValue }));
        setIsDirty(true);
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (readerEvent) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    let width = img.width;
                    let height = img.height;

                    const MAX_SIZE = 800;
                    if (width > height) {
                        if (width > MAX_SIZE) {
                            height *= MAX_SIZE / width;
                            width = MAX_SIZE;
                        }
                    } else {
                        if (height > MAX_SIZE) {
                            width *= MAX_SIZE / height;
                            height = MAX_SIZE;
                        }
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');

                    ctx.fillStyle = '#FFFFFF';
                    ctx.fillRect(0, 0, width, height);

                    ctx.drawImage(img, 0, 0, width, height);

                    const dataUrl = canvas.toDataURL('image/jpeg', 0.7);

                    setStudent(prev => ({ ...prev, profileImage: dataUrl }));
                    setIsDirty(true);
                };
                img.src = readerEvent.target.result;
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const form = e.target;
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        if (student.email !== student.confirmEmail) {
            setSaving(false);
            alert("Email and Confirm Email do not match!");
            return;
        }

        // Date of Birth and Year Validation
        const today = new Date();
        const birthDate = new Date(student.dob);
        const currentYear = today.getFullYear();

        // 1. Future Date Check (Removed as per user request to allow 'after' dates too)
        // Age checks are removed to allow any year.

        // 3. Educational Year Validation
        const checkYear = (year, label) => {
            if (year && parseInt(year) > currentYear) {
                alert(`${label} cannot be in the future!`);
                return false;
            }
            return true;
        };

        if (student.sslcYear && !checkYear(student.sslcYear, "SSLC Passing Year")) { setSaving(false); return; }
        if (student.pucYear && !checkYear(student.pucYear, "PUC Passing Year")) { setSaving(false); return; }
        if (student.itiYear && !checkYear(student.itiYear, "ITI Passing Year")) { setSaving(false); return; }

        setSaving(true);
        setMessage('');

        const cleanRegNo = student.enrollmentNumber ? student.enrollmentNumber.trim().toUpperCase() : '';

        const regNoPattern = /^(459CS|459EE|459CE|459ME|459MT)\d{5}$/;
        if (!regNoPattern.test(cleanRegNo)) {
            setSaving(false);
            alert("Invalid Register Number!\n\nFormat must be: Prefix + 5 Digits (Total 10 Characters)\n\nAllowed Prefixes:\n- 459CS\n- 459EE\n- 459CE\n- 459ME\n- 459MT\n\nExample: 459CS23045");
            return;
        }

        const { confirmEmail, ...restOfStudent } = student;
        const payload = {
            ...restOfStudent,
            enrollmentNumber: cleanRegNo
        };

        StudentService.updateMyProfile(user.id, payload)
            .then((response) => {
                if (response.data && response.data.id) {
                    setStudent(prev => ({ ...prev, ...response.data }));
                    setSaving(false);
                    setShowSuccessModal(true);
                    setIsDirty(false);
                } else {
                    setSaving(false);
                    alert('Profile saved, but could not verify registration ID. Please refresh.');
                }
            })
            .catch((err) => {
                setSaving(false);
                alert('Failed to update profile. Please try again. If uploading an image, ensure it is under 500KB.');
                console.error(err);
            });
    };

    const handleDownload = () => {
        if (isDirty) {
            alert('You have unsaved changes (such as your profile photo). Please click "Submit Registration" to save them before downloading the resume.');
            return;
        }

        if (student.id) {
            StudentService.downloadResume(student.id, student.fullName);
        } else {
            alert('Please save your profile details first to generate the resume.');
        }
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-[500px] bg-gray-50">
            <Loader2 className="animate-spin text-primary mb-4" size={48} />
            <p className="text-gray-600 font-medium text-lg">Loading your profile...</p>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 pt-[140px] pb-8 px-4 fade-in relative">

            {showSuccessModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4 relative transform transition-all scale-100">
                        <button
                            onClick={() => setShowSuccessModal(false)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                        >
                            <X size={24} />
                        </button>

                        <div className="flex flex-col items-center text-center">
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                                <CheckCircle2 className="text-green-600" size={32} />
                            </div>

                            <h3 className="text-2xl font-bold text-gray-900 mb-2">Registration Successful!</h3>
                            <p className="text-gray-600 mb-6">
                                Your profile details have been successfully registered. You can now download your resume.
                            </p>

                            <div className="flex flex-col gap-3 w-full">
                                <button
                                    onClick={handleDownload}
                                    className="btn btn-primary w-full flex items-center justify-center gap-2 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all"
                                >
                                    <Download size={20} />
                                    Download Resume
                                </button>

                            </div>

                            <button
                                onClick={() => setShowSuccessModal(false)}
                                className="text-gray-500 hover:text-gray-700 font-medium text-sm"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="max-w-7xl mx-auto">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-gray-600 hover:text-primary mb-6 font-bold transition-all group w-fit"
                >
                    <div className="p-2 bg-white rounded-lg shadow-sm group-hover:shadow-md border border-gray-100 transition-all">
                        <ArrowLeft size={20} />
                    </div>
                    <span>Back to Previous</span>
                </button>

                <div className="bg-yellow-50 rounded-2xl shadow-sm border border-yellow-200 p-6 mb-8 slide-up">
                    <div className="flex items-start gap-4">
                        <AlertCircle className="text-yellow-600 flex-shrink-0 mt-1" size={24} />
                        <div>
                            <h3 className="text-lg font-bold text-yellow-800 mb-2">Important Instructions for Students</h3>
                            <p className="text-yellow-700 font-medium mb-3">
                                Dear Students, it is compulsory to fill this form by all final year students & genuine details should be given.
                            </p>
                            <div className="bg-white/60 p-4 rounded-xl text-yellow-900 text-sm space-y-2">
                                <p className="font-semibold">Guidelines to Fill the form:</p>
                                <ul className="list-disc list-inside space-y-1 ml-2">
                                    <li>Use <span className="font-bold">CAPITAL LETTERS</span> for Name & Register No.</li>
                                    <li>Upload a recent passport size photograph (Max 500KB).</li>
                                    <li>If you have studied PUC or ITI, give details; if not, skip those columns.</li>
                                    <li>If you are a Lateral Entry student, fill Diploma % details directly in 3rd Sem & 4th Sem columns.</li>
                                    <li><strong>Calculate:</strong> (SGPA - 0.75) x 10 to get each semester %.</li>
                                    <li>Provide your personal mobile number and active Email ID.</li>
                                    <li><strong>IMPORTANT:</strong> You must click "Submit Registration" after uploading your photo for it to appear in the resume.</li>
                                    <li><strong>Register No Format:</strong> Must start with 459CS/EE/CE/ME/MT followed by 5 digits.</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-8 slide-up">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div className="flex items-start gap-4">
                            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-violet-600 rounded-2xl flex items-center justify-center shadow-lg">
                                <FileText className="text-white" size={32} />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 mb-2">Placement Registration</h1>
                                <p className="text-gray-500 text-sm">Official Registration Form for 2026 Batch</p>
                            </div>
                        </div>
                        {student.id && (
                            <div className="hidden md:flex items-center gap-3">
                                <button
                                    onClick={handleDownload}
                                    className="btn btn-secondary flex items-center gap-2 px-6 py-3 border-2 border-primary text-primary hover:bg-primary hover:text-white transition-all rounded-xl font-semibold"
                                >
                                    <Download size={20} />
                                    Download Resume
                                </button>

                            </div>
                        )}
                    </div>
                </div>

                {message && !showSuccessModal && (
                    <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-500 text-green-700 flex items-center gap-3 rounded-lg slide-up">
                        <CheckCircle2 size={20} />
                        <p className="font-semibold">{message}</p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6" noValidate>

                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 slide-up" style={{ animationDelay: '0.1s' }}>
                        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                                <User className="text-primary" size={20} />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">Personal & Academic Identity</h2>
                        </div>

                        <div className="mb-8 flex flex-col md:flex-row items-center gap-8 p-4 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                            <div className="relative group">
                                <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-200 border-4 border-white shadow-md flex items-center justify-center">
                                    {student.profileImage ? (
                                        <img
                                            src={student.profileImage}
                                            alt="Profile"
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <User size={48} className="text-gray-400" />
                                    )}
                                </div>
                                <label className="absolute bottom-0 right-0 bg-primary text-white p-2 rounded-full shadow-lg cursor-pointer hover:bg-primary/90 transition-colors transform hover:scale-105 active:scale-95">
                                    <Camera size={16} />
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={handleImageUpload}
                                    />
                                </label>
                            </div>
                            <div className="flex-1 text-center md:text-left">
                                <h3 className="text-lg font-semibold text-gray-900 mb-1">Upload Profile Photo</h3>
                                <p className="text-gray-500 text-sm mb-3">
                                    Upload a clear passport size photograph.
                                    <br />Supported formats: JPG, PNG. Max size: 500KB.
                                </p>
                                <label className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer shadow-sm transition-all text-center">
                                    <Upload size={16} />
                                    Choose File
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={handleImageUpload}
                                    />
                                </label>
                                <p className="text-xs text-orange-600 mt-2 font-medium">
                                    * Click "Submit Registration" below to save the photo.
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="form-group">
                                <label className="form-label flex items-center gap-2">
                                    <Hash size={16} className="text-gray-400" />
                                    Register No (CAPITAL LETTERS) <span className="text-red-500">*</span>
                                </label>
                                <input
                                    name="enrollmentNumber"
                                    value={student.enrollmentNumber}
                                    onChange={handleChange}
                                    className="login-input uppercase"
                                    placeholder="459ME23045"
                                    required
                                />
                                <p className="text-xs text-gray-500 mt-1">Format: 459 + Branch(CS/EE/CE/ME/MT) + 5 Digits</p>
                            </div>

                            <div className="form-group">
                                <label className="form-label flex items-center gap-2">
                                    <User size={16} className="text-gray-400" />
                                    Name of Student (CAPITAL LETTERS) <span className="text-red-500">*</span>
                                </label>
                                <input
                                    name="fullName"
                                    value={student.fullName}
                                    onChange={handleChange}
                                    className="login-input uppercase"
                                    placeholder="NAME"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">GENDER <span className="text-red-500">*</span></label>
                                <div className="relative">
                                    <select
                                        name="gender"
                                        value={student.gender}
                                        onChange={handleChange}
                                        className="login-input appearance-none"
                                        required
                                    >
                                        <option value="">Select Gender</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                    <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none text-gray-500">
                                        <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                                            <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                                        </svg>
                                    </div>
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label flex items-center gap-2">
                                    <Calendar size={16} className="text-gray-400" />
                                    Date of Birth <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    name="dob"
                                    value={student.dob}
                                    onChange={handleChange}
                                    className="login-input"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label flex items-center gap-2">
                                    <User size={16} className="text-gray-400" />
                                    Age
                                </label>
                                <input
                                    type="text"
                                    value={(() => {
                                        if (!student.dob) return '';
                                        const today = new Date();
                                        const birthDate = new Date(student.dob);
                                        let age = today.getFullYear() - birthDate.getFullYear();
                                        const m = today.getMonth() - birthDate.getMonth();
                                        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
                                            age--;
                                        }
                                        return age > 0 ? `${age} Years` : '0 Years';
                                    })()}
                                    className="login-input bg-gray-50 text-gray-500 font-bold cursor-not-allowed"
                                    placeholder="Age will auto-calculate"
                                    readOnly
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label flex items-center gap-2">
                                    <GraduationCap size={16} className="text-gray-400" />
                                    Branch <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <select
                                        name="branch"
                                        value={student.branch}
                                        onChange={handleChange}
                                        className="login-input appearance-none"
                                        required
                                    >
                                        <option value="">Select Branch</option>
                                        <option value="Civil">Civil</option>
                                        <option value="Computer Science">Computer Science</option>
                                        <option value="Electrical & Electronics">Electrical & Electronics</option>
                                        <option value="Mechanical">Mechanical</option>
                                        <option value="Metallurgy">Metallurgy</option>
                                    </select>
                                    <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none text-gray-500">
                                        <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                                            <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                                        </svg>
                                    </div>
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label flex items-center gap-2">
                                    <Briefcase size={16} className="text-gray-400" />
                                    Preference after Diploma <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <select
                                        name="preference"
                                        value={student.preference}
                                        onChange={handleChange}
                                        className="login-input appearance-none"
                                        required
                                    >
                                        <option value="">Select Preference</option>
                                        <option value="Job">Job</option>
                                        <option value="Higher Education">Higher Education</option>
                                        <option value="Own Business">Own Business</option>
                                    </select>
                                    <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none text-gray-500">
                                        <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                                            <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                                        </svg>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 slide-up" style={{ animationDelay: '0.2s' }}>
                        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                                <BookOpen className="text-primary" size={20} />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">Pre-Diploma Education</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="form-group">
                                <label className="form-label">% of marks secured in SSLC <span className="text-red-500">*</span></label>
                                <input
                                    name="sslcPercentage"
                                    type="number"
                                    step="0.01"
                                    value={student.sslcPercentage}
                                    onChange={handleChange}
                                    className="login-input"
                                    placeholder="e.g. 85.50"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">SSLC Passing Year <span className="text-red-500">*</span></label>
                                <input
                                    name="sslcYear"
                                    type="number"
                                    value={student.sslcYear}
                                    onChange={handleChange}
                                    className="login-input"
                                    placeholder="e.g. 2021"
                                    required
                                    max={new Date().getFullYear()}
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">PUC % (if studied)</label>
                                <input
                                    name="pucPercentage"
                                    type="number"
                                    step="0.01"
                                    value={student.pucPercentage}
                                    onChange={handleChange}
                                    className="login-input"
                                    placeholder="e.g. 70.00"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">PUC Year of Passing (if studied)</label>
                                <input
                                    name="pucYear"
                                    type="number"
                                    value={student.pucYear}
                                    onChange={handleChange}
                                    className="login-input"
                                    placeholder="e.g. 2023"
                                    max={new Date().getFullYear()}
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">ITI % (if studied)</label>
                                <input
                                    name="itiPercentage"
                                    type="number"
                                    step="0.01"
                                    value={student.itiPercentage}
                                    onChange={handleChange}
                                    className="login-input"
                                    placeholder="e.g. 75.00"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">ITI Year of Passing (if studied)</label>
                                <input
                                    name="itiYear"
                                    type="number"
                                    value={student.itiYear}
                                    onChange={handleChange}
                                    className="login-input"
                                    placeholder="e.g. 2023"
                                    max={new Date().getFullYear()}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 slide-up" style={{ animationDelay: '0.3s' }}>
                        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                                <Award className="text-primary" size={20} />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">Diploma Semester Details</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
                            <div className="form-group">
                                <label className="form-label">Diploma 1st Sem %</label>
                                <input
                                    name="diplomaSem1"
                                    type="number"
                                    step="0.01"
                                    value={student.diplomaSem1}
                                    onChange={handleChange}
                                    className="login-input"
                                    placeholder="%"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Diploma 2nd Sem %</label>
                                <input
                                    name="diplomaSem2"
                                    type="number"
                                    step="0.01"
                                    value={student.diplomaSem2}
                                    onChange={handleChange}
                                    className="login-input"
                                    placeholder="%"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Diploma 3rd Sem % <span className="text-red-500">*</span></label>
                                <input
                                    name="diplomaSem3"
                                    type="number"
                                    step="0.01"
                                    value={student.diplomaSem3}
                                    onChange={handleChange}
                                    className="login-input"
                                    placeholder="%"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Diploma 4th Sem % <span className="text-red-500">*</span></label>
                                <input
                                    name="diplomaSem4"
                                    type="number"
                                    step="0.01"
                                    value={student.diplomaSem4}
                                    onChange={handleChange}
                                    className="login-input"
                                    placeholder="%"
                                    required
                                />
                            </div>

                            <div className="form-group md:col-span-2">
                                <label className="form-label">Diploma 1-4 Total Aggregate % <span className="text-red-500">*</span></label>
                                <input
                                    name="diplomaAggregate"
                                    type="number"
                                    step="0.01"
                                    value={student.diplomaAggregate}
                                    onChange={handleChange}
                                    className="login-input font-bold"
                                    placeholder="Calculated Avg %"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">No of backlogs in Diploma (current) <span className="text-red-500">*</span></label>
                                <div className="relative">
                                    <select
                                        name="currentBacklogs"
                                        value={student.currentBacklogs}
                                        onChange={handleChange}
                                        className="login-input appearance-none"
                                        required
                                    >
                                        <option value="0">0</option>
                                        <option value="1">1</option>
                                        <option value="2">2</option>
                                        <option value="3">3</option>
                                        <option value="4+">4+</option>
                                    </select>
                                    <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none text-gray-500">
                                        <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
                                    </div>
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">History of Backlog (Failed during Diploma) <span className="text-red-500">*</span></label>
                                <div className="relative">
                                    <select
                                        name="historyBacklogs"
                                        value={student.historyBacklogs}
                                        onChange={handleChange}
                                        className="login-input appearance-none"
                                        required
                                    >
                                        <option value="No">No</option>
                                        <option value="Yes">Yes</option>
                                    </select>
                                    <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none text-gray-500">
                                        <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 slide-up" style={{ animationDelay: '0.4s' }}>
                        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                                <Phone className="text-primary" size={20} />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">Contact Details</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="form-group">
                                <label className="form-label flex items-center gap-2">
                                    <Phone size={16} className="text-gray-400" />
                                    Mobile No <span className="text-red-500">*</span>
                                </label>
                                <input
                                    name="phone"
                                    value={student.phone}
                                    onChange={handleChange}
                                    className="login-input"
                                    placeholder="+91"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label flex items-center gap-2">
                                    <Phone size={16} className="text-gray-400" />
                                    Alternative Contact No <span className="text-red-500">*</span>
                                </label>
                                <input
                                    name="altPhone"
                                    value={student.altPhone}
                                    onChange={handleChange}
                                    className="login-input"
                                    placeholder="+91"
                                    required
                                />
                            </div>
                            <div className="form-group md:col-span-2">
                                <label className="form-label flex items-center gap-2">
                                    <Mail size={16} className="text-gray-400" />
                                    Email ID <span className="text-red-500">*</span>
                                </label>
                                <input
                                    name="email"
                                    type="email"
                                    value={student.email}
                                    onChange={handleChange}
                                    className="login-input"
                                    placeholder="example@gmail.com"
                                    required
                                />
                            </div>
                            <div className="form-group md:col-span-2">
                                <label className="form-label flex items-center gap-2">
                                    <Mail size={16} className="text-gray-400" />
                                    Confirm Email ID <span className="text-red-500">*</span>
                                </label>
                                <input
                                    name="confirmEmail"
                                    type="email"
                                    value={student.confirmEmail}
                                    onChange={handleChange}
                                    className={`login-input ${student.confirmEmail && student.email !== student.confirmEmail ? 'border-red-500 ring-red-100' : ''}`}
                                    placeholder="Confirm your email"
                                    required
                                />
                                {student.confirmEmail && student.email !== student.confirmEmail && (
                                    <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                                        <AlertCircle size={12} />
                                        Email addresses do not match
                                    </p>
                                )}
                            </div>
                            <div className="form-group md:col-span-2">
                                <label className="form-label flex items-center gap-2">
                                    <MapPin size={16} className="text-gray-400" />
                                    Address <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    name="address"
                                    rows="3"
                                    value={student.address}
                                    onChange={handleChange}
                                    className="login-input resize-none"
                                    placeholder="Full residential address"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 slide-up" style={{ animationDelay: '0.5s' }}>
                        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                                <Code className="text-primary" size={20} />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">Skills, Projects & Achievements <span className="text-sm font-normal text-gray-500 ml-2">(Optional)</span></h2>
                        </div>

                        <div className="space-y-6">
                            <div className="form-group">
                                <label className="form-label flex items-center gap-2">
                                    <Code size={16} className="text-gray-400" />
                                    Technical Skills
                                </label>
                                <textarea
                                    name="skills"
                                    rows="2"
                                    value={student.skills}
                                    onChange={handleChange}
                                    className="login-input resize-none"
                                    placeholder="Java, Python, React, Spring Boot, etc."
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label flex items-center gap-2">
                                    <Briefcase size={16} className="text-gray-400" />
                                    Projects
                                </label>
                                <textarea
                                    name="projects"
                                    rows="3"
                                    value={student.projects}
                                    onChange={handleChange}
                                    className="login-input resize-none"
                                    placeholder="Describe your academic or personal projects here..."
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label flex items-center gap-2">
                                    <Award size={16} className="text-gray-400" />
                                    Achievements / Certifications
                                </label>
                                <textarea
                                    name="achievements"
                                    rows="3"
                                    value={student.achievements}
                                    onChange={handleChange}
                                    className="login-input resize-none"
                                    placeholder="Any certifications, awards, or extracurricular achievements..."
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-center pt-4 slide-up" style={{ animationDelay: '0.6s' }}>
                        <button
                            type="submit"
                            disabled={saving}
                            className="btn btn-primary px-12 py-4 text-lg font-bold shadow-xl hover:shadow-2xl transition-all flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {saving ? (
                                <>
                                    <Loader2 className="animate-spin" size={24} />
                                    Saving Registration...
                                </>
                            ) : (
                                <>
                                    <Save size={24} />
                                    Submit Registration
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div >
        </div >
    );
};

export default StudentProfile;
