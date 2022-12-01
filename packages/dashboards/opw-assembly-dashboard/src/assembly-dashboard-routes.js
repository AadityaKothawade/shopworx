const routes = [
  {
    path: 'assembly-dashboard',
    component: () => import(/* webpackChunkName: "assembly-dashboard" */ './views/Index.vue'),
    // meta: {
    //   permissionRequired: true,
    // },
    children: [
      {
        path: '',
        name: 'assemblyDashboard',
        component: () => import(/* webpackChunkName: "assembly-dashboard" */ './views/DashboardView.vue'),
      },
    ],
  },
];

export default routes;
