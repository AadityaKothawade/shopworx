import ApiService from './api.service';

class GenerateReportService {
  constructor() {
    this.request = ApiService;
  }

  getReportCategories() {
    return this.request.get('/server/reportscategory');
  }

  generateReport(payload) {
    return this.request.post('/server/generatereport', payload);
  }

  previewReport(payload) {
    return this.request.post('/server/previewreport', payload);
  }

  addReport(payload) {
    return this.request.post('/server/addreport', payload);
  }

  modifyReport(payload) {
    return this.request.post('/server/modifyreport', payload);
  }

  executeReport(reportName, payload) {
    return this.request.post(`/server/executereport/${reportName}/?all=false`, payload);
  }
}

export default new GenerateReportService();
