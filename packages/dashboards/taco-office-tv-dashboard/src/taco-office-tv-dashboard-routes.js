const routes = [
  {
    path: 'taco-office-tv-dashboard',
    component: () => import(/* webpackChunkName: "taco-office-tv-dashboard" */ './views/Index.vue'),
    // meta: {
    //   permissionRequired: true,
    // },
    children: [
      {
        path: '',
        name: 'tacoOfficeTvDashboard',
        component: () => import(/* webpackChunkName: "taco-office-tv-dashboard" */ './views/DashboardView.vue'),
      },
    ],
  },
];

export default routes;
