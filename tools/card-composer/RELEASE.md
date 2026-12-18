# fpLSup v0.1.0-preview.11

修复切换到未开启 180° 翻转的预设后屏幕仍倒置的问题。精简 HDR 拍摄计时与诊断记录。

Switching to a preset with rotation disabled now restores the normal display orientation. Photo builds omit HDR shot profiling.

照片功能包包含实验性长曝光，M 挡与 B 门上限为 500 秒。实际积分时长尚待实机验证。请先用 M 挡、固定 ISO 100、单张 DNG 测试 40 秒，核对拍摄时长和 EXIF。回滚前请把快门调回 30 秒以内。

Photo packages include an experimental 500-second limit for manual stills and Bulb. Actual integration time needs camera verification. Start with a single 40-second DNG in M at ISO 100 and check elapsed time and EXIF. Set the shutter to 30 seconds or less before rollback.

[Photo package source](fpLSup-v0.1.0-preview.11-source.zip) · [Earlier packages](fpLSup-v0.1.0-preview.7-source.zip)

The 96 photo packages include both LUT profiles and retain the per-package display and USB selections. Full-frame HDR uses fused RAW sampling and a row-based gain-map filter. Other downloads are unchanged.
