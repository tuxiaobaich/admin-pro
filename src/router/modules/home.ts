export default {
    path: '/',
    name: 'layout',
    component: () => import('@/layout/index.vue'),
    meta: {},
    children: [
        {
            path: '/',
            name: 'HomePage',
            component: () => import('@/views/home/index.vue'),
            meta: {
                isShow: true,
                title: '默认首页',
                parentRouter: 'Layout'
            }
        },
        {
            path: '/p',
            name: 'ParentPage',
            meta: {
                isShow: true,
                title: '父菜单',
                parentRouter: 'Layout'
            },
            children: [
                {
                    path: '/p/child1',
                    name: 'ChildPage1',
                    meta: {
                        isShow: true,
                        title: '子菜单1',
                        parentRouter: 'ParentPage'
                    }
                },
                {
                    path: '/p/child2',
                    name: 'ChildPage2',
                    meta: {
                        isShow: true,
                        title: '子菜单2',
                        parentRouter: 'ParentPage'
                    }
                },
                {
                    path: '/p/child3',
                    name: 'ChildPage3',
                    meta: {
                        isShow: true,
                        title: '子菜单3',
                        parentRouter: 'ParentPage'
                    }
                }
            ]
        },
        {
            path: '/project',
            name: 'projectPage',
            component: () => import('@/views/home/index.vue'),
            meta: {
                title: '项目模块',
                isShow: true,
                parentRouter: 'Layout'
            }
        },
        {
            path: '/user',
            name: 'UserPage',
            component: () => import('@/views/user/index.vue'),
            meta: {
                title: '用户模块',
                isShow: true,
                parentRouter: 'Layout'
            }
        },
        {
            path: '/role',
            name: 'RolePage',
            component: () => import('@/views/role/index.vue'),
            meta: {
                title: '角色模块',
                isShow: true,
                parentRouter: 'Layout'
            }
        },
        {
            path: '/auth',
            name: 'authPage',
            component: () => import('@/views/auth/index.vue'),
            meta: {
                title: '权限模块',
                isShow: true,
                parentRouter: 'Layout'
            }
        },
        {
            path: '/codeMirror',
            name: 'codeMirrorPage',
            component: () => import('@/views/codeMirror/index.vue'),
            meta: {
                title: 'codeMirror模块',
                isShow: true,
                parentRouter: 'Layout'
            }
        },
        {
            path: '/test',
            name: 'testPage',
            component: () => import('@/views/test/index.vue'),
            meta: {
                title: 'test模块',
                isShow: true,
                parentRouter: 'Layout'
            }
        }
    ],
};