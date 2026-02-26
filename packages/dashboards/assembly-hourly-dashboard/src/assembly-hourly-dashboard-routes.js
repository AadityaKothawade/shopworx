const routes = [
  {
    path: 'assembly-hourly-dashboard',
    component: () => import(/* webpackChunkName: "assembly-hourly-dashboard" */ './views/Index.vue'),
    // meta: {
    //   permissionRequired: true,
    // },
    children: [
      {
        path: '',
        name: 'assemblyHourlyDashboard',
        component: () => import(/* webpackChunkName: "assembly-hourly-dashboard" */ './views/DashboardView.vue'),
      },
    ],
  },
];

export default routes;
