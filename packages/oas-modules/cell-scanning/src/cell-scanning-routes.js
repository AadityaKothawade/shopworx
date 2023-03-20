const routes = [
  {
    path: 'cell-scanning',
    name: 'cellScanning',
    component: () => import(/* webpackChunkName: "ocv-cell-shorting" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
