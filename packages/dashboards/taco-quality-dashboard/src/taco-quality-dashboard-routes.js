const routes = [
  {
    path: 'taco-quality-dashboard',
    component: () => import(/* webpackChunkName: "taco-quality-dashboard" */ './views/Index.vue'),
    // meta: {
    //   permissionRequired: true,
    // },
    children: [
      {
        path: '',
        name: 'tacoQualityDashboard',
        component: () => import(/* webpackChunkName: "taco-quality-dashboard" */ './views/DashboardView.vue'),
      },
    ],
  },
];

export default routes;
