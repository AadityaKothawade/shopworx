const routes = [
  {
    path: 'battery-pack-assembly',
    name: 'batteryPackAssembly',
    component: () => import(/* webpackChunkName: "battery-pack-assembly" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
