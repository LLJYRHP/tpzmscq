/**
 * 图片字幕生成器 - 增强版核心逻辑
 * 亮哥，这个版本的代码增加了拖拽上传和实时预览功能，
 * 让你在调整参数或输入文字时，预览图会“秒级”更新。
 */

let originalImage = null; // 存储上传的底图

/**
 * 页面初始化：绑定事件监听器
 */
window.onload = function() {
    const fileInput = document.getElementById('file-input');
    const dropZone = document.getElementById('drop-zone');
    const subtitlesArea = document.getElementById('subtitles');
    const configInputs = ['sub-height', 'font-size', 'font-color', 'outline-color', 'font-family'];

    // 1. 监听文件选择
    fileInput.addEventListener('change', (e) => handleFile(e.target.files[0]));

    // 2. 监听数值同步显示 (滑动条)
    document.getElementById('sub-height').addEventListener('input', (e) => {
        document.getElementById('val-sub-height').innerText = e.target.value + 'px';
    });
    document.getElementById('font-size').addEventListener('input', (e) => {
        document.getElementById('val-font-size').innerText = e.target.value + 'px';
    });

    // 2. 监听拖拽上传
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('dragover');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        handleFile(e.dataTransfer.files[0]);
    });

    // 3. 实时预览：监听文字输入
    subtitlesArea.addEventListener('input', generateImage);

    // 4. 实时预览：监听所有配置项的变化
    configInputs.forEach(id => {
        document.getElementById(id).addEventListener('input', generateImage);
    });
};

/**
 * 处理上传的文件
 */
function handleFile(file) {
    if (!file || !file.type.startsWith('image/')) {
        alert("亮哥，请上传图片文件哦！");
        return;
    }

    const reader = new FileReader();
    reader.onload = function(event) {
        originalImage = new Image();
        originalImage.onload = function() {
            document.getElementById('upload-tip').innerHTML = `<strong>图片已就绪:</strong> ${file.name}`;
            generateImage(); // 上传后自动生成预览
        };
        originalImage.src = event.target.result;
    };
    reader.readAsDataURL(file);
}

/**
 * 核心生成函数：利用 Canvas 魔法合成图片
 */
function generateImage() {
    if (!originalImage) return;

    // 获取配置参数
    const subHeight = parseInt(document.getElementById('sub-height').value) || 50;
    const fontSize = parseInt(document.getElementById('font-size').value) || 24;
    const fontColor = document.getElementById('font-color').value;
    const outlineColor = document.getElementById('outline-color').value;
    const fontFamily = document.getElementById('font-family').value;
    
    // 获取文字行
    const textLines = document.getElementById('subtitles').value.split('\n').filter(line => line.trim() !== '');
    if (textLines.length === 0) textLines.push(""); 

    const imgWidth = originalImage.width;
    const imgHeight = originalImage.height;

    // 计算总高度：原图高度 + (额外行数 * 字幕块高度)
    const totalHeight = imgHeight + (textLines.length - 1) * subHeight;

    const canvas = document.createElement('canvas');
    canvas.width = imgWidth;
    canvas.height = totalHeight;
    const ctx = canvas.getContext('2d');

    // 绘制第一部分：完整的原图
    ctx.drawImage(originalImage, 0, 0);

    // 提取原图底部的切片位置
    const sliceY = imgHeight - subHeight;

    // 循环绘制每一行
    textLines.forEach((line, index) => {
        const drawY = imgHeight - subHeight + (index * subHeight);
        
        // 如果是多出来的行，克隆底部背景
        if (index > 0) {
            ctx.drawImage(
                originalImage, 
                0, sliceY, imgWidth, subHeight, // 切片源
                0, drawY, imgWidth, subHeight   // 目标位置
            );
        }

        // 绘制文字样式
        ctx.font = `bold ${fontSize}px ${fontFamily}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // 绘制描边（为了让文字在复杂背景下更清晰）
        ctx.strokeStyle = outlineColor;
        ctx.lineWidth = Math.max(2, fontSize / 6); // 根据字号自动调整描边粗细
        ctx.lineJoin = 'round';
        ctx.strokeText(line, imgWidth / 2, drawY + subHeight / 2);

        // 绘制填充色
        ctx.fillStyle = fontColor;
        ctx.fillText(line, imgWidth / 2, drawY + subHeight / 2);
    });

    // 更新预览区域
    const previewContainer = document.getElementById('preview-container');
    previewContainer.innerHTML = '';
    previewContainer.appendChild(canvas);
}

/**
 * 保存并下载图片
 */
function saveImage() {
    const canvas = document.querySelector('#preview-container canvas');
    if (!canvas) {
        alert("亮哥，请先上传图片哦！");
        return;
    }

    const link = document.createElement('a');
    link.download = `电影感字幕_${new Date().getTime()}.png`;
    link.href = canvas.toDataURL('image/png', 1.0);
    link.click();
}
