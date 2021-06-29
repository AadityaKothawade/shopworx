const routes = [
  {
    path: 'rst-process-dashboard',
    component: () => import(/* webpackChunkName: "rst-process-dashboard" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'rstProcessDashboard',
        component: () => import(/* webpackChunkName: "rst-process-dashboard" */ './views/RSTProcessDashboard.vue'),
      },
    ],
  },
];

export default routes;
