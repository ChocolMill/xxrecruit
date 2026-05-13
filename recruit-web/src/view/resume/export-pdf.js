import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

export default {

  exportPdf(elementId, htmlTitle) {
    var element = document.getElementById(elementId);
    /**
     * html2canvas 是一个流行的前端库，它可以将指定的 DOM 元素渲染成一个 canvas 图像。
     * 在导出简历功能中，它的作用是将整个简历区域（#downResume）转换为截图，为后续生成 PDF 提供图像素材。
     * 调用 html2canvas(element) 后，它会遍历该元素及其子元素的样式、布局，并绘制到一个新的 canvas 对象上。
     * 当渲染完成，返回一个 Promise，其 resolved 值就是这个 canvas 对象。
     */
    html2canvas(element, {
      logging: true,        // 开启日志记录，方便调试
      allowTaint: true,     // 允许跨域图片被加载
      useCORS: true,        // 启用 CORS 支持，尝试加载跨域图片
      tainttest: true,      // 进行跨域测试，确保图片能被正确处理
    }).then(function (canvas) {   // canvas对象由html2canvas库将指定的DOM节点截图生成
      var pdf = new jsPDF('p', 'mm', 'a4'); //纵向（p），单位毫米（mm），A4纸
      var ctx = canvas.getContext('2d'),    // 获取canvas的2D绘图上下文，用于后续裁剪。上下文指的是canvas元素上的一个对象，提供了在canvas上绘图的方法和属性
        a4w = 190,
        a4h = 277, //A4大小，210mm x 297mm，四边各保留10mm的边距，显示区域190x277
        imgHeight = Math.floor(a4h * canvas.width / a4w), //按A4显示比例换算一页图像的像素高度
        renderedHeight = 0;   // 已渲染高度，初始化为0

        /**
         * while循环用于分页裁剪生成pdf。
         * 其核心思想是：将整个canvas内容分割成多段，每段高度为imgHeight（即一页A4纸能显示的内容高度），
         * 通过getImageData方法从原canvas中裁剪出对应高度的图像数据，绘制到一个新的canvas（page）上，
         * 然后将这个page canvas转换为图片添加到PDF中。循环直到整个canvas内容都被处理完。
         */
      while (renderedHeight < canvas.height) {
        // 创建一个新的canvas对象，作为每页PDF的内容容器
        var page = document.createElement("canvas");
        page.width = canvas.width;

        /**
         * 这行代码出现在分页裁剪的逻辑中，用于确定当前页需要绘制的高度。
         * imgHeight：根据 A4 纸比例换算的一页应显示的像素高度（固定值）。
         * canvas.height：原始完整简历截图的总像素高度。
         * renderedHeight：已经处理过的像素高度（累计已添加到 PDF 的高度）。
         * canvas.height - renderedHeight：剩余未处理的像素高度。
         * Math.min(imgHeight, canvas.height - renderedHeight) 取两者中较小的值，目的是：
         *    如果剩余内容足够一页，则当前页高度为完整的 imgHeight。
         *    如果剩余内容不足一页，则当前页高度只取剩余的实际高度，避免添加空白页。
         */
        page.height = Math.min(imgHeight, canvas.height - renderedHeight); //可能内容不足一页

        //用getImageData剪裁指定区域，从原canvas中裁剪出一部分画到page canvas上
        /**
         * getImageData参数说明：
         * x：矩形左上角的 x 坐标（从原 canvas 左侧开始偏移的像素数），此处为 0，表示从最左侧开始裁剪。
         * y：矩形左上角的 y 坐标，此处为 renderedHeight，表示从当前已渲染高度的下方开始裁剪（实现逐页截取）。
         * width：矩形的宽度，此处为 canvas.width，即原 canvas 的完整宽度。
         * height：矩形的高度，此处为 Math.min(imgHeight, canvas.height - renderedHeight)，表示当前页要截取的高度——如果剩余内容足够一页则取 imgHeight，否则取剩余实际高度（避免截取超出范围）。
         */
        page.getContext('2d').putImageData(ctx.getImageData(0, renderedHeight, canvas.width, Math.min(imgHeight, canvas.height - renderedHeight)), 0, 0);
        // 将page canvas转换为图片添加到PDF中。参数10, 10是图像在PDF页面上的位置，a4w是图像的宽度，后面的高度根据A4纸的比例自动计算
        pdf.addImage(page.toDataURL('image/jpeg', 1.0), 'JPEG', 10, 10, a4w, Math.min(a4h, a4w * page.height / page.width)); //添加图像到页面，保留10mm边距

        renderedHeight += imgHeight;  // 更新已渲染高度
        if (renderedHeight < canvas.height)
          pdf.addPage(); //如果后面还有内容，添加一个空页
      }

      pdf.save(htmlTitle);
    });
  }
}
