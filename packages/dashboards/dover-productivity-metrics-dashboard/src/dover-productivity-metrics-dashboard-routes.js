const routes = [
  {
    path: 'dover-productivity-metrics-dashboard',
    component: () => import(/* webpackChunkName: "dover-productivity-metrics-dashboard" */ './views/Index.vue'),
    // meta: {
    //   permissionRequired: true,
    // },
    children: [
      {
        path: '',
        name: 'doverProductivityMetricsDashboard',
        component: () => import(/* webpackChunkName: "dover-productivity-metrics-dashboard" */ './views/DashboardView.vue'),
      },
    ],
  },
];

export default routes;
