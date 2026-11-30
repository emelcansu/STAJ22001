import api from './api';

export const adminUserService = {
    async getUsers() {
        const response = await api.get('/admin/users');
        return response.data;
    },

    async createUser(userData) {
        const response = await api.post(
            '/admin/users',
            userData
        );

        return response.data;
    },

    async updateActiveStatus(userId, active) {
        const response = await api.put(
            `/admin/users/${userId}/active`,
            null,
            {
                params: {
                    active
                }
            }
        );

        return response.data;
    },

    async updateRole(userId, roleName) {
        const response = await api.put(
            `/admin/users/${userId}/role`,
            null,
            {
                params: {
                    roleName
                }
            }
        );

        return response.data;
    },

    async deleteUser(userId) {
        await api.delete(
            `/admin/users/${userId}`
        );
    }
};