const routes = [
  {
    path: 'sop-dashboard',
    component: () => import(/* webpackChunkName: "sop-dashboard" */ './views/Index.vue'),
    // meta: {
    //   permissionRequired: true,
    // },
    children: [
      {
        path: '',
        name: 'sopDashboard',
        component: () => import(/* webpackChunkName: "sop-dashboard" */ './views/DashboardView.vue'),
      },
    ],
  },
];

export default routes;
