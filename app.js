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
      $("#copy-css").disabled = false;
      $("#swap").disabled = false;
      $("#fix").hidden = report.aaNormal;
      ratio.textContent = `${(Math.floor(report.ratio * 100) / 100).toFixed(2)}:1`;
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

  function syncHex() {
    try {
      const colors = [foregroundHex, backgroundHex].map(input =>
        "#" + ContrastStudio.parseHex(input.value).map(v => v.toString(16).padStart(2, "0")).join(""));
      [foreground.value, background.value] = colors;
      update();
    } catch (error) {
      ratio.textContent = "—";
      results.replaceChildren();
      output.value = "";
      $("#copy-css").disabled = true;
      $("#swap").disabled = true;
      $("#fix").hidden = true;
      setStatus(error.message, true);
    }
  }

  for (const [input, picker] of [[foregroundHex, foreground], [backgroundHex, background]]) {
    picker.addEventListener("input", () => {
      input.value = picker.value;
      syncHex();
    });
    input.addEventListener("change", syncHex);
  }
  $("#fix").addEventListener("click", () => {
    foreground.value = ContrastStudio.suggestForeground(foreground.value, background.value);
    update();
  });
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
