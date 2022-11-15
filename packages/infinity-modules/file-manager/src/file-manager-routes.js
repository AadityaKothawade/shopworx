const routes = [
  {
    path: 'file-manager',
    name: 'fileManager',
    component: () => import(/* webpackChunkName: "file-manager" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
