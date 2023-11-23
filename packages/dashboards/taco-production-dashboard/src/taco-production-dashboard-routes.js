const routes = [
  {
    path: 'taco-production-dashboard',
    component: () => import(/* webpackChunkName: "taco-production-dashboard" */ './views/Index.vue'),
    // meta: {
    //   permissionRequired: true,
    // },
    children: [
      {
        path: '',
        name: 'tacoProductionDashboard',
        component: () => import(/* webpackChunkName: "taco-production-dashboard" */ './views/DashboardView.vue'),
      },
    ],
  },
];

export default routes;
