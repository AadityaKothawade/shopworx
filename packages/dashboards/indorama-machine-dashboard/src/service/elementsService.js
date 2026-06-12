import ApiService from '@shopworx/services/api/api.service';

const reqConfig = { timeout: 45000 };
const base = '/server/elements';

export default {
  getElement(elementName, customerId, userId, queryParams) {
    const query = queryParams || '';
    return ApiService.get(`${base}/${elementName}/records?customerid=${customerId}&userid=${userId}${query}`, reqConfig);
  },
  getRecords(elementName, customerId, userId, postData, queryParams) {
    const query = queryParams || '';
    return ApiService.post(`${base}/${elementName}/getrecords?customerid=${customerId}&userid=${userId}${query}`, postData, reqConfig);
  },
};
