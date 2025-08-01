const routes = [
  {
    path: 'kpi-dashboard',
    name: 'kpi-dashboard',
    component: () => import(/* webpackChunkName: "kpi-dashboard" */ './views/kpiDashboard.vue'),
    meta: {
      permissionRequired: false,
    },
  },
];

export default routes;
