import ApiService from '@shopworx/services/api/api.service';

const reqConfig = { timeout: 45000 };
const base = '/server/executereport';

export default {
  getReport(reportName, customerId, userId, postData, queryParams) {
    const query = queryParams || '';
    return ApiService.post(`${base}/${reportName}?customerid=${customerId}&userid=${userId}${query}`, postData, reqConfig);
  },
};
