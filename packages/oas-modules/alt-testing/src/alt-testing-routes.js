const routes = [
  {
    path: 'alt-testing',
    name: 'altTesting',
    component: () => import(/* webpackChunkName: "alt-testing" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
