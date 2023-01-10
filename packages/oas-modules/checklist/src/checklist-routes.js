const routes = [
  {
    path: 'checklist',
    name: 'checklist',
    component: () => import(/* webpackChunkName: "checklist" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
