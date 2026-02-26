const routes = [
  {
    path: 'eol-testing',
    name: 'eolTesting',
    component: () => import(/* webpackChunkName: "eol-testing" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
