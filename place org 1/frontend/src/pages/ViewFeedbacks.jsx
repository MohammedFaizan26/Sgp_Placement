
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Star, Download, ChevronRight, MessageSquare, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const API_URL = "http://localhost:9090";

const ViewFeedbacks = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [feedbacks, setFeedbacks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedFeedback, setSelectedFeedback] = useState(null);

    const handleDownloadPDF = () => {
        try {
            if (feedbacks.length === 0) return;
            const doc = new jsPDF();

            // Header
            doc.setFontSize(20);
            doc.setTextColor(124, 58, 237);
            doc.text("Recruiter Feedbacks Summary Report", 14, 20);

            doc.setFontSize(10);
            doc.setTextColor(107, 114, 128);
            doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 28);
            doc.text(`Total Feedbacks: ${feedbacks.length}`, 14, 33);

            const tableColumn = ["Company", "Recruiter", "Designation", "Email", "Phone", "Date", "Average Rating"];
            const tableRows = feedbacks.map(f => [
                f.companyName,
                f.recruiterName,
                f.designation || 'N/A',
                f.email || 'N/A',
                f.phoneNumber || 'N/A',
                new Date(f.visitDate).toLocaleDateString(),
                calculateAverage(f) + " / 5"
            ]);

            autoTable(doc, {
                startY: 40,
                head: [tableColumn],
                body: tableRows,
                headStyles: { fillColor: [124, 58, 237] },
                theme: 'striped'
            });

            doc.save(`All_Feedbacks_Report_${new Date().toISOString().split('T')[0]}.pdf`);
        } catch (error) {
            console.error("PDF Summary Error:", error);
            alert("Failed to generate PDF summary. Check console for details.");
        }
    };

    const handleDownloadSinglePDF = (f) => {
        try {
            if (!f) return;
            const doc = new jsPDF();

            // Header
            doc.setFillColor(124, 58, 237);
            doc.rect(0, 0, 210, 50, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(24);
            doc.setFont("helvetica", "bold");
            doc.text((f.companyName || 'COMPANY').toUpperCase(), 14, 20);

            // Change font for details
            doc.setFontSize(10);
            doc.setFont("helvetica", "normal");
            doc.text(`Recruiter: ${f.recruiterName || 'N/A'} (${f.designation || 'N/A'})`, 14, 29);
            doc.text(`Email: ${f.email || 'N/A'}`, 14, 34);
            doc.text(`Phone: ${f.phoneNumber || 'N/A'}`, 14, 39);
            doc.text(`Visit Date: ${new Date(f.visitDate).toLocaleDateString()}`, 14, 44);

            // Score on the right
            doc.setFontSize(15);
            doc.setFont("helvetica", "bold");
            doc.text(`Score: ${calculateAverage(f)} / 5`, 160, 32);

            // Attribute Ratings
            doc.setTextColor(31, 41, 55);
            doc.setFontSize(14);
            doc.setFont("helvetica", "bold");
            doc.text("Attribute Ratings", 14, 62);

            const ratingsData = [
                ['Academic Proficiency', f.academicProficiency],
                ['Technical Knowledge', f.technicalKnowledge],
                ['Communication Skills', f.communicationSkills],
                ['Theoretical Knowledge', f.theoreticalKnowledge],
                ['Practical Knowledge', f.practicalKnowledge],
                ['Confidence', f.confidence],
                ['Attitude', f.attitude],
                ['Behavior & Grooming', f.behaviorGrooming],
                ['Resume Preparation', f.resumePreparation],
                ['Selection Process Preparedness', f.selectionProcessPreparedness],
                ['Written Test Performance', f.writtenTestPerformance],
                ['Interview Performance', f.interviewPerformance],
                ['Infrastructure Facilities', f.infrastructureFacilities],
                ['Coordination (Placement Officer)', f.coordinationPlacementOfficer],
            ].map(([label, score]) => [label, score || 'N/A']);

            autoTable(doc, {
                startY: 66,
                head: [['Attribute', 'Rating (1-5)']],
                body: ratingsData,
                theme: 'striped',
                headStyles: { 
                    fillColor: [124, 58, 237],
                    padding: 3,
                    fontSize: 10
                },
                columnStyles: {
                    0: { cellWidth: 130, halign: 'left' },
                    1: { cellWidth: 50, halign: 'center' }
                },
                styles: { 
                    fontSize: 9,
                    cellPadding: 2,
                    valign: 'middle'
                },
                margin: { left: 14, right: 14 }
            });

            // Feedback Text
            let finalY = doc.lastAutoTable?.finalY || 150;
            finalY += 10;

            if (finalY > 250) {
                doc.addPage();
                finalY = 20;
            }

            doc.setFontSize(14);
            doc.text("Experience & Suggestions", 14, finalY);

            doc.setFontSize(11);
            doc.setFont("helvetica", "bold");
            doc.text("Overall Experience:", 14, finalY + 10);
            doc.setFont("helvetica", "normal");
            const expLines = doc.splitTextToSize(f.overallExperience || "No comments provided.", 180);
            doc.text(expLines, 14, finalY + 16);

            const suggY = finalY + 20 + (expLines.length * 6);
            doc.setFont("helvetica", "bold");
            doc.text("Suggestions for Improvement:", 14, suggY);
            doc.setFont("helvetica", "normal");
            const suggLines = doc.splitTextToSize(f.suggestions || "No suggestions provided.", 180);
            doc.text(suggLines, 14, suggY + 6);

            // Footer
            const pageCount = doc.internal.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i);
                doc.setFontSize(8);
                doc.setTextColor(156, 163, 175);
                doc.text(`Sanjay Gandhi Polytechnic Placement Portal - Confidential Feedback Report`, 105, 290, { align: 'center' });
            }

            doc.save(`${f.companyName}_Feedback_${f.visitDate}.pdf`);
        } catch (error) {
            console.error("PDF Single Error:", error);
            alert("Failed to generate PDF. Check console for details.");
        }
    };

    useEffect(() => {
        const fetchFeedbacks = async () => {
            try {
                const token = user?.token;
                if (!token) {
                    setLoading(false);
                    return;
                }
                const response = await axios.get(`${API_URL}/api/feedback/all`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                setFeedbacks(response.data);
                setLoading(false);
            } catch (error) {
                console.error("Error fetching feedbacks:", error);
                setLoading(false);
            }
        };

        if (user && (user.roles?.includes('ROLE_TPO') || user.roles?.includes('ROLE_PRINCIPAL') || user.roles?.includes('ROLE_HOD'))) {
            fetchFeedbacks();
        } else if (!user) {
            navigate('/login');
        } else {
            navigate('/dashboard');
        }
    }, [user, navigate]);

    // calculate average rating for a feedback entry
    const calculateAverage = (feedback) => {
        const fields = [
            'academicProficiency', 'technicalKnowledge', 'communicationSkills',
            'theoreticalKnowledge', 'practicalKnowledge', 'confidence', 'attitude',
            'behaviorGrooming', 'resumePreparation', 'selectionProcessPreparedness',
            'writtenTestPerformance', 'interviewPerformance',
            'infrastructureFacilities', 'coordinationPlacementOfficer'
        ];
        let sum = 0;
        let count = 0;
        fields.forEach(f => {
            if (feedback[f]) {
                sum += feedback[f];
                count++;
            }
        });
        return count > 0 ? (sum / count).toFixed(1) : 0;
    };

    if (loading) return <div className="p-8 text-center">Loading Feedbacks...</div>;

    return (
        <div className="min-h-screen bg-gray-50 pt-[140px] pb-12 px-6 md:px-12">
            <div className="max-w-7xl mx-auto">
                <button
                    onClick={() => navigate('/dashboard')}
                    className="flex items-center gap-2 text-gray-600 hover:text-purple-600 mb-6 transition-colors"
                >
                    <ArrowLeft size={20} /> Back to Dashboard
                </button>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Recruiter Feedbacks</h1>
                    <button
                        onClick={handleDownloadPDF}
                        disabled={feedbacks.length === 0}
                        className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-red-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <FileText size={20} />
                        Download PDF Report
                    </button>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {/* List of Feedbacks */}
                    <div className="md:col-span-1 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden h-[calc(100vh-200px)] flex flex-col">
                        <div className="p-4 border-b border-gray-100 bg-gray-50">
                            <h2 className="font-bold text-gray-700">Submissions ({feedbacks.length})</h2>
                        </div>
                        <div className="overflow-y-auto flex-grow p-2 space-y-2">
                            {feedbacks.length === 0 ? (
                                <p className="text-center text-gray-400 py-8">No feedbacks yet.</p>
                            ) : (
                                feedbacks.map(feedback => (
                                    <div
                                        key={feedback.id}
                                        onClick={() => setSelectedFeedback(feedback)}
                                        className={`p-4 rounded-xl cursor-pointer transition-all border ${selectedFeedback?.id === feedback.id ? 'bg-purple-50 border-purple-200 shadow-sm' : 'bg-white border-transparent hover:bg-gray-50'}`}
                                    >
                                        <div className="flex justify-between items-start mb-1">
                                            <h3 className="font-bold text-gray-900">{feedback.companyName}</h3>
                                            <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-bold flex items-center gap-1">
                                                <Star size={10} fill="currentColor" /> {calculateAverage(feedback)}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-500 mb-1">{feedback.recruiterName}</p>
                                        <p className="text-xs text-gray-400">{new Date(feedback.visitDate).toLocaleDateString()}</p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Feedback Details */}
                    <div className="md:col-span-2">
                        {selectedFeedback ? (
                            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-right-4 duration-300">
                                <div className="p-8 border-b border-gray-100 bg-gradient-to-r from-purple-600 to-indigo-600 text-white relative">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h2 className="text-2xl font-bold mb-2">{selectedFeedback.companyName}</h2>
                                            <div className="flex flex-wrap gap-4 text-sm opacity-90">
                                                <span className="bg-white/20 px-3 py-1 rounded-lg backdrop-blur-sm">
                                                    Recruiter: {selectedFeedback.recruiterName} ({selectedFeedback.designation || 'N/A'})
                                                </span>
                                                <span className="bg-white/20 px-3 py-1 rounded-lg backdrop-blur-sm">
                                                    Email: {selectedFeedback.email || 'N/A'}
                                                </span>
                                                <span className="bg-white/20 px-3 py-1 rounded-lg backdrop-blur-sm">
                                                    Phone: {selectedFeedback.phoneNumber || 'N/A'}
                                                </span>
                                                <span className="bg-white/20 px-3 py-1 rounded-lg backdrop-blur-sm">
                                                    Date: {new Date(selectedFeedback.visitDate).toLocaleDateString()}
                                                </span>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleDownloadSinglePDF(selectedFeedback)}
                                            className="bg-white/20 hover:bg-white/30 p-2 rounded-xl backdrop-blur-sm transition-all flex items-center gap-2 text-sm font-bold border border-white/30"
                                            title="Download this feedback as PDF"
                                        >
                                            <Download size={18} />
                                            <span>PDF</span>
                                        </button>
                                    </div>
                                </div>

                                <div className="p-8 space-y-8 h-[calc(100vh-300px)] overflow-y-auto">
                                    {/* Ratings Grid */}
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-800 mb-4 pb-2 border-b">Attribute Ratings</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                                            {[
                                                ['Academic Proficiency', selectedFeedback.academicProficiency],
                                                ['Technical Knowledge', selectedFeedback.technicalKnowledge],
                                                ['Communication Skills', selectedFeedback.communicationSkills],
                                                ['Theoretical Knowledge', selectedFeedback.theoreticalKnowledge],
                                                ['Practical Knowledge', selectedFeedback.practicalKnowledge],
                                                ['Confidence', selectedFeedback.confidence],
                                                ['Attitude', selectedFeedback.attitude],
                                                ['Behavior & Grooming', selectedFeedback.behaviorGrooming],
                                                ['Resume Preparation', selectedFeedback.resumePreparation],
                                                ['Selection Preparedness', selectedFeedback.selectionProcessPreparedness],
                                                ['Written Test Performance', selectedFeedback.writtenTestPerformance],
                                                ['Interview Performance', selectedFeedback.interviewPerformance],
                                                ['Infrastructure', selectedFeedback.infrastructureFacilities],
                                                ['Coordination', selectedFeedback.coordinationPlacementOfficer],
                                            ].map(([label, score]) => (
                                                <div key={label} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                                    <span className="text-gray-600 font-medium">{label}</span>
                                                    <div className="flex gap-1">
                                                        {[1, 2, 3, 4, 5].map(star => (
                                                            <div
                                                                key={star}
                                                                className={`w-2 h-6 rounded-sm ${star <= score ? 'bg-purple-500' : 'bg-gray-200'}`}
                                                            />
                                                        ))}
                                                        <span className="ml-2 font-bold text-gray-700 w-4">{score}</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Text Feedback */}
                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
                                            <h4 className="font-bold text-blue-800 mb-3">Overall Experience</h4>
                                            <p className="text-blue-900 text-sm leading-relaxed whitespace-pre-wrap">
                                                {selectedFeedback.overallExperience || "No comments provided."}
                                            </p>
                                        </div>
                                        <div className="bg-orange-50 p-6 rounded-xl border border-orange-100">
                                            <h4 className="font-bold text-orange-800 mb-3">Suggestions</h4>
                                            <p className="text-orange-900 text-sm leading-relaxed whitespace-pre-wrap">
                                                {selectedFeedback.suggestions || "No suggestions provided."}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-gray-400 bg-white rounded-2xl border border-dashed border-gray-200 p-12">
                                <MessageSquare size={48} className="mb-4 opacity-20" />
                                <p>Select a feedback entry to view details</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ViewFeedbacks;
