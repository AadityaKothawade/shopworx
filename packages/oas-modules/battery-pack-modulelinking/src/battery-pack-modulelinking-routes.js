const routes = [
  {
    path: 'battery-pack-modulelinking',
    name: 'batteryPackModulelinking',
    component: () => import(/* webpackChunkName: "battery-pack-modulelinking" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
