const routes = [
  {
    path: 'tray-assembly',
    name: 'trayAssembly',
    component: () => import(/* webpackChunkName: "tray-assembly" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
