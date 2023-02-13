const routes = [
  {
    path: 'management-trend-dashboard',
    component: () => import(/* webpackChunkName: "management-trend-dashboard" */ './views/Index.vue'),
    // meta: {
    //   permissionRequired: true,
    // },
    children: [
      {
        path: '',
        name: 'managementTrendDashboard',
        component: () => import(/* webpackChunkName: "management-trend-dashboard" */ './views/DashboardView.vue'),
      },
    ],
  },
];

export default routes;
