const routes = [
  {
    path: 'sop-dashboard',
    component: () => import(/* webpackChunkName: "machine-status-dashboard" */ './views/Index.vue'),
    // meta: {
    //   permissionRequired: true,
    // },
    children: [
      {
        path: '',
        name: 'sopDashboard',
        component: () => import(/* webpackChunkName: "process-dashboard" */ './views/DashboardView.vue'),
      },
    ],
  },
];

export default routes;
