# CalendarPaper

用自己的照片制作专属年度日历。

**[打开 CalendarPaper](https://botlowhao.github.io/CalendarPaper/)**

## 功能

- 选择 2025–2035 年，为每个月添加照片、滤镜和地点。
- 自定义封面、竖版或横版排版，以及文字和颜色。
- 封面可使用纯文字，或选择 1、4、9 张照片排版；点击封面照片位置可单独替换，批量选择则替换全部封面照片。
- 可拖动封面照片调整裁切，并自定义封面文字。
- 在月历或封面视图中添加原创兔子、小人、熊贴纸，或导入自己的图片；拖动调整位置和大小，可单独删除。请确保自选素材有使用授权。
- 支持中英文界面；中文版显示农历，英文版保留节日但不显示农历。
- 打印 A6 月历，或将封面和整年月历导出为一个 PDF。

## 保存设计

照片和设计自动保存在当前浏览器，不会上传。建议定期使用左侧的**导出工程**备份；工程文件包含照片，可在其他设备导入继续编辑。导入会替换当前所有年份的设计。

浏览器数据可能被清理，且本地网页与在线网页的数据不会自动同步。
如果导出时提示某张图片无法读取，请重新选择对应照片，或删除并重新添加对应图片贴纸。照片较多时导出可能需要一些时间；若仍失败，请检查浏览器下载权限和设备可用内存。

## 本地运行与翻译

下载并解压项目后：

- **Windows**：双击 `index.html`，用浏览器打开。
- **macOS**：双击 `启动 CalendarPaper.command`，或直接打开 `index.html`。

macOS 如需使用本地离线翻译，先在项目目录运行：

```bash
sh scripts/setup-translation.sh
```

首次运行需要联网下载约 140 MB 的模型和运行库。之后通过 macOS 启动器打开网页即可使用；请保持启动器的终端窗口打开。直接打开 `index.html` 或使用在线版时，尝试使用浏览器翻译；不支持时可手动填写英文。

## 致谢

滤镜受 [SpektraFilm](https://github.com/andreavolpato/spektrafilm) 启发，使用浏览器 CSS 近似实现，并非其光谱模拟或 LUT。本地翻译使用 [OPUS-MT 中英模型](https://huggingface.co/Helsinki-NLP/opus-mt-zh-en)（CC BY 4.0）、[ONNX 量化模型](https://huggingface.co/Xenova/opus-mt-zh-en)和 [Transformers.js](https://github.com/huggingface/transformers.js)（Apache-2.0）。
