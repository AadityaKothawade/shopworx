const routes = [
  {
    path: 'alt-image-preview-app',
    name: 'altImagePreviewApp',
    component: () => import(/* webpackChunkName: "alt-photo-app" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
