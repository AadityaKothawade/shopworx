const routes = [
  {
    path: 'bottleneck-machine-dashboard',
    name: 'bottleneckMachine',
    component: () => import(/* webpackChunkName: "bottleneck-machine-dashboard" */ './views/UserDashboard.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
