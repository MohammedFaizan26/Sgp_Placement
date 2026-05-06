import axios from "axios";
import AuthService from "./auth.service";

const API_URL = "http://localhost:9090/api/placements";

const authHeader = () => {
    const user = AuthService.getCurrentUser();
    if (user && user.token) {
        return { Authorization: 'Bearer ' + user.token };
    } else {
        return {};
    }
};

const getAllJobs = () => {
    return axios.get(API_URL + "/jobs", { headers: authHeader() });
};

const createJob = (jobData) => {
    return axios.post(API_URL + "/jobs", jobData, { headers: authHeader() });
};

const updateJob = (id, jobData) => {
    return axios.put(API_URL + "/jobs/" + id, jobData, { headers: authHeader() });
};

const applyForJob = (jobId, studentId) => {
    return axios.post(API_URL + "/jobs/" + jobId + "/apply", { studentId }, { headers: authHeader() });
};

const getStudentApplications = (studentId) => {
    return axios.get(API_URL + "/student/" + studentId + "/applications", { headers: authHeader() });
};

const getJobApplications = (jobId) => {
    return axios.get(API_URL + "/jobs/" + jobId + "/applications", { headers: authHeader() });
};

const updateApplicationStatus = (jobId, enrollmentNumber, status) => {
    return axios.post(API_URL + "/jobs/" + jobId + "/status", { enrollmentNumber, status }, { headers: authHeader() });
};

const getTPOStats = (branch) => {
    return axios.get(API_URL + "/tpo/stats" + (branch ? `?branch=${branch}` : ""), { headers: authHeader() });
};

const getStudentStats = (studentId) => {
    return axios.get(API_URL + "/student/" + studentId + "/stats", { headers: authHeader() });
};

const getAllApplications = () => {
    return axios.get(API_URL + "/applications", { headers: authHeader() });
};

const deleteJob = (id) => {
    return axios.delete(API_URL + "/jobs/" + id, { headers: authHeader() });
};

const PlacementService = {
    getAllJobs,
    createJob,
    updateJob,
    deleteJob,
    applyForJob,
    getStudentApplications,
    getJobApplications,
    updateApplicationStatus,
    getTPOStats,
    getStudentStats,
    getAllApplications
};

export default PlacementService;
