const routes = [
  {
    path: 'battery-pack-dispatch',
    name: 'batteryPackDispatch',
    component: () => import(/* webpackChunkName: "battery-pack-dispatch" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
