const routes = [
  {
    path: 'plan-execution',
    name: 'planExecution',
    component: () => import(/* webpackChunkName: "plan-execution" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
