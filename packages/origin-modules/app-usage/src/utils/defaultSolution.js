/**
 * Default solution data used as fallback when /server/solution/getallforsite returns no results.
 * Matches the exact nested structure returned by the real API.
 */
const DEFAULT_SOLUTION_DATA = {
  results: [
    {
      id: 241,
      solutionName: 'productioninsights',
      solutionDescription: 'Production Insights',
      modules: [
        {
          id: 247,
          moduleName: 'apps',
          moduleDescription: 'Apps',
          details: [
            {
              detailType: 'WEB_APP',
              webAppName: 'oemDefectEntry',
              webAppDescription: 'Defect',
              webAppLink: '/oas/#/oem-defect-entry',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'oemAutoConf',
              webAppDescription: 'auto confirmations',
              webAppLink: '/oas/#/oem-auto-conf',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'oemRepairEntry',
              webAppDescription: 'Repair',
              webAppLink: '/oas/#/oem-repair-entry',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'oemDigitalRecad',
              webAppDescription: 'Digital RECAD',
              webAppLink: '/oas/#/oem-digital-recad',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'downtimeLog',
              webAppDescription: 'Downtime Log',
              webAppLink: 'downtime-log',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'f10PartDetails',
              webAppDescription: 'F10 Part Details',
              webAppLink: '/oas/#/f10-part-details',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'oemReworkBayManagement',
              webAppDescription: 'Repair',
              webAppLink: '/oas/#/oem-rework-bay-management',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'rawdata',
              webAppDescription: 'Data Visualizer',
              webAppLink: 'rawdata',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'vinReportViewer',
              webAppDescription: 'Vin Report',
              webAppLink: 'vin-report-viewer',
            },
          ],
        },
        {
          id: 249,
          moduleName: 'kpidashboards',
          moduleDescription: 'KPI Dashboards',
          details: [
            {
              detailType: 'WEB_APP',
              webAppName: 'OpeReportDashboard',
              webAppDescription: 'Home',
              webAppLink: 'ope-report-dashboard',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'oemHourlyProduction',
              webAppDescription: 'Hourly Production',
              webAppLink: 'oem-hourly-production',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'oemCycletimeAnalysis',
              webAppDescription: 'Cycletime Analysis',
              webAppLink: 'oem-cycletime-analysis',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'oemDrrApp',
              webAppDescription: 'DRR',
              webAppLink: 'oem-drr-app',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'oemDowntimeDashboard',
              webAppDescription: 'Downtime Analysis',
              webAppLink: 'oem-downtime-dashboard',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'ProcessParameterDashboard',
              webAppDescription: 'Process Parameter',
              webAppLink: 'process-parameter-dashboard',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'oemMaintenanceDashboard',
              webAppDescription: 'Maintenance Analysis',
              webAppLink: 'oem-maintenance-dashboard',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'alarmsDashboard',
              webAppDescription: 'Alarms Analysis',
              webAppLink: 'oem-alarms-dashboard',
            },
          ],
        },
        {
          id: 250,
          moduleName: 'qcpdashboards',
          moduleDescription: 'QCP Dashboards',
          details: [
            {
              detailType: 'WEB_APP',
              webAppName: 'oemHourlyProductionQcp',
              webAppDescription: 'Hourly Production QCP',
              webAppLink: 'oem-hourly-production-qcp',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'oemQcpOpe',
              webAppDescription: 'QCP OPE',
              webAppLink: 'oem-qcp-ope',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'qcpWipEcom',
              webAppDescription: 'QCP WIP',
              webAppLink: 'qcp-wip-ecom',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'repairtimeDashboard',
              webAppDescription: 'Repair Time Analysis',
              webAppLink: 'oem-repairtime-dashboard',
            },
          ],
        },
        {
          id: 253,
          moduleName: 'dashboards',
          moduleDescription: 'Dashboards',
          details: [
            {
              detailType: 'WEB_APP',
              webAppName: 'stellantisPBSBufferAreaDashboard',
              webAppDescription: 'PBF Buffer Area',
              webAppLink: '/dashboards/#/d/stellantis-pbs-buffer-area-dashboard',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'stellantisPbsFlowDashboard',
              webAppDescription: 'PBS Flow',
              webAppLink: '/dashboards/#/d/stellantis-pbs-flow-dashboard',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'stellantisCarFlowManagementDashboard',
              webAppDescription: 'Car Flow',
              webAppLink: '/dashboards/#/d/stellantis-car-flow-management-dashboard',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'stellantisAndonDashboard',
              webAppDescription: 'Andon',
              webAppLink: '/dashboards/#/d/stellantis-andon-dashboard',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'stellantisDashboard',
              webAppDescription: 'Stellantis Dashboard',
              webAppLink: '/dashboards/#/d/stellantis-dashboard',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'stellantisHourlyProductionDashboard',
              webAppDescription: 'Hourly Production Dashboard',
              webAppLink: '/dashboards/#/d/stellantis-hourly-production-dashboard',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'stellantisHourlyProductionDashboardQcp',
              webAppDescription: 'Hourly Production Dashboard QCP',
              webAppLink: '/dashboards/#/d/stellantis-hourly-production-dashboard-qcp',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'announcementDashboard',
              webAppDescription: 'Announcement Dashboard',
              webAppLink: '/dashboards/#/d/announcement-dashboard',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'stellantisEngineAndTransmissionDashboard',
              webAppDescription: 'Engine And Transmission',
              webAppLink: '/dashboards/#/d/stellantis-engine-and-transmission-dashboard',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'gaProductionDashboard',
              webAppDescription: 'SMON Dashboard',
              webAppLink: '/dashboards/#/d/ga-production-dashboard',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'reworkBayManagementDashboard',
              webAppDescription: 'Bay Management',
              webAppLink: '/dashboards/#/d/rework-bay-management-dashboard',
            },
            {
              detailType: 'WEB_APP',
              webAppName: 'stellantisKpiDashboard',
              webAppDescription: 'QCP KPI',
              webAppLink: '/dashboards/#/d/stellantis-kpi-dashboard',
            },
          ],
        },
        {
          id: 259,
          moduleName: 'reports',
          moduleDescription: 'Reports',
          details: [
            {
              detailType: 'REPORTS_CATEGORY',
              reportsCategoryName: 'performance',
              reportsCategoryDescription: 'Performance',
              reportsCategoryLink: 'performance',
            },
            {
              detailType: 'REPORTS_CATEGORY',
              reportsCategoryName: 'alarms',
              reportsCategoryDescription: 'Alarms',
              reportsCategoryLink: 'alarms',
            },
            {
              detailType: 'REPORTS_CATEGORY',
              reportsCategoryName: 'quality',
              reportsCategoryDescription: 'Quality',
              reportsCategoryLink: 'quality',
            },
            {
              detailType: 'REPORTS_CATEGORY',
              reportsCategoryName: 'downtime',
              reportsCategoryDescription: 'Downtime',
              reportsCategoryLink: 'downtime',
            },
            {
              detailType: 'REPORTS_CATEGORY',
              reportsCategoryName: 'production',
              reportsCategoryDescription: 'Production',
              reportsCategoryLink: 'production',
            },
          ],
        },
        {
          id: 265,
          moduleName: 'masters',
          moduleDescription: 'Masters',
          details: [],
        },
        {
          id: 271,
          moduleName: 'admin',
          moduleDescription: 'Admin',
          details: [],
        },
      ],
    },
  ],
};

/**
 * Flattens nested solution API response into a flat array of records.
 * Handles both WEB_APP and REPORTS_CATEGORY detail types.
 * Each record: { moduleName, moduleDescription, webAppLink, webAppDescription, webAppName }
 * @param {Object} data - Raw API response from /server/solution/getallforsite
 * @returns {Array}
 */
export const flattenSolutionData = (data) => {
  const flat = [];
  if (!data || !Array.isArray(data.results)) return flat;

  data.results.forEach((sol) => {
    if (!Array.isArray(sol.modules)) return;

    sol.modules.forEach((mod) => {
      if (!mod.moduleName) return;

      // Module with no details: still add an entry so it appears in the dropdown
      if (!Array.isArray(mod.details) || mod.details.length === 0) {
        flat.push({
          moduleName: mod.moduleName,
          moduleDescription: mod.moduleDescription || mod.moduleName,
          moduleLink: mod.moduleLink || mod.moduleName,
          webAppLink: null,
          webAppDescription: null,
          webAppName: null,
        });
        return;
      }

      mod.details.forEach((detail) => {
        // Resolve description and link based on detailType
        const webAppDescription = detail.detailType === 'REPORTS_CATEGORY'
          ? (detail.reportsCategoryDescription || detail.reportsCategoryName || null)
          : (detail.webAppDescription || detail.webAppName || null);

        const webAppLink = detail.detailType === 'REPORTS_CATEGORY'
          ? null // report categories have no navigable webAppLink
          : (detail.webAppLink || null);

        const webAppName = detail.detailType === 'REPORTS_CATEGORY'
          ? (detail.reportsCategoryName || null)
          : (detail.webAppName || null);

        flat.push({
          moduleName: mod.moduleName,
          moduleDescription: mod.moduleDescription || mod.moduleName,
          moduleLink: mod.moduleLink || mod.moduleName,
          webAppLink,
          webAppDescription,
          webAppName,
        });
      });
    });
  });

  return flat;
};

export default DEFAULT_SOLUTION_DATA;
