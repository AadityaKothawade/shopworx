const routes = [
  {
    path: 'rejection',
    name: 'rejectionReasons',
    component: () => import(/* webpackChunkName: "quality" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
