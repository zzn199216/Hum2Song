# Hum2Song for Windows

**English** · [简体中文](README.zh-CN.md)

Hum a melody, turn it into editable MIDI, then arrange and export your song. Recording, transcription and editing work locally without an account.

## Download for Windows x64

Choose **Setup** to pick an install location and create shortcuts. Choose **Portable** to run from a folder you manage. You only need one file.

| Edition | Installer | Portable ZIP |
| --- | --- | --- |
| **English** · 0.8.6 | [**Download Setup** · 189.4 MiB](https://github.com/zzn199216/Hum2Song/releases/latest/download/Hum2Song-Setup-en-x64.exe) | [Download ZIP · 248.6 MiB](https://github.com/zzn199216/Hum2Song/releases/latest/download/Hum2Song-Portable-en-x64.zip) |
| **简体中文** · 0.8.5 | [**下载安装版** · 189.7 MiB](https://github.com/zzn199216/Hum2Song/releases/latest/download/Hum2Song-Setup-zh-CN-x64.exe) | [下载免安装版 · 248.6 MiB](https://github.com/zzn199216/Hum2Song/releases/latest/download/Hum2Song-Portable-zh-CN-x64.zip) |

You can change the interface language in either edition. Choose the edition that matches your website account and update channel. [English](https://hum2song.com/desktop) uses hum2song.com and [简体中文](https://hum2song.cn/desktop) uses hum2song.cn. Each channel has its own stable version.

[All downloads](https://github.com/zzn199216/Hum2Song/releases/latest) · [SHA-256 checksums](SHA256SUMS.txt) · [中文使用说明](README.zh-CN.md)

## First start

- **Setup** — Run the installer and choose a new or empty local folder. If Windows needs [Microsoft Edge WebView2](https://developer.microsoft.com/microsoft-edge/webview2/), Setup will ask before installing it.
- **Portable** — Choose **Extract All** and open `Hum2Song\hum2song-desktop.exe` in the extracted folder. Keep the whole folder together. The portable build needs WebView2 on the PC.
- **Try a melody** — Record a short hum or import your audio. Transcribe it to MIDI, adjust the notes in the piano roll, then export. You can skip optional models at first launch and add them later in model management.

Local generation models are separate downloads with their own hardware requirements and licenses. Cloud tools are optional and may use your website allowance. Only share project or audio access with AI tools you trust.

## Updating and keeping your work

Click the version number in the bottom-right corner to check for updates. You can keep using the same installation as new versions arrive. Back up your projects, the `data` folder and any external library before moving the app. Do not extract a new ZIP over an existing copy.

## Verify your download

These builds do not have a Windows publisher signature. Compare the SHA-256 with [the checksums for this release](SHA256SUMS.txt) before opening the file. In PowerShell, open the folder where you saved the download and substitute your file's name if needed.

```powershell
Get-FileHash -Algorithm SHA256 .\Hum2Song-Setup-en-x64.exe
```

This repository distributes Windows builds and user guides. GitHub's **Code** and **Source code** archives contain the distribution files and documentation only. Use the download table above for the app.

## For deployment tools

[English package](https://github.com/zzn199216/Hum2Song/packages/3504559) · [Chinese package](https://github.com/zzn199216/Hum2Song/packages/3504558)

GitHub Packages hosts each portable ZIP and the installer under the `setup` classifier. The [Maven registry requires authentication](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-apache-maven-registry). For a direct download without signing in, use the table above.
