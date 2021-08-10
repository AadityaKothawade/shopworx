const routes = [
  {
    path: 'curing',
    name: 'curing',
    component: () => import(/* webpackChunkName: "curing" */ './views/Curing.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
