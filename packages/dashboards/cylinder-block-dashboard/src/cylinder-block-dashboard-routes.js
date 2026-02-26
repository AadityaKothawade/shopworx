const routes = [
  {
    path: 'cylinder-block-dashboard',
    component: () => import(/* webpackChunkName: "cylinder-block-dashboard" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'cylinderBlockDashboard',
        component: () => import(/* webpackChunkName: "cylinder-block-dashboard" */ './views/CylinderBlockView.vue'),
      },
    ],
  },
];
export default routes;
