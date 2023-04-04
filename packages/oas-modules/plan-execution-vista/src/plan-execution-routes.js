const routes = [
  {
    path: 'plan-execution-vista',
    name: 'planExecutionVista',
    component: () => import(/* webpackChunkName: "plan-execution" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
