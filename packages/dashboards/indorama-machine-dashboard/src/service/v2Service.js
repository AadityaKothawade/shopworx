import ApiService from '@shopworx/services/api/api.service';

const reqConfig = { timeout: 45000 };
const base = '/server';

export default {
  getElementV2(elementName, customerId, userId, queryParams) {
    const query = queryParams || '';
    return ApiService.get(`${base}/${elementName}?customerid=${customerId}&userid=${userId}${query}`, reqConfig);
  },
};
