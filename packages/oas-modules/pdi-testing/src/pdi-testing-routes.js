const routes = [
  {
    path: 'pdi-testing',
    name: 'pdiTesting',
    component: () => import(/* webpackChunkName: "pdi-testing" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
