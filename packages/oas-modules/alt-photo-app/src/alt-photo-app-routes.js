const routes = [
  {
    path: 'alt-photo-app',
    name: 'altPhotoApp',
    component: () => import(/* webpackChunkName: "alt-photo-app" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
