import API from './api';

export const processDefinitionService = {

    // Bütün işlem tanımlarını ve adımlarını getirir
    async getProcesses() {
        const response = await API.get(
            '/operation/processes'
        );

        return response.data;
    },

    // Seçilen işlemin ayrıntılarını getirir
    async getProcess(processId) {
        const response = await API.get(
            `/operation/processes/${processId}`
        );

        return response.data;
    },

    // Yeni işlem ve işlem adımlarını oluşturur
    async createProcess(processData) {
        const response = await API.post(
            '/operation/processes',
            processData
        );

        return response.data;
    },

    // Var olan işleme yeni bir adım ekler
    async addStep(processId, stepData) {
        const response = await API.post(
            `/operation/processes/${processId}/steps`,
            stepData
        );

        return response.data;
    },

    // İşlemi aktif veya pasif yapar
    async updateActiveStatus(processId, active) {
        const response = await API.put(
            `/operation/processes/${processId}/active`,
            null,
            {
                params: {
                    active
                }
            }
        );

        return response.data;
    }
};