import API from './api';

export const customerService = {
    searchCustomer: async (searchType, searchValue) => {
        const params =
            searchType === 'tckn'
                ? { tckn: searchValue }
                : { phoneNumber: searchValue };

        const response = await API.get('/customers/search', { params });
        return response.data;
    }
};