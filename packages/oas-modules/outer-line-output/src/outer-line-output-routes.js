const routes = [
  {
    path: 'outer-line-output',
    component: () => import(/* webpackChunkName: "quality" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'outerLineOutput',
        component: () => import(/* webpackChunkName: "plans" */ './components/Plans.vue'),
      },
      {
        path: 'outerLineOutput-form',
        name: 'outerLineOutputForm',
        component: () => import(/* webpackChunkName: "outerLineInput" */ './components/OuterLineOutputEntry.vue'),
      },
    ],
  },
];

export default routes;
