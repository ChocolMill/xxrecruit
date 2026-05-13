import {
  get,
  post,
  put,
  _delete
} from '@/lin/plugin/axios'
class Interview {

  // hr侧分页查询面试列表
  // 约定：page 从 0 开始；count 为每页数量
  static async getByHrId(hrID, state, count, page) {
    const res = await get(`recruit/interview/page/${hrID}`, {
      state: state,
      count: count,
      page: page,
    })
    return res
  }

  static async updateState(id, state) {
    const res = await put(`recruit/interview/state/${id}?state=${state}`)
    return res
  }

  static async sendInterviewNotify(data) {
    const res = await post(`recruit/interview/sendInterviewNotify`, data)
    return res
  }

  static async updateInterviewResult(data) {
    const res = await post(`recruit/interview/updateInterviewResult`, data)
    return res
  }

  // user侧分页查询面试列表
  static async getByUserId(userId, state, count, page) {
    const res = await get(`recruit/interview/page/find/${userId}`, {
      state: state,
      count: count,
      page: page,
    })
    return res
  }
}

export {
  Interview
}
