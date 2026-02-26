const routes = [
  {
    path: 'reprinting',
    name: '',
    component: () => import(/* webpackChunkName: "quality" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'reprintingDelux',
        component: () => import(/* webpackChunkName: "productionGrinding" */ './components/Plans.vue'),
      },
    ],
  },
];

export default routes;
