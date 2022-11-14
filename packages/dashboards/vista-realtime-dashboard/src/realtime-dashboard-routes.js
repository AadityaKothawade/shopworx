const routes = [
  {
    path: 'realtime-status-dashboard',
    component: () => import(/* webpackChunkName: "machine-status-dashboard" */ './views/Index.vue'),
    // meta: {
    //   permissionRequired: true,
    // },
    children: [
      {
        path: '',
        name: 'realtimeStatusDashboard',
        component: () => import(/* webpackChunkName: "process-dashboard" */ './views/DashboardView.vue'),
      },
    ],
  },
];

export default routes;
