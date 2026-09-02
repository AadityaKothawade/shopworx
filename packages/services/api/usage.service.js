import ApiService from './api.service';

class UsageService {
  constructor() {
    this.request = ApiService;
  }

  /**
   * Fetch usage records for the audit element.
   * GET request to /server/elements/audit/records with query parameters.
   * Query parameters: datefrom, dateto (timestamps in milliseconds, consistent with other modules)
   * Response includes records with URI, requestMethod, userId, createdTimestamp fields.
   */
  fetchUsage(params = {}) {
    const queryParams = {};
    if (params.datefrom !== undefined) {
      queryParams.datefrom = params.datefrom;
    }
    if (params.dateto !== undefined) {
      queryParams.dateto = params.dateto;
    }
    return this.request.get('/server/elements/audit/records', { params: queryParams });
  }

  /**
   * Fetch web app definitions.
   * GET /server/webapp
   * Returns list of web apps with webAppLink, webAppDescription, etc.
   */
  fetchWebApps() {
    return this.request.get('/server/webapp');
  }

  /**
   * Fetch solution modules configured for the current site.
   * GET /solutions/getallforsite
   * Returns nested structure: results[].modules[].details[] with webAppLink, webAppDescription, etc.
   */
  fetchSolution() {
    return this.request.get('/server/solution/getallforsite');
  }

  /**
   * Fetch page view records from the audit element.
   * Filters by type == "pageview" to return only page visit tracking records.
   * Query parameters: datefrom, dateto (timestamps in milliseconds)
   */
  fetchPageViews(params = {}) {
    const queryParams = {};
    if (params.datefrom !== undefined) {
      queryParams.datefrom = params.datefrom;
    }
    if (params.dateto !== undefined) {
      queryParams.dateto = params.dateto;
    }
    queryParams.query = 'type == "pageview"';
    return this.request.get('/server/elements/audit/records', { params: queryParams });
  }
}

export default new UsageService();

