const routes = [
  {
    path: 'dover-production-dashboard',
    component: () => import(/* webpackChunkName: "dover-production-dashboard" */ './views/Index.vue'),
    // meta: {
    //   permissionRequired: true,
    // },
    children: [
      {
        path: '',
        name: 'doverProductionDashboard',
        component: () => import(/* webpackChunkName: "dover-production-dashboard" */ './views/DashboardView.vue'),
      },
    ],
  },
];

export default routes;
