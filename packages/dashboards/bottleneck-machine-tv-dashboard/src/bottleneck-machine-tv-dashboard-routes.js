const routes = [
  {
    path: 'bottleneck-machine-tv-dashboard',
    component: () => import(/* webpackChunkName: "bottleneck-machine-tv-dashboard" */ './views/Index.vue'),
    // meta: {
    //   permissionRequired: true,
    // },
    children: [
      {
        path: '',
        name: 'bottleneckMachineTvDashboard',
        component: () => import(/* webpackChunkName: "bottleneck-machine-tv-dashboard" */ './views/DashboardView.vue'),
      },
    ],
  },
];

export default routes;
