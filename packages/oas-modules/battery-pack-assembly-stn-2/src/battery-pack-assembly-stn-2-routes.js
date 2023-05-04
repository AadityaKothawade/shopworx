const routes = [
  {
    path: 'battery-pack-assembly-stn-2',
    name: 'batteryPackAssemblyStn2',
    component: () => import(/* webpackChunkName: "battery-pack-assembly-stn-2" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
