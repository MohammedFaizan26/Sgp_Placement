import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import CompanyTicker from './components/CompanyTicker';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import StudentProfile from './pages/StudentProfile';
import About from './pages/About';
import Contact from './pages/Contact';
import PlacementUpdates from './pages/PlacementUpdates';
import StudentDetails from './pages/StudentDetails';
import CompanyForms from './pages/CompanyForms';
import CompanyRegistrationForm from './pages/CompanyRegistrationForm';
import RecruiterFeedback from './pages/RecruiterFeedback';
import ViewFeedbacks from './pages/ViewFeedbacks';
import './index.css';
import './styles/components.css';

const PrivateRoute = ({ children, roles }) => {
    const { user, loading } = useAuth();

    if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;
    if (!user) return <Navigate to="/login" />;

    if (roles && !roles.some(role => (user?.roles || []).includes(role))) {
        return <Navigate to="/dashboard" />;
    }

    return children;
};

function App() {
    return (
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <AuthProvider>
                <div className="min-h-screen flex flex-col">
                    <Navbar />
                    <main className="flex-grow">
                        <Routes>
                            <Route path="/" element={<LandingPage />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/register" element={<Register />} />
                            <Route path="/about" element={<About />} />
                            <Route path="/contact" element={<Contact />} />
                            <Route path="/placement-updates" element={<PlacementUpdates />} />

                            <Route path="/dashboard" element={
                                <PrivateRoute>
                                    <Dashboard />
                                </PrivateRoute>
                            } />

                            <Route path="/recruiter-feedback" element={
                                <PrivateRoute roles={['ROLE_RECRUITER']}>
                                    <RecruiterFeedback />
                                </PrivateRoute>
                            } />

                            <Route path="/profile" element={
                                <PrivateRoute roles={['ROLE_STUDENT']}>
                                    <StudentProfile />
                                </PrivateRoute>
                            } />

                            <Route path="/student-details/:id" element={
                                <PrivateRoute roles={['ROLE_HOD', 'ROLE_TPO', 'ROLE_PRINCIPAL']}>
                                    <StudentDetails />
                                </PrivateRoute>
                            } />

                            <Route path="/feedbacks" element={
                                <PrivateRoute roles={['ROLE_TPO', 'ROLE_PRINCIPAL', 'ROLE_HOD']}>
                                    <ViewFeedbacks />
                                </PrivateRoute>
                            } />

                            <Route path="/company-forms" element={
                                <PrivateRoute roles={['ROLE_TPO']}>
                                    <CompanyForms />
                                </PrivateRoute>
                            } />

                            <Route path="/company-registration" element={<CompanyRegistrationForm />} />
                        </Routes>
                    </main>
                </div>
            </AuthProvider>
        </Router >
    );
}

export default App;
