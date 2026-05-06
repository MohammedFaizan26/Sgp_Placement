import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Mail, Phone, Building, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import StudentService from '../services/student.service';

const ManageStaff = ({ user, isEmbedded = false }) => {
    const [staffList, setStaffList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        role: 'hod',
        fullName: '',
        department: '',
        phone: ''
    });
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [filterDept, setFilterDept] = useState('');
    const [allStudents, setAllStudents] = useState([]);
    const [stats, setStats] = useState({ total: 0, updated: 0 });
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const API_BASE = 'http://localhost:9090/api';

    useEffect(() => {
        fetchApprovedStaff();
        fetchStudentStats();
    }, []);

    const fetchStudentStats = async () => {
        try {
            const res = await StudentService.getAllStudents();
            const students = res.data || [];
            setAllStudents(students);
            calculateDynamicStats(students, '');
        } catch (error) {
            console.error('Error fetching student stats:', error);
        }
    };

    const calculateDynamicStats = (students, deptFilter) => {
        const filtered = deptFilter
            ? students.filter(s => {
                const branch = (s.branch || '').toUpperCase();
                const enroll = (s.enrollmentNumber || '').toUpperCase();
                if (deptFilter === 'CS') return branch === 'COMPUTER SCIENCE' || enroll.includes('CS');
                if (deptFilter === 'EE') return branch === 'ELECTRICAL ENGINEERING' || enroll.includes('EE');
                if (deptFilter === 'MT') return branch === 'METALLURGY' || branch === 'MINING' || enroll.includes('MT');
                if (deptFilter === 'CE') return branch === 'CIVIL ENGINEERING' || enroll.includes('CE') || enroll.includes('CV');
                if (deptFilter === 'ME') return branch === 'MECHANICAL ENGINEERING' || enroll.includes('ME');
                return branch.includes(deptFilter);
            })
            : students;

        setStats({
            total: filtered.length,
            updated: filtered.filter(s => s.fullName).length
        });
    };

    useEffect(() => {
        calculateDynamicStats(allStudents, filterDept);
    }, [filterDept]);

    const fetchApprovedStaff = async () => {
        setLoading(true);
        try {
            const storedUser = JSON.parse(localStorage.getItem('user'));
            const response = await fetch(`${API_BASE}/staff/approved-staff`, {
                headers: {
                    'Authorization': `Bearer ${storedUser?.token}`,
                    'Content-Type': 'application/json'
                }
            });
            if (response.ok) {
                const data = await response.json();
                setStaffList(data);
            }
        } catch (error) {
            console.error('Error fetching staff:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const storedUser = JSON.parse(localStorage.getItem('user'));
            const response = await fetch(`${API_BASE}/staff/add-approved-staff`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${storedUser?.token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok) {
                setMessageType('success');
                setMessage(data.message);
                setFormData({
                    email: '',
                    role: 'hod',
                    fullName: '',
                    department: '',
                    phone: ''
                });
                setShowForm(false);
                fetchApprovedStaff();
            } else {
                setMessageType('error');
                setMessage(data.message || 'Failed to add staff');
            }
        } catch (error) {
            setMessageType('error');
            setMessage('Error adding staff: ' + error.message);
        } finally {
            setLoading(false);
            setTimeout(() => setMessage(''), 5000);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this approved staff account?')) {
            return;
        }

        setLoading(true);
        try {
            const storedUser = JSON.parse(localStorage.getItem('user'));
            const response = await fetch(`${API_BASE}/staff/approved-staff/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${storedUser?.token}`,
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();

            if (response.ok) {
                setMessageType('success');
                setMessage(data.message);
                fetchApprovedStaff();
            } else {
                setMessageType('error');
                setMessage(data.message || 'Failed to delete staff');
            }
        } catch (error) {
            setMessageType('error');
            setMessage('Error deleting staff: ' + error.message);
        } finally {
            setLoading(false);
            setTimeout(() => setMessage(''), 5000);
        }
    };

    return (
        <div className={`${isEmbedded ? 'p-0' : 'max-w-7xl mx-auto px-4 py-8'}`}>
            {!isEmbedded && (
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Manage Staff Accounts</h1>
                        <p className="text-gray-500 mt-1">Add TPO and HOD accounts to the system</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setShowForm(!showForm)}
                            className="flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl font-bold hover:shadow-lg transition-all"
                        >
                            <Plus size={20} />
                            Add New Staff
                        </button>
                        <button
                            onClick={handleLogout}
                            style={{
                                padding: '0.75rem 1.5rem',
                                background: 'rgba(239, 68, 68, 0.1)',
                                color: '#EF4444',
                                border: '1px solid rgba(239, 68, 68, 0.2)',
                                borderRadius: '0.75rem',
                                fontWeight: 'bold',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                transition: 'all 0.2s ease',
                                cursor: 'pointer',
                                fontSize: '0.875rem'
                            }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.background = '#EF4444';
                                e.currentTarget.style.color = 'white';
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
                                e.currentTarget.style.color = '#EF4444';
                            }}
                        >
                            <LogOut size={18} /> Logout
                        </button>
                    </div>
                </div>
            )}

            {isEmbedded && (
                <div className="flex justify-between items-center mb-6 p-6 pb-0">
                    <h2 className="text-xl font-bold text-gray-800 uppercase tracking-tight">Staff Management</h2>
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg font-bold hover:shadow-md transition-all text-sm"
                    >
                        <Plus size={16} strokeWidth={3} />
                        Add New Staff
                    </button>
                </div>
            )}

            {/* Success/Error Message */}
            {message && (
                <div className={`p-4 rounded-xl mb-6 font-semibold ${messageType === 'success'
                    ? 'bg-green-100 text-green-700 border border-green-300'
                    : 'bg-red-100 text-red-700 border border-red-300'
                    }`}>
                    {message}
                </div>
            )}

            {/* Add Staff Form */}
            {showForm && (
                <div className="glass p-8 rounded-2xl shadow-sm border border-gray-100 mb-8">
                    <h2 className="text-2xl font-bold mb-6">Add New Staff Member</h2>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleInputChange}
                                required
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                                placeholder="staff@example.com"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Role</label>
                            <select
                                name="role"
                                value={formData.role}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none bg-white"
                            >
                                <option value="hod">HOD (Head of Department)</option>
                                <option value="tpo">TPO (Training and Placement Officer)</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
                            <input
                                type="text"
                                name="fullName"
                                value={formData.fullName}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                                placeholder="John Doe"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Department</label>
                            <select
                                name="department"
                                value={formData.department}
                                onChange={handleInputChange}
                                required
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none bg-white"
                            >
                                <option value="">Select Department</option>
                                <option value="Computer Science">Computer Science</option>
                                <option value="Electrical & Electronics">Electrical & Electronics</option>
                                <option value="Mechanical">Mechanical</option>
                                <option value="Civil">Civil</option>
                                <option value="Metallurgy">Metallurgy</option>
                                <option value="All">All Departments (TPO)</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Phone</label>
                            <input
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                                placeholder="+91 9876543210"
                            />
                        </div>

                        <div className="flex gap-3 md:col-span-2">
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 bg-primary text-white px-6 py-3 rounded-xl font-bold hover:shadow-lg transition-all disabled:opacity-50"
                            >
                                {loading ? 'Adding...' : 'Add Staff Member'}
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className="flex-1 bg-gray-200 text-gray-700 px-6 py-3 rounded-xl font-bold hover:bg-gray-300 transition-all"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Staff List */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                {!isEmbedded && (
                    <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 flex flex-col md:flex-row justify-between items-center gap-6">
                        <div className="flex gap-8 items-center">
                            <div className="text-center">
                                <p className="text-[10px] text-blue-600 font-extrabold uppercase tracking-wider">Total Students</p>
                                <p className="text-2xl font-black text-blue-600 leading-none">{stats.total}</p>
                            </div>
                            <div className="text-center">
                                <p className="text-[10px] text-blue-600 font-extrabold uppercase tracking-wider">Profile Updated</p>
                                <p className="text-2xl font-black text-blue-600 leading-none">{stats.updated}</p>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2 items-center">
                            <span className="text-xs font-bold text-gray-400 mr-2 uppercase tracking-widest italic">Filter:</span>
                            {['CS', 'EE', 'MT', 'CE', 'ME'].map(dept => (
                                <button
                                    key={dept}
                                    onClick={() => setFilterDept(filterDept === dept ? '' : dept)}
                                    className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${filterDept === dept
                                        ? 'bg-primary text-white shadow-md'
                                        : 'bg-white border border-gray-100 text-gray-500 hover:border-primary hover:text-primary'
                                        }`}
                                >
                                    {dept}
                                </button>
                            ))}
                            {filterDept && (
                                <button
                                    onClick={() => setFilterDept('')}
                                    className="px-3 py-1.5 text-xs font-bold text-red-500 hover:text-red-600"
                                >
                                    Clear
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {loading && staffList.length === 0 ? (
                    <div className="p-12 text-center text-gray-500">Loading staff list...</div>
                ) : staffList.length === 0 ? (
                    <div className="p-12 text-center text-gray-500">
                        <Building size={48} className="mx-auto mb-4 opacity-30" />
                        <p>No staff members added yet. Click "Add New Staff" to get started.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase">Name</th>
                                    <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase">Email</th>
                                    <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase">Role</th>
                                    <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase">Department</th>
                                    <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase">Phone</th>
                                    <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase">Added Date</th>
                                    <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {staffList
                                    .filter(staff => {
                                        if (!filterDept) return true;
                                        const dept = (staff.department || '').toUpperCase();
                                        const enroll = (staff.enrollmentNumber || '').toUpperCase();
                                        if (filterDept === 'CS') return dept === 'COMPUTER SCIENCE' || enroll.includes('CS');
                                        if (filterDept === 'EE') return dept === 'ELECTRICAL ENGINEERING' || enroll.includes('EE');
                                        if (filterDept === 'MT') return dept === 'METALLURGY' || dept === 'MINING' || enroll.includes('MT');
                                        if (filterDept === 'CE') return dept === 'CIVIL ENGINEERING' || enroll.includes('CE') || enroll.includes('CV');
                                        if (filterDept === 'ME') return dept === 'MECHANICAL ENGINEERING' || enroll.includes('ME');
                                        return dept.includes(filterDept);
                                    })
                                    .map(staff => (
                                        <tr key={staff.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                                        <User size={18} className="text-primary" />
                                                    </div>
                                                    <span className="font-semibold text-gray-900">{staff.fullName || 'N/A'}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2 text-gray-700">
                                                    <Mail size={16} className="text-gray-400" />
                                                    {staff.email}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${staff.role === 'ROLE_TPO'
                                                    ? 'bg-blue-100 text-blue-700'
                                                    : 'bg-purple-100 text-purple-700'
                                                    }`}>
                                                    {staff.role === 'ROLE_TPO' ? 'TPO' : 'HOD'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-gray-700">{staff.department || 'N/A'}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2 text-gray-700">
                                                    <Phone size={16} className="text-gray-400" />
                                                    {staff.phone || 'N/A'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-gray-700 text-sm">
                                                {new Date(staff.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    onClick={() => handleDelete(staff.id)}
                                                    className="inline-flex items-center gap-2 text-red-600 hover:bg-red-50 px-3 py-2 rounded-lg transition-all"
                                                >
                                                    <Trash2 size={16} />
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ManageStaff;
