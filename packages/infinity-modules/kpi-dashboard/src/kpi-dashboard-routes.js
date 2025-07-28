const routes = [
  {
    path: 'kpi-dashboard',
    name: 'home',
    component: () => import(/* webpackChunkName: "user-dashboard" */ './views/kpiDashboard.vue'),
    meta: {
      permissionRequired: false,
    },
  },
];

export default routes;
