const routes = [
  {
    path: 'camso-dashboard',
    component: () => import(/* webpackChunkName: "camso-dashboard" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'camsoDashboard',
        component: () => import(/* webpackChunkName: "camso-dashboard" */ './views/CamsoDashboard.vue'),
      },
      {
        path: ':id',
        name: 'assetDetail',
        component: () => import(/* webpackChunkName: "camso-dashboard-asset" */ './views/AssetView.vue'),
        props: true,
      },
    ],
  },
];

export default routes;
