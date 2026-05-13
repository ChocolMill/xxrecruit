<template>
  <div>
    <el-button round style="float:right" type="success" @click="exportPDF()" v-loading="downloading">导出简历</el-button>
    <div class="index" id="downResume">
      <div class="resume">
        <!-- 基本信息 -->
        <div class="info">
          <div class="info_left_img">
            <!-- <el-avatar :size="120"></el-avatar> -->
            <!-- <el-avatar :size="120" :src="avatar"></el-avatar> -->
            <img :src="avatar" size="120" class="aa">
          </div>
          <div class="info-right">
            <div class="info_name">
              <h1>{{ name }}</h1>
              <span>{{ jobIntention }}</span>
            </div>
            <div class="info_other">
              <el-row :gutter="15">
                <el-form ref="resultForm" size="medium" label-width="100px" label-position="left">
                  <el-col :span="8">
                    <el-form-item label-width="0">
                      <i class="el-icon-s-custom"></i>
                      {{ sex }}|{{ age }}
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label-width="0">
                      <i class="el-icon-star-off"></i>
                      {{ english }}
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label-width="0">
                      <i class="el-icon-phone"></i>
                      {{ tel }}
                    </el-form-item>
                  </el-col>
                  <!-- <el-col :span="8">
                    <el-form-item label-width="0">
                      <i class="el-icon-message"></i>
                      {{ email }}
                    </el-form-item>
                  </el-col> -->
                  <el-col :span="8">
                    <el-form-item label-width="0">
                      <i class="el-icon-s-home"></i>
                      {{ home }}
                    </el-form-item>
                  </el-col>
                </el-form>
              </el-row>
            </div>
          </div>
        </div>

        <!-- 教育经历 -->
        <div class="education">
          <Title title="教育背景" />
          <div class="main">
            <div v-for="(item, index) in educations" :key="index">
              <el-row :gutter="20">
                <el-col :span="6">
                  <span>{{ item.name }}</span>
                </el-col>
                <el-col :span="6">
                  <span>{{ item.major }}</span>
                </el-col>
                <el-col :span="5">
                  <span>{{ changeDiploma(item.diploma) }}</span>
                </el-col>
                <el-col :span="5" :offset="2" class="time">
                  <span>{{ monthformat(item.start_time) }}-{{ monthformat(item.end_time) }}</span>
                </el-col>
              </el-row>
              <Content :data="item.descriptions" />
            </div>
          </div>
        </div>

        <!-- 专业技能 -->
        <div class="skill">
          <Title title="专业技能" />
          <div class="main">
            <Content :data="ability.descriptions" :mode="model" />
          </div>
        </div>

        <!-- 实习经历 -->
        <div class="internship" v-if="experiences">
          <Title title="实习经历" />
          <div class="main">
            <div v-for="(experience, index) in experiences" :key="index">
              <el-row :gutter="20">
                <el-col :span="10">
                  <span class="weight">{{ experience.name }}</span>
                </el-col>
                <el-col :span="5">
                  <span>{{ experience.position }}</span>
                </el-col>
                <el-col :span="5" :offset="4" class="time">
                  <span>{{ monthformat(experience.start_time) }}-{{ monthformat(experience.end_time) }}</span>
                </el-col>
              </el-row>
              <Content :data="experience.performance" />
            </div>
          </div>
        </div>

        <!-- 项目经历 -->
        <div class="projects" v-if="projects">
          <Title title="项目经历" />
          <div class="main">
            <div v-for="(project, index) in projects" :key="index">
              <el-row :gutter="20">
                <el-col :span="10">
                  <span class="project_name weight">
                    {{
                        project.name
                    }}
                  </span>
                </el-col>
                <el-col :span="5">
                  <span>{{ project.position }}</span>
                </el-col>
                <el-col :span="5" :offset="9" class="time">
                  <span>{{ monthformat(project.start_time) }}-{{ monthformat(project.end_time) }}</span>
                </el-col>
                <!-- <el-col :span="24">
                <span class="weight">项目地址：</span>
                <span>{{ project.address }}</span>
              </el-col>-->
              </el-row>
              <div class="weight">项目背景：</div>
              <Content :data="project.background" :mode="project.backgroundMode" />
              <div class="weight">项目描述：</div>
              <Content :data="project.performance" />
            </div>
          </div>
        </div>

        <!-- 个人评价 -->
        <div class="evaluate" v-if="evaluate">
          <Title title="个人评价" />
          <div class="main">
            <Content :data="evaluate.word" :mode="evaluate.wordMode" />
            <Content :data="evaluate.descriptions" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Title from "../../component/Title/index.vue";
import Content from "../../component/Content/index.vue";
import moment from 'moment';
import exportPDF from './export-pdf'
import {
  Resume
} from '@/model/resume'
export default {
  name: "Detail",
  components: {
    Title,
    Content,
  },
  props: {
    id: String,
  },
  watch: {
    id(now, old) {
      console.log(now, old)
      this.updataInfo(now)
    }
  },
  data() {
    return {
      downloading: false,
      model: "p",
      // 基本信息
      // 头像照片
      avatar: "",
      jobIntention: "",
      name: "",
      sex: "",
      age: "",
      english: "",
      tel: "1",
      email: "",
      home: "",
      // 教育经历
      educations: [{
        name: "",
        start_time: "",
        end_time: "",
        major: "",
        diploma: "",
        descriptions: "",
      },],
      // 专业技能
      ability: {
        // 专业技能显示模式，ol为有序列表（前面是数字），ul为无序列表（前面是圆点），p为段落
        skillsMode: 'p',
        descriptions: "",
      },
      // 项目经历
      projects: [{
        name: "",
        start_time: "",
        end_time: "",
        major: "",
        // 项目背景显示模式，ol为有序列表（前面是数字），ul为无序列表（前面是圆点），p为段落
        backgroundMode: 'ol',
        background: '',
        performance: ""
      },],
      // 实习经历
      experiences: [{
        name: "",
        start_time: "",
        end_time: "",
        position: "",
        performance: "",
      },],
      // 个人评价
      evaluate: {
        // 个人评价显示模式，ol为有序列表（前面是数字），ul为无序列表（前面是圆点），p为段落
        wordMode: 'p',
        word: ''
      }
    };
  },
  async mounted() {
    try {
      if (this.id === null || this.id == '') return
      const res = await Resume.getById(this.id)
      console.log(res)
      this.ability.descriptions = res.ability,
        this.avatar = res.avatar,
        this.educations = res.educations,
        this.experiences = res.experiences,
        this.projects = res.projects,
        this.jobIntention = res.job_intention,
        this.english = res.english,
        this.name = res.name,
        this.sex = res.sex === 0 ? "男" : "女",
        this.evaluate.word = res.personal_summary,
        this.tel = res.tel,
        this.age = res.age,
        this.email = res.email,
        this.home = res.home

    } catch (error) {
      console.log(error)
    } finally {
      this.imageUrlToBase64()
    }
  },
  created() { },
  methods: {
    /**
     * 头像图片通常是远程 URL
     * html2canvas 在绘制跨域图片时会被浏览器同源策略限制
     * 通过将图片转为 base64 编码嵌入页面，可以绕过跨域问题
     */
    imageUrlToBase64() {
      //一定要设置为let，不然图片不显示
      let image = new Image();
      //解决跨域问题
      /**
       * 浏览器的同源策略限制了来自不同源（协议、域名、端口任一不同）的文档或脚本之间的交互。
       * 当网页中的 JavaScript 试图加载一个来自不同源的图片时，
       * 默认情况下浏览器会阻止脚本读取该图片的内容（例如通过 canvas 读取像素），
       * 但允许将其显示在 <img> 标签中。
       * image.setAttribute('crossOrigin', 'anonymous'); 的作用是告诉浏览器，
       * 这个图片允许跨域加载，并且不附带任何用户凭据（如 Cookie）。
       * 通过设置跨域才能将图片绘制到 canvas 并转为 base64。
       */
      image.setAttribute('crossOrigin', 'anonymous');
      let imageUrl = this.avatar;
      image.src = imageUrl

      /**
       * 在 image.onload 回调函数内部，this 不再指向 Vue 组件实例，而是指向 image 对象（或全局对象）。
       * 为了在回调中访问 Vue 实例的属性和方法（如 avatar），
       * 需要提前将外部的 this 保存到一个变量（通常命名为 that 或 self）中，然后在回调中使用该变量。
       * that是对this的引用，that和this指向的是同一个 Vue 组件实例，所以修改that的avatar会作用到this的avatar。
       */
      let that = this;
      //image.onload为异步加载
      image.onload = () => {    // 图片加载完成后执行
        /**
         * 将跨域加载的 Image 对象绘制到一个临时的 <canvas> 元素上，
         * 然后将画布内容转换为 base64 编码的 JPEG 图片，
         * 最后用这个 base64 字符串替换 Vue 实例中的 avatar 数据，
         * 从而解决后续 html2canvas 截图时的跨域问题。
         */
        var canvas = document.createElement("canvas");
        canvas.width = image.width;
        canvas.height = image.height;
        /**
         * 获取canvas元素的上下文对象。
         * 所谓上下文指的是canvas元素的绘图环境，提供了一系列方法和属性来绘制和操作图形。
         * 对于2D绘图，使用 getContext('2d') 获取一个二维渲染上下文对象，
         * 通过这个对象可以调用各种绘图方法来在画布上绘制图像、文本、路径等内容。
         */
        var context = canvas.getContext('2d');
        // drawImage函数将图片绘制到画布上。参数指定图片源、绘制起点坐标和宽高。这里将整个图片绘制在画布的 (0,0) 位置，保持原尺寸。
        context.drawImage(image, 0, 0, image.width, image.height);
        var quality = 0.8;
        //这里的dataurl就是base64类型
        /**
         * Base64是一种将二进制数据（如图片）转换为纯文本的编码方式，编码后的字符串只包含 ASCII 字符，
         * 可以直接嵌入 HTML、CSS 或 JavaScript 中，而不需要额外的网络请求。
         * 将Base64字符串赋值给 <img src="...">，浏览器会直接解码并显示图片，无需向服务器发送请求。
         * 在此代码中，将头像转为 base64 后，that.avatar 被更新，
         * Vue 的响应式系统会使 DOM 中绑定的 <img :src="avatar"> 刷新，
         * 此时图片源已变为内联的 base64 数据，
         * 从而避免了后续 html2canvas 截图时的跨域问题（因为 base64 数据被视为同源）。
         */
        // toDataURL函数将画布内容导出为 data URL（一种 base64 编码的字符串），格式由第一个参数指定（如 "image/jpeg"），第二个参数是图片质量（0~1）。返回的 data URL 可以直接作为 <img> 的 src 使用
        var dataURL = canvas.toDataURL("image/jpeg", quality);//使用toDataUrl将图片转换成jpeg的格式,不要把图片压缩成png，因为压缩成png后base64的字符串可能比不转换前的长！          
        that.avatar = dataURL
      }
    },
    exportPDF() {
      try {
        this.downloading = true   // 加载标识，控制按钮加载动画，防止重复点击
        this.imageUrlToBase64()   // 处理头像跨域问题，确保头像能正确显示在导出的PDF中
        // downResume所指代的div是整个简历内容的容器
        exportPDF.exportPdf("downResume", this.name + "-" + this.jobIntention)
      } catch (err) {
        this.$message.error("导出简历发生错误")
        this.downloading = false
      } finally {
        this.downloading = false;
        this.$message.success("导出简历成功")
      }
    },
    changeDiploma(value) {
      if (value == 0) return "高中"
      else if (value == 1) return "大学专科"
      else if (value == 2) return "大学本科"
      else if (value == 3) return "硕士研究生"
      else if (value == 4) return "博士研究生"
      else return ""
    },
    dateformat(date) {
      return moment(date).format("YYYY")
    },
    monthformat(date) {
      return moment(date).format("YYYY.MM")
    },
    async updataInfo(nowid) {
      try {
        const res = await Resume.getById(nowid)
        console.log(res)
        this.ability.descriptions = res.ability,
          this.avatar = res.avatar,
          this.educations = res.educations,
          this.experiences = res.experiences,
          this.projects = res.projects,
          this.jobIntention = res.job_intention,
          this.english = res.english,
          this.name = res.name,
          this.sex = res.sex === 0 ? "男" : "女",
          this.evaluate.word = res.personal_summary,
          this.tel = res.tel,
          this.age = res.age,
          this.email = res.email,
          this.home = res.home
      } catch (error) {
        console.log(error)
      } finally { }
    }
  },
};
</script>

<style lang="scss" scoped>
.aa {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  overflow: hidden;
}

.aa img {
  position: relative;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  margin: 0 auto;
  height: 100%;
}

.index {
  margin: 20px auto;

  .resume {
    width: 820px;
    margin: 0 auto;
    padding: 20px 20px;
    box-shadow: 0px 3px 10px 5px #e9e9e9;
    border-radius: 10px;
    line-height: 28px;

    .weight {
      font-weight: 500;
    }

    .main {
      padding: 20px 12px 30px 12px;
    }

    .time {
      span {
        color: #a8a8a8;
      }
    }

    .info {
      margin-bottom: 0px;
    }

    .info {
      display: flex;
      align-items: center;

      .info_left_img {
        ::v-deep img {
          width: 100%;
        }
      }

      .info-right {
        margin-left: 50px;
        width: 600px;
      }

      &_name {
        line-height: 80px;
        display: flex;

        h1 {
          font-size: 32px;
        }

        span {
          margin-left: 15px;
          font-size: 14px;
        }
      }

      &_other {
        ::v-deep .el-descriptions__cell {
          padding-right: 35px;
        }

        i {
          color: #c0c4cc;
          font-size: 15px;
          margin-right: 10px;
        }
      }
    }

    .project {
      .project_name {
        letter-spacing: 1px;
        font-size: 16px;
      }
    }
  }
}
</style>
