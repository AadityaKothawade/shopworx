const routes = [
  {
    path: 'machine-status-dashboard',
    component: () => import(/* webpackChunkName: "machine-status-dashboard" */ './views/Index.vue'),
    // meta: {
    //   permissionRequired: true,
    // },
    children: [
      {
        path: '',
        name: 'machineStatusDashboard',
        component: () => import(/* webpackChunkName: "process-dashboard" */ './views/DashboardView.vue'),
      },
    ],
  },
];

export default routes;
