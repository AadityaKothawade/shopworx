const routes = [
  {
    path: 'concern-list',
    name: 'concernList',
    component: () => import(/* webpackChunkName: "concern-list" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
