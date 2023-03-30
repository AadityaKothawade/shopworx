const routes = [
  {
    path: 'list-production-plans',
    name: 'listProductionPlans',
    component: () => import(/* webpackChunkName: "list-production-plans" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
