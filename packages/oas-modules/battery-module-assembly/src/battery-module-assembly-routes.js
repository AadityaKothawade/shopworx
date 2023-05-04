const routes = [
  {
    path: 'battery-module-assembly',
    name: 'batteryModuleAssembly',
    component: () => import(/* webpackChunkName: "battery-module-assembly" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
