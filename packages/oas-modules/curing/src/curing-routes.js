const routes = [
  {
    path: 'curing',
    component: () => import(/* webpackChunkName: "curing" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'curing',
        component: () => import(/* webpackChunkName: "curing" */ './views/Curing.vue'),
      },
      {
        path: ':id',
        name: 'curingDetails',
        component: () => import(/* webpackChunkName: "curing" */ './views/CuringDetails.vue'),
      },
    ],
  },
];

export default routes;
