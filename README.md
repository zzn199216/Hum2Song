# Hum2Song

**English** · [简体中文](README.zh-CN.md)　|　[Windows](#downloads) · [Mac preview](#mac-preview) · [First melody](#first-melody) · [Make a song](#make-a-song)

Hum a tune, turn it into editable MIDI, and play it back on piano or guitar. You can record, transcribe, edit and export without signing in.

## Downloads

### Windows x64 · Stable

Pick one file. **Setup** installs the app in a folder you choose. **Portable** runs after extraction.

| Edition | Installer | Portable ZIP |
| --- | --- | --- |
| **English** · 0.8.6 | [**Download Setup** · 189.4 MiB](https://github.com/zzn199216/Hum2Song/releases/latest/download/Hum2Song-Setup-en-x64.exe) | [Download ZIP · 248.6 MiB](https://github.com/zzn199216/Hum2Song/releases/latest/download/Hum2Song-Portable-en-x64.zip) |
| **简体中文** · 0.8.5 | [**下载安装版** · 189.7 MiB](https://github.com/zzn199216/Hum2Song/releases/latest/download/Hum2Song-Setup-zh-CN-x64.exe) | [下载免安装版 · 248.6 MiB](https://github.com/zzn199216/Hum2Song/releases/latest/download/Hum2Song-Portable-zh-CN-x64.zip) |

Both editions let you switch languages. Choose the update channel that matches your account, [English](https://hum2song.com/desktop) for hum2song.com or [简体中文](https://hum2song.cn/desktop) for hum2song.cn.

### Mac preview

**Apple Silicon (M-series) · macOS 13+ · No Intel support.** This preview has an ad hoc signature and no Apple notarization. [macOS may block it from opening](https://support.apple.com/en-us/102445).

[**Download Mac preview 0.8.5 · ZIP · 29.8 MiB**](https://github.com/zzn199216/Hum2Song/releases/download/macos-0.8.5-preview.1/Hum2Song-macOS-arm64-0.8.5-preview.1.zip) · [Release notes](https://github.com/zzn199216/Hum2Song/releases/tag/macos-0.8.5-preview.1) · [SHA-256](SHA256SUMS-macOS.txt)

Unzip and drag **Hum2Song.app** to **Applications**. On the start screen, choose **哼唱转谱** to record or **导入音频** to import. Transcription works offline with Core ML. Text-to-music uses the cloud. Local Flash, CUDA and the Windows updater are unavailable on Mac.

[All releases](https://github.com/zzn199216/Hum2Song/releases) · [Windows checksums](SHA256SUMS.txt) · [Verify a download](#verify-a-download)

## First melody

Click any screenshot to enlarge it. The examples use Windows 0.8.6. On Mac, use the recording or import controls above and skip step 1.

1. **Open Hum2Song.** Run Setup and select an empty folder, or use **Extract All** on the portable ZIP and open `Hum2Song\hum2song-desktop.exe`. Keep the whole folder together. If [WebView2](https://developer.microsoft.com/microsoft-edge/webview2/) is missing, use Setup. You can click **Skip and start creating** on first launch.
2. **Record or import.** On **Start**, click **Record to MIDI**, allow microphone access, hum one clear line and stop. Already have a recording? Use **Import audio → Add to current project**.

![Start screen with Record to MIDI above the Import audio tile](docs/images/en/start.png)

3. **Convert the recording.** For an imported file, select its waveform in **Studio**. Choose **Hum / melody → Convert to MIDI** on the right. Your recording stays on a separate track.

![Selected waveform and the Convert to MIDI button in the right panel](docs/images/en/convert.png)

4. **Edit a note.** Click **Edit** on the MIDI clip. In **Piano roll**, drag a note vertically for pitch or horizontally for timing. Click **Save**, then **Preview melody**. Use **Split** and **Fit** to see both tracks and the notes.

![The original waveform above the 15 notes detected in the example recording](docs/images/en/piano-roll.png)

5. **Export.** Click **Export MIDI** to continue in another editor. For audio, use **Export** at the top right, select WAV or MP3, choose a clip or the entire project, then click **Export to file…**. To leave your voice out of a mix, mute the original track with **M** first.

![Export dialog with file type and clip or project selection](docs/images/en/export.png)

## Make a song

In **Create → Simple**, pick your MIDI clip under **Melody** or choose **No reference** for text alone. With your melody selected, try this in **Music description**.

> Keep the melody. Start with warm electric piano, then add brushed drums and upright bass on the second pass.

For local generation on Windows, install a compatible model in **Manage models**, then select it under **Local**. Or sign in and choose **Cloud**. For vocals, expand **Lyrics** and enter your words. Click **Generate**.

Local models have separate downloads, licenses and hardware requirements. Cloud requests may use your website allowance.

![Create with the same 15-note melody, a description and the Local or Cloud switch](docs/images/en/create.png)

## Updates and backups

Click the version number at the bottom right to check for Windows updates. Back up projects, the portable `data` folder and any external library before moving the app. Extract a new ZIP to an empty folder. Review permissions before connecting AI tools.

## Verify a download

Windows builds have no publisher signature. Before opening any download, compare its SHA-256 with the matching entry for [Windows](SHA256SUMS.txt) or [Mac](SHA256SUMS-macOS.txt). Stop if they differ.

<details>
<summary>Show commands for PowerShell and Mac Terminal</summary>

Run the command in your download folder. Replace the sample filename if needed.

```powershell
Get-FileHash -Algorithm SHA256 .\Hum2Song-Setup-en-x64.exe
```

```sh
shasum -a 256 Hum2Song-macOS-arm64-0.8.5-preview.1.zip
```

</details>

<details>
<summary>GitHub Packages for deployment</summary>

[Windows · English](https://github.com/zzn199216/Hum2Song/packages/3504559) · [Windows · Chinese](https://github.com/zzn199216/Hum2Song/packages/3504558) · [Mac preview · not notarized](https://github.com/zzn199216/Hum2Song/packages/3504678)

Each Windows package contains a portable ZIP and an installer under the `setup` classifier. The Mac preview contains the ZIP only. The [Maven registry requires authentication](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-apache-maven-registry). The direct downloads above require no GitHub account.

</details>

Use the [downloads above](#downloads) for the app. GitHub’s **Code** and **Source code** archives contain distribution materials only.
