const routes = [
  {
    path: 'cylinder-block-dashboard',
    component: () => import(/* webpackChunkName: "stellantis-paint-shop-jph-graph-dashboard" */ './views/Index.vue'),
    meta: {
      permissionRequired: false,
    },
    children: [
      {
        path: '',
        name: 'cylinderBlockDashboard',
        component: () => import(/* webpackChunkName: "stellantis-paint-shop-jph-graph-dashboard" */ './views/CylinderBlockView.vue'),
      },
    ],
  },
];
export default routes;
