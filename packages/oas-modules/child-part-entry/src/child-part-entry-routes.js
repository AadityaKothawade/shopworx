const routes = [
  {
    path: 'child-part-entry',
    component: () => import(/* webpackChunkName: "child-part-entry" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'childPartEntry',
        component: () => import(/* webpackChunkName: "child-part-entry" */ './views/Plans.vue'),
      },
      {
        path: ':id',
        name: 'childPart',
        component: () => import(/* webpackChunkName: "child-part-entry" */ './views/ChildPart.vue'),
      },
    ],
  },
];

export default routes;
