const adminUerControllRouter = {
  route: null,
  name: null,
  title: '用户管理',
  type: 'folder', // 取 route 为默认加载页
  icon: 'iconfont icon-huiyuanguanli',
  filePath: 'view/admin/user/',
  inNav: true,
  children: [{
      title: '用户列表',
      type: 'view',
      name: 'userList',
      route: '/admin/user/list',
      filePath: 'view/admin/user/user-list.vue',
      inNav: true,
      icon: 'iconfont icon-huiyuanguanli',
      permission: ['管理员更新用户信息'],
    },
    {
      title: '添加用户',
      type: 'view',
      inNav: true,
      route: '/admin/user/add',
      icon: 'iconfont icon-add',
      name: 'UserCreate',
      filePath: 'view/admin/user/user-create.vue',
      permission: ['管理员更新用户信息'],
    },
  ],
    
}

export default adminUerControllRouter
