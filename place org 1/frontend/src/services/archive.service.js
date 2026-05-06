import axios from "axios";
import AuthService from "./auth.service";

const API_URL = "http://localhost:9090/api/archive/";

const authHeader = () => {
    const user = AuthService.getCurrentUser();
    if (user && user.token) {
        return { Authorization: 'Bearer ' + user.token };
    } else {
        return {};
    }
};

const storeArchive = (year) => {
    return axios.post(API_URL + "store?year=" + encodeURIComponent(year), null, { headers: authHeader() });
};

const getArchiveYears = () => {
    return axios.get(API_URL + "years", { headers: authHeader() });
};

const getArchiveData = (year) => {
    return axios.get(API_URL + "data/" + encodeURIComponent(year), { headers: authHeader() });
};

const ArchiveService = {
    storeArchive,
    getArchiveYears,
    getArchiveData
};

export default ArchiveService;
