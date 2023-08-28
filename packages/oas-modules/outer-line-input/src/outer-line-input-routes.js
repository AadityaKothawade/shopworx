const routes = [
  {
    path: 'outer-line-input',
    component: () => import(/* webpackChunkName: "quality" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'outerLineInput',
        component: () => import(/* webpackChunkName: "plans" */ './components/Plans.vue'),
      },
      {
        path: 'outer-line-input-form',
        name: 'outerLineInputForm',
        component: () => import(/* webpackChunkName: "outerLineInput" */ './components/OuterLineInputEntry.vue'),
      },
    ],
  },
];

export default routes;
