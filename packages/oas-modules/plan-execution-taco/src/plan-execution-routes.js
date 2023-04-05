const routes = [
  {
    path: 'plan-execution-taco',
    name: 'planExecutionTaco',
    component: () => import(/* webpackChunkName: "plan-execution-taco" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
