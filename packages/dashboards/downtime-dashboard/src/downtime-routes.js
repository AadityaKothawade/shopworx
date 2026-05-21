const routes = [
  {
    path: 'downtime-dashboard', // downtime-dashboard
    component: () => import(/* webpackChunkName: "downtime-dashboard" */ './views/Index.vue'),
    meta: {
      permissionRequired: false,
    },
    children: [
      {
        path: '',
        name: 'downtimeDashboard', // downtimeDashboard
        component: () => import(/* webpackChunkName: "downtime-dashboard" */ './views/downtimeDashboard.vue'),
      },
    ],
  },
];

export default routes;
