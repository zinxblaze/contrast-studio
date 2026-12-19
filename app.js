(function () {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const foreground = $("#foreground");
  const background = $("#background");
  const foregroundHex = $("#foreground-hex");
  const backgroundHex = $("#background-hex");
  const sample = $("#sample");
  const ratio = $("#ratio");
  const results = $("#results");
  const status = $("#status");
  const output = $("#css-output");

  function setStatus(message, isError) {
    status.textContent = message;
    status.dataset.state = isError ? "error" : "ok";
  }

  function update() {
    foregroundHex.value = foreground.value.toUpperCase();
    backgroundHex.value = background.value.toUpperCase();
    sample.style.color = foreground.value;
    sample.style.backgroundColor = background.value;
    try {
      const report = ContrastStudio.evaluate(foreground.value, background.value);
      ratio.textContent = `${report.ratio.toFixed(2)}:1`;
      results.innerHTML = "";
      const checks = [
        ["AA · normal text", report.aaNormal],
        ["AA · large text", report.aaLarge],
        ["AAA · normal text", report.aaaNormal],
        ["AAA · large text", report.aaaLarge],
      ];
      for (const [label, passed] of checks) {
        const item = document.createElement("li");
        const mark = document.createElement("span");
        mark.className = passed ? "pass" : "fail";
        mark.textContent = passed ? "PASS" : "FAIL";
        const text = document.createElement("span");
        text.textContent = label;
        item.append(mark, text);
        results.append(item);
      }
      output.value = `--text-color: ${foreground.value};\n--background-color: ${background.value};\n`;
      setStatus("Colors are valid. Results update locally in your browser.", false);
    } catch (error) {
      ratio.textContent = "—";
      results.innerHTML = "";
      output.value = "";
      setStatus(error.message, true);
    }
  }

  function syncHex(input, picker) {
    try {
      const rgb = ContrastStudio.parseHex(input.value);
      const normalized = `#${rgb.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
      picker.value = normalized;
      input.value = normalized.toUpperCase();
      update();
    } catch (error) {
      setStatus(error.message, true);
    }
  }

  foreground.addEventListener("input", update);
  background.addEventListener("input", update);
  foregroundHex.addEventListener("change", () => syncHex(foregroundHex, foreground));
  backgroundHex.addEventListener("change", () => syncHex(backgroundHex, background));
  $("#swap").addEventListener("click", () => {
    const previous = foreground.value;
    foreground.value = background.value;
    background.value = previous;
    update();
  });
  $("#copy-css").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(output.value);
      setStatus("CSS variables copied.", false);
    } catch (_) {
      output.select();
      setStatus("Clipboard access was blocked. Select and copy the CSS shown below.", true);
    }
  });
  for (const button of document.querySelectorAll("[data-preset]")) {
    button.addEventListener("click", () => {
      const [fg, bg] = button.dataset.preset.split(",");
      foreground.value = fg;
      background.value = bg;
      update();
    });
  }
  update();
})();
