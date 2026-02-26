const routes = [
  {
    path: 'etching-machine',
    name: 'etchingMachine',
    component: () => import(/* webpackChunkName: "etching-machine" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
