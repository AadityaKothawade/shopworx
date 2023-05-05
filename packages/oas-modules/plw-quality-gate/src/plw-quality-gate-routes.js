const routes = [
  {
    path: 'plw-quality-gate',
    name: 'plwQualityGate',
    component: () => import(/* webpackChunkName: "battery-module-quality-gate" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
