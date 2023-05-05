const routes = [
  {
    path: 'battery-pack-assembly-quality-gate',
    name: 'batteryPackAssemblyQualityGate',
    component: () => import(/* webpackChunkName: "battery-pack-assembly-quality-gate" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
