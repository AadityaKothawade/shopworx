const routes = [
  {
    path: 'line-dashboard',
    component: () => import(/* webpackChunkName: "line-dashboard" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'lineDashboard',
        component: () => import(/* webpackChunkName: "line-dashboard" */ './views/DashboardView.vue'),
      },
    ],
  },
];

export default routes;
