const routes = [
  {
    path: 'battery-module-quality-gate',
    name: 'batteryModuleQualityGate',
    component: () => import(/* webpackChunkName: "battery-module-quality-gate" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
