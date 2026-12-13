# CalendarPaper — 月历制作器

一款轻量的网页月历制作器。可选择 2025–2035 年份，为每个月导入自己的照片，编辑封面，并打印单月或从浏览器打印对话框将整年（封面 + 12 个月）另存为一个 PDF。

## 使用

在 macOS 上双击“启动 CalendarPaper.command”，即可启动本机服务并打开网页，页面会自动准备离线翻译模型。直接用浏览器打开 `index.html` 也可使用日历功能；离线模型需要先准备文件，见下方说明。

- 选择年份和月份，或用预览上方的箭头切换月份。
- 顶部可切换中文或英文界面，日历日期和节日、封面提示及打印内容也随之切换；英文日期格中的节日名称会缩写。自己填写的封面和地点文字不会被切换语言修改。
- 中文日期格显示农历及主要中西节日；英文日期格不显示农历，但保留节日。日历不显示放假或补班字样。
- 打印纸张固定为 A6 纵向尺寸。导入照片后可手动选择“竖版”（照片满版，可拖动照片调整裁切位置，并可分别拖动月份标题和日历；照片、月份和日历也可聚焦后用方向键微调）或“横版”（图片固定在上、日历在下）。竖版可调整月份字体、文字颜色、日历透明框预设颜色、不透明度和日历文字大小；横版可独立选择日历背景预设颜色和文字大小。默认根据照片尺寸选择版式，也可随时手动切换。
- 横版日历文字的 100% 相当于原来的 140%，竖版文字大小不受影响。
- 照片移动仅调整裁切位置，不会缩放或修改原图；图片与纸张比例一致时没有可移动的裁切区域。切换月份或年份会保留各自的照片位置，替换照片后位置恢复居中。
- 点击照片上传区选择图片，也可以将图片拖到上传区。
- 可按月选择柔和人像（Portra 风格）、清新日常（C200 风格）、浓郁风景（Velvia 风格）、暖调复古（Gold 风格）、褪色胶片、黑白胶片、柔雾日光、冷调电影、暖秋记忆、青绿复古或高反差黑白，并调整强度。滤镜仅作用于照片，保留原始图片，预览和打印都会应用。胶片观感灵感来自 Andrea Volpato 的 [spektrafilm](https://github.com/andreavolpato/spektrafilm)；CalendarPaper 使用自行编写的浏览器 CSS 近似效果，不包含或复制其代码、光谱模拟、配置文件或 LUT，也不等同于真实胶片模拟。
- 可按月填写图片地点，自动翻译为英文，也可手动修改。通过本机服务打开时使用本地中英模型，不上传地点文字；直接打开文件或使用发布的网站时使用浏览器的实验性 Translator API，浏览器不支持时可手动填写。地名翻译可能不准确，请核对。文字浮在照片上，可拖动到合适的位置，也可聚焦后用方向键微调；地点透明框颜色可按月自选，透明度固定为 30%。
- 设计和照片自动保存在当前浏览器，无需登录，也不会上传。等待“设计已保存在此浏览器”后可刷新或关闭页面；保存失败时请导出工程文件备份。
- 在左侧“工程文件”中导出 `.calendarpaper` 文件，可备份所有年份的设计和照片；导入时会替换当前所有年份的设计和照片。工程文件可能较大，请妥善保管。
- 浏览器数据可能被清理、驱逐或因存储空间不足而保存失败，建议定期导出备份。同一网站地址下的标签页共享保存数据；多页面同时编辑发生冲突时，应先按提示导出备份再刷新。直接打开文件、本地服务和发布网站属于不同存储位置，不会自动同步。
- 点击“打印这张月历”打印当前月；点击“导出整年 PDF”后在浏览器打印对话框中选择“另存为 PDF”，会按封面及 1–12 月顺序生成一个 PDF。
- 封面标题和副标题可在左侧月份列表下方的“日历封面”区域编辑。

农历日期由浏览器内置的中国农历日历计算。中国官方放假、调休安排目前仅录入 2027 年，其他年份不会显示对应的官方调休信息；请以当年政府公告为准。

2027 年中国放假和调休日期依据[国务院办公厅通知](https://www.gov.cn/zhengce/zhengceku/202611/content_7085102.htm)；农历月首依据 [Chinese Calendar Online 的 2027 日历](https://www.chinesecalendaronline.com/2027/)。西方节日显示文化节日日期，不表示适用于所有国家的法定假期。

## 本地离线翻译

首次使用时，在 macOS 终端运行以下命令准备翻译模型：

```bash
cd /Users/botlow/Documents/Projects/CalendarPaper
sh scripts/setup-translation.sh
```

以后双击项目中的“启动 CalendarPaper.command”，启动器会打开 <http://127.0.0.1:8765/>，网页加载时自动准备模型。请保持启动器的终端窗口打开；按 `Control+C` 可停止服务。如果 8765 端口已被占用，请先关闭占用该端口的服务。也可在项目目录运行 `python3 -m http.server 8765 --bind 127.0.0.1` 后手动打开网址。

准备脚本只需联网运行一次，会从 jsDelivr 和 Hugging Face 镜像下载固定版本的运行库与模型，约占 140 MB 磁盘空间。之后无需联网即可翻译；模型加载需要一些时间，网页会显示状态。模型和运行库放在 `models/` 与 `vendor/`，不会提交到 Git，也不会包含在 GitHub Pages 发布文件中。若提示模型文件不完整，可重新运行准备脚本。

翻译使用 Helsinki-NLP 的 [OPUS-MT 中英模型](https://huggingface.co/Helsinki-NLP/opus-mt-zh-en)（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)）、[Xenova 转换的 ONNX 量化模型](https://huggingface.co/Xenova/opus-mt-zh-en) 和 [Transformers.js](https://github.com/huggingface/transformers.js)（Apache-2.0）。下载镜像仅用于获取这些文件，不会接收待翻译的地点。

## 发布到 GitHub Pages

项目已包含 GitHub Actions 发布工作流。创建一个名为 `CalendarPaper` 的**公开** GitHub 仓库，然后在项目目录中运行：

```bash
git init -b main
git add .
git commit -m "Prepare CalendarPaper for GitHub Pages"
git remote add origin https://github.com/<你的用户名>/CalendarPaper.git
git push -u origin main
```

在 GitHub 仓库的 **Settings → Pages → Build and deployment** 中，将 **Source** 设为 **GitHub Actions**。之后每次推送到 `main` 都会自动部署；完成后网址通常为 `https://<你的用户名>.github.io/CalendarPaper/`。

仓库公开的是网页源码；访客选择的照片只在其自己的浏览器中预览，不会随照片导入而上传。

## 技术

原生 HTML、CSS 和 JavaScript，无构建步骤；可选的本地离线翻译依赖 Transformers.js 与 OPUS-MT 模型。GitHub Actions 只负责复制静态文件并发布。
