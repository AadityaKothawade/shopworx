const routes = [
  {
    path: 'dover-plant-metrics-dashboard',
    component: () => import(/* webpackChunkName: "dover-production-dashboard" */ './views/Index.vue'),
    // meta: {
    //   permissionRequired: true,
    // },
    children: [
      {
        path: '',
        name: 'doverPlantMetricsDashboard',
        component: () => import(/* webpackChunkName: "dover-plant-metrics-dashboard" */ './views/DashboardView.vue'),
      },
    ],
  },
];

export default routes;
