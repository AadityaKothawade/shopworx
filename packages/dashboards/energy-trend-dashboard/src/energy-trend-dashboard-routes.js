const routes = [
  {
    path: 'energy-trend-dashboard',
    component: () => import(/* webpackChunkName: "energy-trend-dashboard" */ './views/Index.vue'),
    meta: {
      permissionRequired: false,
    },
    children: [
      {
        path: '',
        name: 'energyTrendDashboard',
        component: () => import(/* webpackChunkName: "energy-trend-dashboard" */ './views/DashboardView.vue'),
      },
    ],
  },
];

export default routes;
