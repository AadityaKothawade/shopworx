const routes = [
  {
    path: 'eol-testing',
    name: 'eolTesting',
    component: () => import(/* webpackChunkName: "ocv-cell-shorting" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
