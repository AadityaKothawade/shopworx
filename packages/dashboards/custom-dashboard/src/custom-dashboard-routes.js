const routes = [
  {
    path: 'custom',
    component: () => import(/* webpackChunkName: "custom-dashboard" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'customDashboard',
        component: () => import(/* webpackChunkName: "custom-dashboard" */ './views/CustomDashboard.vue'),
      },
    ],
  },
];

export default routes;
