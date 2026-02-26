const routes = [
  {
    path: 'dljm-utility-dashboard',
    component: () => import(/* webpackChunkName: "utility-dashboard" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'dljmUtilityDashboard',
        component: () => import(/* webpackChunkName: "utility-dashboard" */ './views/UtilityDashboard.vue'),
      },
    ],
  },
];

export default routes;
