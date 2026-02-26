const routes = [
  {
    path: 'multisite-dashboard',
    component: () => import(/* webpackChunkName: "multisite-dashboard" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'multisiteDashboard',
        component: () => import(/* webpackChunkName: "multisite-dashboard" */ './views/MultisiteDashboard.vue'),
      },
    ],
  },
];

export default routes;
