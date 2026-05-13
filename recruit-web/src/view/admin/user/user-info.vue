<template>
  <div class="container">
    <el-form :model="form" status-icon :rules="rules" :label-position="labelPosition" ref="form" label-width="100px"
      @submit.native.prevent>
      <el-form-item label="用户名" prop="username">
        <el-input size="medium" clearable v-model="form.username" :disabled="isEdited"></el-input>
      </el-form-item>
      <!-- <el-form-item label="邮箱" prop="email">
        <el-input size="medium" clearable v-model="form.email" :disabled="isEdited" auto-complete="new-password">
        </el-input>
      </el-form-item> -->
      <el-form-item label="电话" prop="tel">
        <el-input size="medium" clearable v-model="form.tel" :disabled="isEdited" auto-complete="new-password">
        </el-input>
      </el-form-item>
      <el-form-item v-if="pageType === 'add'" label="密码" prop="password">
        <el-input size="medium" clearable type="password" v-model="form.password" auto-complete="new-password">
        </el-input>
      </el-form-item>
      <el-form-item v-if="pageType === 'add'" label="确认密码" prop="confirm_password" label-position="top">
        <el-input size="medium" clearable type="password" v-model="form.confirm_password" autocomplete="off"></el-input>
      </el-form-item>
      <el-form-item v-if="pageType !== 'password'" label="选择角色" >
        <el-radio-group v-model="form.group_ids[0]" size="small" style="transform: translateY(5px);"> 
          <el-radio v-for="item in filteredGroups" :key="item.id" :label="item.id" border style="margin-left: 0" :disabled="isEdited">
            {{
                item.name
            }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item v-show="submit" class="submit">
        <el-button type="primary" :loading="loading" @click="submitForm('form')">保 存</el-button>
        <el-button @click="resetForm('form')">重 置</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import Admin from '@/lin/model/admin'
import User from '@/lin/model/user'

export default {
  props: {
    submit: {
      type: Boolean, // 表单是否显示功能按钮
      default: true,
    },
    id: {
      // 用户id
      type: Number,
      default: undefined,
    },
    groups: {
      // 所有分组
      type: Array,
      default: () => { },
    },
    labelPosition: {
      // 表单label位置
      type: String,
      default: 'right',
    },
    info: {
      // 用户信息
      type: Object,
      default: () => { },
    },
    pageType: {
      type: String,
      default: 'add', // 区分编辑页面/添加页面
    },
  },
  inject: ['eventBus'],
  computed: {
    // 过滤掉管理员相关角色，只保留求职者和招聘者
    filteredGroups() {
      console.log(this.groups)
      if (!Array.isArray(this.groups)) return []
      return this.groups.filter(item => {
        // 根据名称或者其他字段判断，这里假设 name 为字符串
        return item.name === 'JobSeeker(求职者)' || item.name === 'hr(招聘者)'
      })
    },
  },
  data() {
    // 验证回调函数
    const checkUserName = (rule, value, callback) => {
      // eslint-disable-line
      if (!value) {
        callback(new Error('用户名不能为空'))
      }
      callback()
    }
    const validatePassword = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请输入密码'))
      } else if (value.length < 6) {
        callback(new Error('密码长度不能少于6位数'))
      } else {
        if (this.form.checkPassword !== '') {
          this.$refs.form.validateField('confirm_password')
        }
        callback()
      }
    }
    const validatePassword2 = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请再次输入密码'))
      } else if (value !== this.form.password) {
        callback(new Error('两次输入密码不一致!'))
      } else {
        callback()
      }
    }
    return {
      loading: false, // 加载动画
      isEdited: false, // 能否编辑
      form: {
        username: '',
        password: '',
        tel: '',
        confirm_password: '',
        email: '',
        nickname: '',
        group_ids: [],
      },
      // 验证规则
      rules: {
        nickname: [
          {
            trigger: ['blur', 'change'],
            required: true,
          },
        ],
        tel: [
          {
            trigger: ['blur', 'change'],
            required: true,
          },
        ],
        username: [
          {
            validator: checkUserName,
            trigger: ['blur', 'change'],
            required: true,
          },
        ],
        password: [{ validator: validatePassword, trigger: 'blur', required: true }],
        confirm_password: [{ validator: validatePassword2, trigger: 'blur', required: true }],
        email: [
          {
            type: 'email',
            message: '请输入正确的邮箱地址或者不填',
            trigger: ['blur', 'change'],
          },
        ],
      },
    }
  },
  methods: {
    // 提交表单
    async submitForm(formName) {
      this.$refs[formName].validate(async valid => {
        // eslint-disable-line
        if (valid) {
          // 新增用户
          let res
          if (this.pageType === 'add') {
            try {
              this.loading = true
              res = await User.register(this.form)
              if (res.code < window.MAX_SUCCESS_CODE) {
                this.loading = false
                this.$message.success(`${res.message}`)
                this.eventBus.$emit('addUser', true)
                this.resetForm(formName)
              }
            } catch (e) {
              this.loading = false
              if (e.data.code === 10073) {
                this.$message.error(e.data.message)
              } else {
                this.$message.error('新增用户失败')
              }
              console.log(e)
            }
          } else {
            // 更新用户信息
            if (
              this.form.email === this.info.email
              && this.form.group_ids.sort().toString() === this.info.group_ids.sort().toString()
            ) {
              this.$emit('handleInfoResult', false)
              return
            }
            try {
              if (!this.form.group_ids[0]) {
                this.$message.error('至少选择一个角色')
                return
              }
              this.loading = true
              res = await Admin.updateOneUser(this.form.email, this.form.group_ids, this.id)
            } catch (e) {
              this.loading = false
              console.log(e)
            }
            if (res.code < window.MAX_SUCCESS_CODE) {
              this.loading = false
              this.$message.success(`${res.message}`)
              this.$emit('handleInfoResult', true)
            } else {
              this.loading = false
              this.$message.error(`${res.message}`)
            }
          }
        } else {
          console.log('error submit!!')
          this.$message.error('请填写正确的信息')
        }
      })
    },
    // 重置表单
    resetForm(formName) {
      if (this.pageType === 'edit') {
        this.setInfo()
      } else {
        this.form.group_ids = []
        this.$refs[formName].resetFields()
      }
    },
    setInfo() {
      this.form.username = this.info.username
      this.form.email = this.info.email
      this.form.tel = this.info.tel
      const temp = []
      this.info.group_ids.forEach(item => {
        temp.push(item.id)
      })
      this.form.group_ids = temp
    },
  },
  created() {
    // 通过是否接收到数据来判断当前页面是添加数据还是编辑数据
    if (this.pageType === 'edit') {
      this.setInfo()
      this.isEdited = true
    }
  },
}
</script>

<style lang="scss" scoped>
.container {
  margin-top: 20px;
  margin-left: -5px;
  max-width: 800px;

  .submit {
    float: left;
  }
}
</style>

<style lang="scss">
// .el-radio-group {
//   &.user-info {
//     display: flex;
//     flex-wrap: wrap;
//     > .el-radio {
//       width: 150px;
//       margin-left: 0px !important;
//       margin-right: 10px;
//       margin-bottom: 20px;
//       white-space: normal;
//       display: flex;
//     }
//   }
// }
</style>
