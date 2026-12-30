# Hum2Song 桌面版

[English](README.md) · **简体中文**　|　[Windows 下载](#下载) · [Mac 预览版](#mac-预览版) · [哼唱转谱](#哼唱转谱) · [用旋律作曲](#用旋律作曲)

哼一段旋律，转成可以编辑的 MIDI，再换上钢琴或吉他听听。录音、转谱、编曲和导出都可以在本机完成，无需登录。

## 下载

### Windows x64 稳定版

**安装版**可以选择安装位置、创建快捷方式。想把软件放进自己管理的文件夹，就选**免安装版**。两种方式选一个就够了。

| 版本 | 安装版 | 免安装版 |
| --- | --- | --- |
| **简体中文** · 0.8.5 | [**下载安装版** · 189.7 MiB](https://github.com/zzn199216/Hum2Song/releases/latest/download/Hum2Song-Setup-zh-CN-x64.exe) | [下载 ZIP · 248.6 MiB](https://github.com/zzn199216/Hum2Song/releases/latest/download/Hum2Song-Portable-zh-CN-x64.zip) |
| **English** · 0.8.6 | [Download Setup · 189.4 MiB](https://github.com/zzn199216/Hum2Song/releases/latest/download/Hum2Song-Setup-en-x64.exe) | [Download ZIP · 248.6 MiB](https://github.com/zzn199216/Hum2Song/releases/latest/download/Hum2Song-Portable-en-x64.zip) |

两版都能切换界面语言。使用云端时，请按账号所属站点选择版本。[中文版](https://hum2song.cn/desktop)连接 hum2song.cn，[英文版](https://hum2song.com/desktop) 连接 hum2song.com。两个版本分别更新。

### Mac 预览版

**仅支持 Apple M 系列芯片，需 macOS 13 或更高版本。** 此包采用临时签名，未经 Apple 公证，[系统可能会阻止打开](https://support.apple.com/zh-cn/102445)。不支持 Intel Mac。

[**下载 Mac 预览版 0.8.5 · ZIP · 29.8 MiB**](https://github.com/zzn199216/Hum2Song/releases/download/macos-0.8.5-preview.1/Hum2Song-macOS-arm64-0.8.5-preview.1.zip) · [版本说明](https://github.com/zzn199216/Hum2Song/releases/tag/macos-0.8.5-preview.1) · [SHA-256 校验文件](SHA256SUMS-macOS.txt)

解压后把 **Hum2Song.app** 拖到「应用程序」。首页点 **哼唱转谱** 直接录音，已有录音则点 **导入音频**。内置 Core ML 转谱引擎，可离线使用。文字作曲走云端，暂不支持本地 Flash、CUDA 和 Windows 版增量更新。

[全部版本](https://github.com/zzn199216/Hum2Song/releases) · [Windows 校验文件](SHA256SUMS.txt) · [怎么核对下载文件](#核对下载文件)

## 哼唱转谱

截图来自 Windows 中文版 0.8.5，点击可放大。Mac 预览版直接进入首页，可以跳过第一步。

1. **打开软件。** 安装版选空文件夹。免安装版右键 ZIP 选「全部解压」，打开 `Hum2Song\hum2song-desktop.exe`，保留整个文件夹。电脑缺少 [WebView2](https://developer.microsoft.com/microsoft-edge/webview2/) 时建议用安装版。首次打开可选「暂不安装，直接开始」。
2. **录音或导入。** 在「快速开始」点右上方的「录音转谱」，允许使用麦克风，清晰地哼一句后点停止。已有录音可点「导入音频 → 加入当前工程」选择文件。

![快速开始页面，右上角是录音转谱，右下角是导入音频](docs/images/zh-CN/start.png)

3. **转成 MIDI。** 导入文件后，在编曲台点一下波形，右侧选「哼唱 / 旋律」，再点「转为 MIDI」。原录音会留在单独的音轨上。

![编曲台选中原录音，右侧显示哼唱与旋律选项和转为 MIDI 按钮](docs/images/zh-CN/convert.png)

4. **改一个音。** 点 MIDI 片段上的「编辑」。在「钢琴卷帘」里上下拖动音符改音高，左右拖动改时间。点「保存」，再点「试听旋律」。想对照原录音，就选「分栏」，再点「适应」。

![编曲台上方是原录音，下方的钢琴卷帘显示识别出的 15 个音符](docs/images/zh-CN/piano-roll.png)

5. **导出。** 要拿去其他编曲软件继续改，点右侧「导出 MIDI」。要分享音频，点右上角「导出」，选 WAV 或 MP3，指定当前片段或整个工程，再点「导出到文件…」。导出整个工程时，如果只想听乐器，先点原音轨上的 **M** 静音。

![导出窗口，可以选择文件类型和导出范围](docs/images/zh-CN/export.png)

## 用旋律作曲

打开「创作台 → 简单」，在左上角选择刚才的 MIDI 片段。只想用文字作曲就选「不使用参考」。带着旋律作曲时，可以试试这句音乐描述。

> 保留这段旋律。用温暖的电钢琴起头，第二遍加入轻柔的刷鼓和低音提琴。

Windows 用户可以先在「模型管理」安装支持旋律引导的模型，再回到「创作台」点「本地」选中它。也可以登录后选「云端」。想要人声就展开「歌词」，填好后点「生成音乐」。

本地模型需另行下载，请留意硬件要求和许可。云端生成可能消耗网站套餐或次数。

![创作台已选中相同的 15 个音符，左下角可以选择本地或云端](docs/images/zh-CN/create.png)

## 更新与备份

在 Windows 版右下角点版本号即可检查更新。迁移或替换软件前，请备份工程、免安装版的 `data` 文件夹和自选位置的作品库。新 ZIP 请解压到空文件夹。连接外部 AI 工具前，请核对它可以访问哪些工程和音频。

## 核对下载文件

Windows 版尚无发布者签名，Mac 预览版未经 Apple 公证。打开文件前，可按文件名对照 [Windows 校验文件](SHA256SUMS.txt) 或 [Mac 校验文件](SHA256SUMS-macOS.txt)。如果 SHA-256 不一致，请勿运行。

<details>
<summary>查看 Windows 和 Mac 校验命令</summary>

在下载目录中打开 PowerShell 或 Mac 终端，按需替换示例文件名。

```powershell
Get-FileHash -Algorithm SHA256 .\Hum2Song-Setup-zh-CN-x64.exe
```

```sh
shasum -a 256 Hum2Song-macOS-arm64-0.8.5-preview.1.zip
```

</details>

<details>
<summary>通过 GitHub Packages 批量部署</summary>

[Windows 中文版](https://github.com/zzn199216/Hum2Song/packages/3504558) · [Windows 英文版](https://github.com/zzn199216/Hum2Song/packages/3504559) · [Mac 预览版（未公证）](https://github.com/zzn199216/Hum2Song/packages/3504678)

Windows 的主文件是免安装 ZIP，安装程序的分类标识为 `setup`。Mac 预览版仅提供 ZIP。通过 [Maven 仓库](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-apache-maven-registry) 获取文件需要身份验证。个人使用直接点上方下载链接，无需登录 GitHub。

</details>

本仓库提供软件和使用说明。GitHub 的「Code」和「Source code」压缩包只含分发资料，请从[下载区](#下载)获取软件。
