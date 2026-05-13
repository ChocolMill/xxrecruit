import * as types from './mutation-type'
import { removeToken } from '@/lin/util/token'

export default {
  /**
   * mutation是Vuex中唯一允许修改状态（state）的同步操作，
   * 因此需要commit 的作用是调用 mutation 来同步地修改 Vuex store 中的状态
   */
  setUserAndState({ commit }, user) {
    // 如果登陆成功，设置logined标志位
    commit(types.SET_LOGINED, true)
    // 设置全局用户状态
    commit(types.SET_USER, user)
  },

  loginOut({ commit }) {
    removeToken()
    commit(types.REMOVE_LOGINED, false)
  },

  readMessage({ commit }, message) {
    commit(types.REMOVE_UNREAD_MESSAGE, message.id)
    commit(types.ADD_READED_MESSAGE, message)
  },
}
