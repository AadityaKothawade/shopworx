const routes = [
  {
    path: 'carcass-weight-variation-dashboard',
    component: () => import(/* webpackChunkName: "carcass-weight-variation-dashboard-" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'carcassWeightVariationDashboard',
        component: () => import(/* webpackChunkName: "carcass-weight-variation-dashboard-" */ './views/CarcassWeightVariationDashboard.vue'),
      },
    ],
  },
];

export default routes;
