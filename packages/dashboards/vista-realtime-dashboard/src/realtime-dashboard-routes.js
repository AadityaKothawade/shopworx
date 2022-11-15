const routes = [
  {
    path: 'realtime-status-dashboard',
    component: () => import(/* webpackChunkName: "realtime-status-dashboard" */ './views/Index.vue'),
    // meta: {
    //   permissionRequired: true,
    // },
    children: [
      {
        path: '',
        name: 'realtimeStatusDashboard',
        component: () => import(/* webpackChunkName: "realtime-dashboard" */ './views/DashboardView.vue'),
      },
    ],
  },
];

export default routes;
