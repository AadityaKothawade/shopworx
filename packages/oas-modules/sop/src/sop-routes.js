const routes = [
  {
    path: 'sop',
    name: 'sop',
    component: () => import(/* webpackChunkName: "sop-app" */ './views/SOPApp.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
