(() => {
  "use strict";
  const labels = {
    zh: {
      title: "相机工具下载", intro: "选好功能并下载配置，再用你自己的 SIGMA 固件在电脑上生成 SD 卡包。",
      startup: "启动方式", tools: "相机功能", instant: "瞬间启动", fast: "快速启动",
      instantDesc: "正常关机再开机时缩短加载时间。",
      fastDesc: "首次成功启动并正常关机后，可加速断电后的冷启动。",
      lutDesc: "机内导入和转换 .cube，在 COLOR 菜单选择。",
      desqueeze: "反挤压", desqueezeDesc: "按 1.33×、1.6× 或 2× 校正取景比例，照片和视频保留镜头的压缩比例。",
      zoom: "放大", zoomDesc: "单指轻点放大取景画面。",
      flip: "屏幕镜像／翻转", flipDesc: "镜像、旋转 180°，或同时应用两种效果。",
      usb: "USB 开发工具", devDesc: "查看槽位状态、热加载模块、卸载并回收槽位。",
      package: "所选卡包", download: "下载配置 JSON",
      chooseStartup: "请选择一种启动方式",
      install: "安装", installOne: "下载源码 ZIP，准备本地 SIGMA fp L 3.02 MAIN 文件。",
      installTwo: "按本机生成说明，将所选配置生成 SD 卡包。",
      installThree: "生成后备份 SD 卡，将 ZIP 内的 SD 文件夹内容复制到卡根目录。",
      installLut: "正常开机后，在「系统」最后一页之后的 fpSup 页面打开 LUT Manager。",
      displayHelp: "显示功能随卡开机加载，可在 STILL 模式的 Tools 菜单调整。",
      instantNote: "首次从 SD 卡加载。正常关机再开机后，才使用瞬间启动。",
      fastNote: "首次成功启动后正常关机，保存冷启动缓存。需要恢复时，包内提供对应步骤。",
      bothNote: "首次成功开机后正常关机，为热启动和冷启动做好准备。",
      readme: "本机生成说明", source: "对应源码 ZIP", preview: "预览版说明", testStatus: "所有功能组合尚未全部完成实机验证。", upstream: "基于 fpSup 上游项目",
    },
    en: {
      title: "Camera tools", intro: "Choose your tools, download the settings, and build the SD card package locally with your SIGMA firmware.",
      startup: "Startup", tools: "Camera tools", instant: "Instant Start", fast: "Fast Start",
      instantDesc: "Speeds up a normal power-switch restart.",
      fastDesc: "Speeds up cold boots after the first successful boot and shutdown.",
      lutDesc: "Import and convert .cube files on camera, then select them in COLOR.",
      desqueeze: "Desqueeze", desqueezeDesc: "Correct live view at 1.33×, 1.6× or 2×. Photos and videos keep the lens’s squeezed aspect ratio.",
      zoom: "Tap to Zoom", zoomDesc: "Tap the screen with one finger to magnify live view.",
      flip: "Screen Mirror / Flip", flipDesc: "Mirror the display, rotate it 180°, or apply both.",
      usb: "USB developer tools", devDesc: "Check slots, hot-load modules, and unload and reclaim slots.",
      package: "Your package", download: "Download selection JSON",
      chooseStartup: "Choose a startup mode",
      install: "Install", installOne: "Download the source ZIP and have your local SIGMA fp L 3.02 MAIN file ready.",
      installTwo: "Follow the local build instructions to generate a card package for your selection.",
      installThree: "Back up the SD card, then copy the generated ZIP’s SD folder contents to the card root.",
      installLut: "Power on normally. Find LUT Manager on the fpSup page after the last SYSTEM page.",
      displayHelp: "Display tools load from the card at power-on. Adjust them on the STILL Tools menu.",
      instantNote: "The first boot loads from the SD card. Instant Start takes effect on a normal power-switch restart.",
      fastNote: "Shut down normally after the first successful boot to save the cold-start cache. Recovery steps are included.",
      bothNote: "Shut down normally after the first successful boot to prepare both startup paths.",
      readme: "Local build instructions", source: "Corresponding source ZIP", preview: "Preview notes", testStatus: "Some feature combinations still need camera testing.", upstream: "Based on fpSup",
    },
  };
  const form = document.querySelector("#composer");
  const button = document.querySelector("#download");
  let configUrl;
  let language = "zh";

  function update() {
    const t = labels[language];
    const starts = ["instant", "fast"].filter((name) => form.elements[name].checked);
    const boot = starts.length === 2 ? "both" : starts[0];
    const lut = form.elements.lut.checked;
    const display = ["desqueeze", "zoom", "flip"].filter((name) => form.elements[name].checked);
    const developer = form.elements.developer.checked;
    if (configUrl) URL.revokeObjectURL(configUrl);
    const selection = { format: "fplsup-302-v1", startup: boot, lut, display, developer };
    document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
    document.querySelectorAll("[data-text]").forEach((el) => { el.textContent = t[el.dataset.text]; });
    document.querySelectorAll("[data-lang]").forEach((el) => {
      el.setAttribute("aria-pressed", String(el.dataset.lang === language));
    });
    const list = [...starts.map((name) => t[name]), ...(lut ? ["LUT Manager"] : []), ...display.map((name) => t[name]),
      ...(developer ? [t.usb] : [])];
    document.querySelector("#selected-tools").replaceChildren(...list.map((label) => {
      const li = document.createElement("li");
      li.textContent = label;
      return li;
    }));
    document.querySelector("#file-name").textContent = boot ? "fplsup-selection.json" : "";
    if (boot) {
      configUrl = URL.createObjectURL(new Blob([JSON.stringify(selection, null, 2) + "\n"], { type: "application/json" }));
      button.href = configUrl;
      button.download = "fplsup-selection.json";
    } else {
      configUrl = undefined;
      button.removeAttribute("href");
      button.removeAttribute("download");
      button.textContent = t.chooseStartup;
    }
    button.setAttribute("aria-disabled", String(!boot));
    document.querySelector("#mode-note").textContent = t[`${boot}Note`] || "";
    document.querySelector("#display-help").hidden = !display.length;
    document.querySelector("#display-help").textContent = t.displayHelp;

  }

  form.addEventListener("change", update);
  document.querySelectorAll("[data-lang]").forEach((button) => {
    button.addEventListener("click", () => { language = button.dataset.lang; update(); });
  });
  update();
})();
