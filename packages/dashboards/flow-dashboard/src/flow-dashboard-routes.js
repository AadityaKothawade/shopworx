const routes = [
  {
    path: 'flow-dashboard',
    component: () => import(/* webpackChunkName: "flow-dashboard" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'flowDashboard',
        component: () => import(/* webpackChunkName: "flow-dashboard" */ './views/ShopfloorView.vue'),
      },
      {
        path: ':id',
        name: 'assetDetail',
        component: () => import(/* webpackChunkName: "flow-dashboard-asset" */ './views/AssetView.vue'),
        props: true,
      },
    ],
  },
];

export default routes;
