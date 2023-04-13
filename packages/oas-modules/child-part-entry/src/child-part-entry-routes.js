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
      {
        path: ':id/:code',
        name: 'onHold',
        component: () => import(/* webpackChunkName: "child-part-entry" */ './views/OnHold.vue'),
      },
    ],
  },
];

export default routes;
