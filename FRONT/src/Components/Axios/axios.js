import axios from "axios";
import secureLocalStorage from "react-secure-storage";

const axiosInstance = axios.create({
    baseURL: "/api/"
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
    failedQueue.forEach(prom => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });
    failedQueue = [];
};

axiosInstance.interceptors.request.use(config => {
    const token = secureLocalStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

axiosInstance.interceptors.response.use(
    response => response,
    async error => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {

            if (isRefreshing) {
                return new Promise(function (resolve, reject) {
                    failedQueue.push({ resolve, reject });
                })
                    .then(token => {
                        originalRequest.headers.Authorization = 'Bearer ' + token;
                        return axiosInstance(originalRequest);
                    })
                    .catch(err => Promise.reject(err));
            }

            originalRequest._retry = true;
            isRefreshing = true;

            const refresh = secureLocalStorage.getItem("refresh");

            try {
                const res = await axios.post(
                    "/api/user/refresh",
                    { refreshToken: refresh }
                );

                const newAccess = res.data.accessToken;

                secureLocalStorage.setItem("token", newAccess);

                processQueue(null, newAccess);

                originalRequest.headers.Authorization = `Bearer ${newAccess}`;

                return axiosInstance(originalRequest);

            } catch (err) {
                processQueue(err, null);
                secureLocalStorage.clear();
                window.alert("Tempo expirado, faça login novamente.")
                window.location.href = "/login";
                return Promise.reject(err);
            } finally {
                isRefreshing = false;
            }
        }

        return Promise.reject(error);
    }
);

export default axiosInstance;
