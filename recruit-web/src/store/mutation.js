import * as types from './mutation-type'

export default {
  [types.SET_LOGINED](state) {
    /* eslint no-param-reassign: 0 */
    state.logined = true
  },

  [types.REMOVE_LOGINED](state) {
    state.logined = false
    state.user = null
  },

  [types.SET_USER](state, payload) {
    state.user = payload
  },

  [types.ADD_READED_MESSAGE](state, payload) {
    state.readedMessages.push(payload)
  },

  [types.ADD_UNREAD_MESSAGE](state, payload) {
    // console.log('===:  ', payload)
    state.unreadMessages.push(payload)
  },

  [types.REMOVE_UNREAD_MESSAGE](state, payload) {
    // payload => message.id
    const { unreadMessages } = state
    const index = unreadMessages.findIndex(el => el.id === payload)
    unreadMessages.splice(index, 1)
  },

  [types.SET_USER_PERMISSIONS](state, permissions) {
    const _permissions = []

    for (let i = 0; i < permissions.length; i++) {
      for (const key in permissions[i]) {
        for (let j = 0; j < permissions[i][key].length; j++) {
            _permissions.push(permissions[i][key][j].permission)
        }
      }
    }
    state.permissions = _permissions
    

    // // 若权限中包含管理员标识，则确保 state.user.admin 被标注（兼容后端不返回 admin 字段的情况）
    // try {
    //   if (state.user && !state.user.admin) {
    //     const adminFlags = ['管理员', 'sysadmin', '超级管理员',
    //                       // 具有这些权限的账户也视作管理员
    //                       '查询所有用户', '用户列表', '管理员更新用户信息',
    //                       '删除用户', '修改用户密码']
    //     for (let k = 0; k < adminFlags.length; k++) {
    //       if (state.permissions.includes(adminFlags[k])) {
    //         // 标记为管理员
    //         state.user.admin = true
    //         break
    //       }
    //     }
    //     // 另外如果 user 对象自身包含 role 字段，也可以基于 role 判定
    //     if (!state.user.admin && state.user.role && typeof state.user.role === 'string') {
    //       const role = state.user.role.toLowerCase()
    //       if (role === 'sysadmin' || role === 'admin' || role === '超级管理员') {
    //         state.user.admin = true
    //       }
    //     }
    //   }
    // } catch (e) {
    //   // 防御性编程：若任何异常不应阻塞主流程
    //   // eslint-disable-next-line no-console
    //   console.warn('SET_USER_PERMISSIONS admin detection error', e)
    // }
  },

  [types.SET_REFERSH_OPTION](state, option) {
    state.refreshOptions = option
  },
}
