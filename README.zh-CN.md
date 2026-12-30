# Hum2Song 桌面版

[English](README.md) · **简体中文**

哼一段旋律，把它转成 MIDI，在钢琴卷帘里改音符、配伴奏，最后导出作品。录音、转谱和编曲都可以在本机完成，无需登录。

## 下载 Windows x64 稳定版

推荐下载**安装版**，可以自己选择安装位置和快捷方式。想把软件放在自己管理的文件夹里，选**免安装版**。两种方式选一个就够了。

| 版本 | 安装版 | 免安装版 |
| --- | --- | --- |
| **简体中文** · 0.8.5 | [**下载安装版** · 189.7 MiB](https://github.com/zzn199216/Hum2Song/releases/latest/download/Hum2Song-Setup-zh-CN-x64.exe) | [下载 ZIP · 248.6 MiB](https://github.com/zzn199216/Hum2Song/releases/latest/download/Hum2Song-Portable-zh-CN-x64.zip) |
| **English** · 0.8.6 | [Download Setup · 189.4 MiB](https://github.com/zzn199216/Hum2Song/releases/latest/download/Hum2Song-Setup-en-x64.exe) | [Download ZIP · 248.6 MiB](https://github.com/zzn199216/Hum2Song/releases/latest/download/Hum2Song-Portable-en-x64.zip) |

两个版本都能切换界面语言。使用网站账号时，请按账号所属站点选择版本。[中文版](https://hum2song.cn/desktop)连接 hum2song.cn，[英文版](https://hum2song.com/desktop) 连接 hum2song.com。两个站点独立更新，稳定版的版本号可能不同。

[查看全部下载](https://github.com/zzn199216/Hum2Song/releases/latest) · [SHA-256 校验文件](SHA256SUMS.txt) · [English guide](README.md)

## 第一次使用

- **安装版**　运行安装程序，选择本机新建的目录或空文件夹。如果电脑缺少 [Microsoft Edge WebView2](https://developer.microsoft.com/microsoft-edge/webview2/)，安装程序会询问是否安装。
- **免安装版**　右键 ZIP，选择「全部解压」，在解压后的文件夹内打开 `Hum2Song\hum2song-desktop.exe`。请保留整个文件夹。免安装版需要电脑已有 WebView2。
- **试一段旋律**　第一次可以先跳过模型安装。录几秒哼唱或导入音频，转为 MIDI，再到编曲台调整音符、试听和导出。

要在本机生成音乐，可以稍后在「模型管理」中选择模型和下载位置。请先查看各模型的硬件要求和许可。云端功能按需登录，可能消耗网站套餐或次数。连接外部 AI 工具前，请核对工程和音频的授权范围。

## 更新与备份

点击软件右下角的版本号即可检查更新，以后可以一直使用同一个安装目录。迁移前先退出软件，备份工程、`data` 文件夹及另选位置的作品库。请勿把新 ZIP 直接覆盖到旧目录。

## 核对下载文件

这两个版本尚无 Windows 发布者签名。运行前请在下载目录打开 PowerShell，把下面的文件名换成你下载的文件，核对结果与 [SHA-256 校验文件](SHA256SUMS.txt) 是否一致。

```powershell
Get-FileHash -Algorithm SHA256 .\Hum2Song-Setup-zh-CN-x64.exe
```

这个仓库提供 Windows 软件和使用说明。GitHub 的「Code」和「Source code」压缩包只含分发资料，下载软件请用上方表格。

## 批量部署

[中文版软件包](https://github.com/zzn199216/Hum2Song/packages/3504558) · [英文版软件包](https://github.com/zzn199216/Hum2Song/packages/3504559)

GitHub Packages 中的主文件是免安装 ZIP，安装程序的分类标识为 `setup`。通过 [Maven 仓库](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-apache-maven-registry) 获取文件需要身份验证。个人使用直接点上方下载表格，无需登录。
