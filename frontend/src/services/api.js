import axios from 'axios';

// Tüm isteklerde tekrar tekrar tam URL yazmamak için bir axios instance oluşturuyoruz
const API = axios.create({
    baseURL: 'http://localhost:8080/api', // Spring Boot API ana dizini
    timeout: 5000,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true // Kimlik doğrulama/cookie süreçleri gerekirse aktif kalması için
});

// Hata yönetimi ve istek öncesi işlemler için interceptor (isteğe bağlı ama profesyonel bir yaklaşım)
API.interceptors.response.use(
    (response) => response,
    (error) => {
        console.error('API Hatası:', error.response?.data || error.message);
        return Promise.reject(error);
    }
);

export default API;