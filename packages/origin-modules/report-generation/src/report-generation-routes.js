const routes = [
  {
    path: 'report-generation',
    name: 'reportGeneration',
    component: () => import(
      /* webpackChunkName: "report-generation" */
      './views/ReportGeneration.vue'
    ),
    meta: {
      permissionRequired: false,
    },
  },
  {
    path: 'report-generation/output',
    name: 'reportOutput',
    component: () => import(
      /* webpackChunkName: "report-output" */
      './views/ReportOutput.vue'
    ),
    meta: {
      permissionRequired: false,
    },
  },
  {
    path: 'report-generation/edit',
    name: 'reportEdit',
    component: () => import(
      /* webpackChunkName: "report-edit" */
      './views/ReportEdit.vue'
    ),
    meta: {
      permissionRequired: false,
    },
  },
];

export default routes;
