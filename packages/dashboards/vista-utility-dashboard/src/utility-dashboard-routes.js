const routes = [
  {
    path: 'utility-dashboard',
    component: () => import(/* webpackChunkName: "vista-utility-dashboard" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'vistaUtilityDashboard',
        component: () => import(/* webpackChunkName: "vista-utility-dashboard" */ './views/DashboardView.vue'),
      },
    ],
  },
];

export default routes;
