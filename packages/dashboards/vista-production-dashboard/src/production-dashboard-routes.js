const routes = [
  {
    path: 'production-dashboard',
    component: () => import(/* webpackChunkName: "production-dashboard" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'vistaProductionDashboard',
        component: () => import(/* webpackChunkName: "production-dashboard" */ './views/DashboardView.vue'),
      },
    ],
  },
];

export default routes;
