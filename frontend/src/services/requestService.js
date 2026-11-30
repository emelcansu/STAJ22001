import API from './api';

export const requestService = {

    // Sistemdeki bütün talepleri getirir
    async getAllRequests() {
        const response = await API.get('/requests');
        return response.data;
    },

    // Yalnızca giriş yapan temsilcinin açtığı talepleri getirir
    async getMyRequests() {
        const response = await API.get('/requests/mine');
        return response.data;
    },

    /*
     * Yeni talep oluşturur.
     * creatorUserId gönderilmez.
     * Backend, giriş yapan kullanıcıyı oturumdan bulur.
     */
    async createRequest(requestData) {
        const response = await API.post(
            '/requests/create',
            requestData
        );

        return response.data;
    },

    /*
     * Talep durumunu günceller.
     * changedByUserId gönderilmez.
     * Backend, işlemi yapan kullanıcıyı oturumdan bulur.
     */
    async updateRequestStatus(
        requestId,
        newStatus,
        notes = ''
    ) {
        const response = await API.put(
            `/requests/${requestId}/status`,
            null,
            {
                params: {
                    newStatus,
                    notes
                }
            }
        );

        return response.data;
    },

    /*
     * Giriş yapan temsilci kendi talebi için
     * iptal isteği oluşturur.
     */
    async requestCancellation(
        requestId,
        reason
    ) {
        return requestService.updateRequestStatus(
            requestId,
            'İptal Onayı Bekliyor',
            reason
        );
    },

    // Talebin durum geçmişini getirir
    async getRequestHistory(requestId) {
        const response = await API.get(
            `/requests/${requestId}/history`
        );

        return response.data;
    },

    /*
     * Operasyon yetkilisi iptal isteğini onaylar.
     * operationUserId gönderilmez.
     */
    async approveCancellation(
        requestId,
        notes
    ) {
        return requestService.updateRequestStatus(
            requestId,
            'İptal Edildi',
            notes ||
            'İptal talebi operasyon tarafından onaylandı.'
        );
    },

    /*
     * Operasyon yetkilisi iptal isteğini reddeder.
     * operationUserId gönderilmez.
     */
    async rejectCancellation(
        requestId,
        notes
    ) {
        if (!notes?.trim()) {
            throw new Error(
                'İptal ret gerekçesi zorunludur.'
            );
        }

        return requestService.updateRequestStatus(
            requestId,
            'CANCELLATION_REJECTED',
            `İptal talebi reddedildi: ${notes.trim()}`
        );
    }
};