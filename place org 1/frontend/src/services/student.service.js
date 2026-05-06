import axios from "axios";
import AuthService from "./auth.service";

const API_URL = "http://localhost:9090/api/students/";

const authHeader = () => {
    const user = AuthService.getCurrentUser();
    if (user && user.token) {
        return { Authorization: 'Bearer ' + user.token };
    } else {
        return {};
    }
};

const getMyProfile = (userId) => {
    return axios.get(API_URL + `me/${userId}`, { headers: authHeader() });
};

const updateMyProfile = (userId, studentData) => {
    return axios.post(API_URL + `me/${userId}`, studentData, { headers: authHeader() });
};

const getAllStudents = () => {
    return axios.get(API_URL + "all", { headers: authHeader() });
};

const downloadResume = (id, fullName) => {
    return axios.get(API_URL + `resume/${id}`, {
        headers: authHeader(),
        responseType: 'blob'
    }).then((response) => {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${fullName}_Resume.pdf`);
        document.body.appendChild(link);
        link.click();
    });
};

const getStudentById = (id) => {
    return axios.get(API_URL + id, { headers: authHeader() });
};

const StudentService = {
    getMyProfile,
    updateMyProfile,
    getAllStudents,
    getStudentById,
    downloadResume
};

export default StudentService;
