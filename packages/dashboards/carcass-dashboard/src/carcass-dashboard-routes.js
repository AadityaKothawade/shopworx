const routes = [
  {
    path: 'carcass-dashboard',
    component: () => import(/* webpackChunkName: "carcass-dashboard" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'carcassDashboard',
        component: () => import(/* webpackChunkName: "carcass-dashboard" */ './views/CarcassDashboard.vue'),
      },
      {
        path: ':id',
        name: 'assetDetail',
        component: () => import(/* webpackChunkName: "carcass-dashboard-asset" */ './views/AssetView.vue'),
        props: true,
      },
    ],
  },
];

export default routes;
