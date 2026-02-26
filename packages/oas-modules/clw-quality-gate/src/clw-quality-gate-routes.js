const routes = [
  {
    path: 'clw-quality-gate',
    name: 'clwQualityGate',
    component: () => import(/* webpackChunkName: "battery-module-quality-gate" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
