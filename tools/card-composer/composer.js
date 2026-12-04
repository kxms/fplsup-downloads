(() => {
  "use strict";
  const labels = {
    zh: {
      title: "相机工具下载", intro: "导入本地卡包库，选好功能后下载对应的 SD 卡包。",
      startup: "启动方式", tools: "相机功能", instant: "瞬间启动", fast: "快速启动",
      instantDesc: "正常关机再开机时缩短加载时间。",
      fastDesc: "首次成功启动并正常关机后，可加速断电后的冷启动。",
      lutDesc: "机内导入和转换 .cube，在 COLOR 菜单选择。",
      desqueeze: "反挤压", desqueezeDesc: "按 1.33×、1.6× 或 2× 校正取景比例，照片和视频保留镜头的压缩比例。",
      zoom: "放大", zoomDesc: "单指轻点放大取景画面。",
      flip: "屏幕镜像／翻转", flipDesc: "镜像、旋转 180°，或同时应用两种效果。",
      usb: "USB 开发工具", devDesc: "查看槽位状态、热加载模块、卸载并回收槽位。",
      package: "所选卡包", download: "下载卡包 ZIP", configuration: "下载构建配置 JSON",
      library: "导入卡包库 ZIP", localOnly: "浏览器只读取本地文件。",
      openingLibrary: "正在读取卡包库…", invalidLibrary: "无法读取卡包库 ZIP。",
      absentCard: "当前库没有这个组合。", checkingCard: "正在校验所选卡包…", invalidCard: "卡包完整性校验失败。",
      chooseStartup: "请选择一种启动方式",
      install: "安装", installOne: "下载源码 ZIP，准备本地 SIGMA fp L 3.02 MAIN 文件。",
      installTwo: "按本机生成说明，将所选配置生成 SD 卡包。",
      installThree: "生成后备份 SD 卡，将 ZIP 内的 SD 文件夹内容复制到卡根目录。",
      installLibrary: ["从已导入的卡包库下载所选 ZIP。", "备份 SD 卡，把 ZIP 内的 SD 文件夹内容复制到卡根目录。", "正常开机后按包内说明操作。"],
      displayHelp: "显示功能随卡开机加载，可在 STILL 模式的 Tools 菜单调整。",
      instantNote: "首次从 SD 卡加载。正常关机再开机后，才使用瞬间启动。",
      fastNote: "首次成功启动后正常关机，保存冷启动缓存。需要恢复时，包内提供对应步骤。",
      bothNote: "首次成功开机后正常关机，为热启动和冷启动做好准备。",
      readme: "本机生成说明", source: "对应源码 ZIP", preview: "预览版说明", testStatus: "所有功能组合尚未全部完成实机验证。", upstream: "基于 fpSup 上游项目",
    },
    en: {
      title: "Camera tools", intro: "Open a local card library, choose your tools, then download the matching SD card package.",
      startup: "Startup", tools: "Camera tools", instant: "Instant Start", fast: "Fast Start",
      instantDesc: "Speeds up a normal power-switch restart.",
      fastDesc: "Speeds up cold boots after the first successful boot and shutdown.",
      lutDesc: "Import and convert .cube files on camera, then select them in COLOR.",
      desqueeze: "Desqueeze", desqueezeDesc: "Correct live view at 1.33×, 1.6× or 2×. Photos and videos keep the lens’s squeezed aspect ratio.",
      zoom: "Tap to Zoom", zoomDesc: "Tap the screen with one finger to magnify live view.",
      flip: "Screen Mirror / Flip", flipDesc: "Mirror the display, rotate it 180°, or apply both.",
      usb: "USB developer tools", devDesc: "Check slots, hot-load modules, and unload and reclaim slots.",
      package: "Your package", download: "Download card ZIP", configuration: "Download build selection JSON",
      library: "Open card library ZIP", localOnly: "Your browser reads the file locally.",
      openingLibrary: "Reading the card library…", invalidLibrary: "Could not open the card library ZIP.",
      absentCard: "This combination is missing from the library.", checkingCard: "Checking the selected card ZIP…", invalidCard: "The card ZIP failed its integrity check.",
      chooseStartup: "Choose a startup mode",
      install: "Install", installOne: "Download the source ZIP and have your local SIGMA fp L 3.02 MAIN file ready.",
      installTwo: "Follow the local build instructions to generate a card package for your selection.",
      installThree: "Back up the SD card, then copy the generated ZIP’s SD folder contents to the card root.",
      installLibrary: ["Download the selected ZIP from your card library.", "Back up the SD card, then copy the ZIP’s SD folder contents to the card root.", "Power on normally and follow the instructions in the ZIP."],
      displayHelp: "Display tools load from the card at power-on. Adjust them on the STILL Tools menu.",
      instantNote: "The first boot loads from the SD card. Instant Start takes effect on a normal power-switch restart.",
      fastNote: "Shut down normally after the first successful boot to save the cold-start cache. Recovery steps are included.",
      bothNote: "Shut down normally after the first successful boot to prepare both startup paths.",
      readme: "Local build instructions", source: "Corresponding source ZIP", preview: "Preview notes", testStatus: "Some feature combinations still need camera testing.", upstream: "Based on fpSup",
    },
  };
  const form = document.querySelector("#composer");
  const button = document.querySelector("#download");
  const configuration = document.querySelector("#configuration");
  const libraryFile = document.querySelector("#library-file");
  const libraryStatus = document.querySelector("#library-status");
  let library;
  let libraryState = "localOnly";
  let importRevision = 0;
  let selectionRevision = 0;
  let cardUrl;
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
    if (cardUrl) URL.revokeObjectURL(cardUrl);
    const current = ++selectionRevision;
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
    button.removeAttribute("href");
    button.removeAttribute("download");
    button.setAttribute("aria-disabled", "true");
    configuration.parentElement.hidden = !boot;
    if (boot) {
      configUrl = URL.createObjectURL(new Blob([JSON.stringify(selection, null, 2) + "\n"], { type: "application/json" }));
      configuration.href = configUrl;
      configuration.download = "fplsup-selection.json";
    } else {
      configUrl = undefined;
      configuration.removeAttribute("href");
      button.textContent = t.chooseStartup;
    }
    const key = [boot, lut ? "lut" : "none", display.join("-") || "none", ...(developer ? ["dev"] : [])].join("-");
    const item = boot && library?.packages.get(key);
    document.querySelector("#file-name").textContent = item ? item.file : "";
    document.querySelector("#file-size").textContent = item ? `${Math.ceil(item.bytes / 1024)} KB` : "";
    libraryStatus.textContent = t[library && boot && !item ? "absentCard" : libraryState];
    if (item) {
      libraryStatus.textContent = t.checkingCard;
      library.card(key).then((blob) => {
        if (current !== selectionRevision) return;
        cardUrl = URL.createObjectURL(blob);
        button.href = cardUrl;
        button.download = item.file;
        button.setAttribute("aria-disabled", "false");
        libraryStatus.textContent = t.localOnly;
      }).catch(() => {
        if (current === selectionRevision) libraryStatus.textContent = t.invalidCard;
      });
    }
    document.querySelector("#mode-note").textContent = t[`${boot}Note`] || "";
    document.querySelector("#display-help").hidden = !display.length;
    document.querySelector("#display-help").textContent = t.displayHelp;
    if (library) {
      document.querySelectorAll("#install-title + ol li").forEach((step, i) => {
        step.textContent = t.installLibrary[i];
      });
    }
  }

  libraryFile.addEventListener("change", async () => {
    const current = ++importRevision;
    const file = libraryFile.files[0];
    library = undefined;
    libraryState = file ? "openingLibrary" : "localOnly";
    update();
    if (!file) return;
    try {
      const opened = await window.fplCardLibrary.open(file);
      if (current !== importRevision) return;
      library = opened;
      libraryState = "localOnly";
    } catch {
      if (current !== importRevision) return;
      libraryState = "invalidLibrary";
    }
    update();
  });

  form.addEventListener("change", update);
  document.querySelectorAll("[data-lang]").forEach((button) => {
    button.addEventListener("click", () => { language = button.dataset.lang; update(); });
  });
  update();
})();
