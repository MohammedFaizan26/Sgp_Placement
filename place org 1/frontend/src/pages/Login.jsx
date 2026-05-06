import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    Mail,
    Lock,
    AlertCircle,
    Loader2,
    Eye,
    EyeOff,
    ShieldCheck,
    UserCircle
} from 'lucide-react';

const Login = () => {
    const [activeTab, setActiveTab] = useState('student');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showForgot, setShowForgot] = useState(false);
    const [forgotUsername, setForgotUsername] = useState('');
    const [forgotMessage, setForgotMessage] = useState('');
    const [forgotLoading, setForgotLoading] = useState(false);

    const { login, logout, forgotPassword } = useAuth();
    const navigate = useNavigate();

    const handleForgotSubmit = async (e) => {
        e.preventDefault();
        setForgotMessage('');
        setForgotLoading(true);
        try {
            const response = await forgotPassword(forgotUsername);
            setForgotMessage(response.data.message);
            setForgotUsername('');
            setTimeout(() => {
                setShowForgot(false);
                setForgotMessage('');
            }, 5000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to process request. Please try again.');
        } finally {
            setForgotLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const userData = await login(username, password);

            // ROLE VALIDATION: Prevent cross-role login
            const roles = userData.roles || [];
            const isStudent = roles.includes('ROLE_STUDENT');
            const isRecruiter = roles.includes('ROLE_RECRUITER');

            // Allow Recruiters to use Admin tab
            if (activeTab === 'admin' && isStudent) {
                logout();
                setError('Student credentials cannot be used for Admin login. Please use the Student Login tab.');
                return;
            }

            if (activeTab === 'student' && !isStudent) {
                logout();
                setError('Staff/Recruiter credentials cannot be used for Student login. Please use the Admin Login tab.');
                return;
            }

            if (isRecruiter) {
                navigate('/recruiter-feedback');
            } else {
                navigate('/dashboard');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to login. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    const isFormEmpty = !username || !password;

    return (
        <div className="login-bg fade-in">
            <div className="login-card slide-up">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-gray-900">Welcome Back</h2>
                    <p className="text-gray-500 mt-2">Manage your career journey with SGP</p>
                </div>

                {/* Role Tabs */}
                <div className="login-tabs">
                    <div
                        className={`login-tab ${activeTab === 'student' ? 'active' : ''}`}
                        onClick={() => setActiveTab('student')}
                    >
                        <div className="flex items-center justify-center gap-2">
                            <UserCircle size={18} />
                            <span>Student Login</span>
                        </div>
                    </div>
                    <div
                        className={`login-tab ${activeTab === 'admin' ? 'active' : ''}`}
                        onClick={() => setActiveTab('admin')}
                    >
                        <div className="flex items-center justify-center gap-2">
                            <ShieldCheck size={18} />
                            <span>Admin Login</span>
                        </div>
                    </div>
                </div>



                {error && (
                    <div className="error-alert">
                        <AlertCircle size={20} />
                        <p>{error}</p>
                    </div>
                )}

                {/* Tab Content */}
                <div className="tab-content" key={activeTab}>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="form-group">
                            <label className="form-label">
                                {activeTab === 'student' ? 'Register Number' : 'Admin ID / Email'}
                            </label>
                            <div className="input-container">
                                <UserCircle className="input-icon" size={20} />
                                <input
                                    type="text"
                                    required
                                    value={username}
                                    onChange={(e) => setUsername(activeTab === 'student' ? e.target.value.toUpperCase() : e.target.value.toLowerCase())}
                                    className={`login-input ${activeTab === 'student' ? 'uppercase' : 'lowercase'}`}
                                    placeholder={activeTab === 'student' ? 'Ex: 459CS23045' : 'Admin ID or Email'}
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Password</label>
                            <div className="input-container">
                                <Lock className="input-icon" size={20} />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="login-input"
                                    placeholder="••••••••"
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                            <div className="flex justify-end mt-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowForgot(true);
                                        setError('');
                                    }}
                                    className="text-sm text-primary font-semibold hover:underline"
                                >
                                    Forgot Password?
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading || isFormEmpty}
                            className="btn btn-primary w-full py-4 text-lg"
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" size={20} />
                            ) : (
                                activeTab === 'student' ? 'Login as Student' : 'Login as Admin'
                            )}
                        </button>
                    </form>
                </div>

                {activeTab === 'student' && (
                    <p className="text-center mt-10 text-gray-500 font-medium">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-primary font-bold hover:underline">
                            Create One
                        </Link>
                    </p>
                )}
            </div>

            {/* Forgot Password Modal */}
            {showForgot && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full slide-up">
                        <div className="text-center mb-6">
                            <h3 className="text-2xl font-bold text-gray-900">Forgot Password</h3>
                            <p className="text-gray-500 mt-2 text-sm italic">
                                Your original password will be sent to your registered email address.
                            </p>
                        </div>

                        {forgotMessage && (
                            <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-500 text-green-700 rounded-lg flex items-center gap-3">
                                <ShieldCheck className="text-green-500" size={20} />
                                <p className="text-sm font-medium">{forgotMessage}</p>
                            </div>
                        )}

                        <form onSubmit={handleForgotSubmit} className="space-y-6">
                            <div className="form-group">
                                <label className="form-label">Register Number or Email</label>
                                <div className="input-container">
                                    <UserCircle className="input-icon" size={20} />
                                    <input
                                        type="text"
                                        required
                                        value={forgotUsername}
                                        onChange={(e) => setForgotUsername(e.target.value)}
                                        className="login-input"
                                        placeholder="Ex: 459CS23045 or email@example.com"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-3">
                                <button
                                    type="submit"
                                    disabled={forgotLoading || !forgotUsername}
                                    className="btn btn-primary w-full py-3 flex items-center justify-center gap-2"
                                >
                                    {forgotLoading ? <Loader2 className="animate-spin" size={18} /> : 'Send My Password'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowForgot(false);
                                        setForgotMessage('');
                                    }}
                                    className="btn bg-gray-100 text-gray-600 hover:bg-gray-200 w-full py-3"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Login;
