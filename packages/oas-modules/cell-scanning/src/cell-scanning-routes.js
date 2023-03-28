const routes = [
  {
    path: 'cell-scanning',
    name: 'cellScanning',
    component: () => import(/* webpackChunkName: "cell-scanning" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
