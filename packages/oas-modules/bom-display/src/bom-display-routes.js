const routes = [
  {
    path: 'bom',
    name: 'bomDisplay',
    component: () => import(/* webpackChunkName: "quality" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
