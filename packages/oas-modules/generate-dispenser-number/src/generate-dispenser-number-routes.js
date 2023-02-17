const routes = [
  {
    path: 'generate-dispenser-number',
    name: 'generateDispenserNumber',
    component: () => import(/* webpackChunkName: "generate-dispenser-number" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
