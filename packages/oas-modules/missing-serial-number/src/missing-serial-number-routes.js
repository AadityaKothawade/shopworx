const routes = [
  {
    path: 'missing-serial-number',
    name: 'missingSerialNumber',
    component: () => import(/* webpackChunkName: "quality" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
