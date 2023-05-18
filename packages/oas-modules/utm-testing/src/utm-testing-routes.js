const routes = [
  {
    path: 'utm-testing',
    name: 'utmTesting',
    component: () => import(/* webpackChunkName: "utm-testing" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
