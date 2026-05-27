const routes = [
  {
    path: 'kIndia-production-dashboard', // kIndia-production-dashboard
    component: () => import(/* webpackChunkName: "kIndia-production-dashboard" */ './views/Index.vue'),
    meta: {
      permissionRequired: false,
    },
    children: [
      {
        path: '',
        name: 'kIndiaproductionDashboard', // kIndiaproductionDashboard
        component: () => import(/* webpackChunkName: "kIndia-production-dashboard" */ './views/CellwiseProductionDashboard.vue'),
      },
    ],
  },
];

export default routes;
