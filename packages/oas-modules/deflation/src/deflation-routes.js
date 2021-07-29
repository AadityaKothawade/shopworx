const routes = [
  {
    path: 'deflation',
    name: 'deflation',
    component: () => import(/* webpackChunkName: "deflation" */ './views/Defaltion.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
