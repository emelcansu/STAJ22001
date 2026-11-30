import API from './api';

export const userService = {
    // Tüm kullanıcıları backend'den çeker (/api/admin/users)
    getAllUsers: async () => {
        const response = await API.get('/admin/users');
        return response.data;
    },

    // Kullanıcı aktif/pasif durumunu günceller (/api/admin/users/{userId}/active?active=true/false)
    updateActiveStatus: async (userId, active) => {
        const response = await API.put(`/admin/users/${userId}/active`, null, {
            params: { active }
        });
        return response.data;
    }
};