(() => {
  const tool = document.getElementById("stock-tool");
  const inputs = [...tool.querySelectorAll("input")];
  const total = tool.querySelector(".stock-total");
  const fmt = n => n.toLocaleString("en-US");
  function update() {
    let left = 0, short = 0, valid = true;
    for (const input of inputs) {
      const result = input.nextElementSibling;
      if (!input.validity.valid) {
        valid = false;
        result.textContent = "Enter a whole number from 0 to 999,999.";
        continue;
      }
      const balance = 1000 - input.valueAsNumber;
      left += Math.max(0, balance);
      short += Math.max(0, -balance);
      result.textContent = balance > 0 ? fmt(balance) + " left" : balance < 0 ? fmt(-balance) + " short" : "Exact match";
    }
    total.textContent = valid
      ? fmt(3000 - left) + " sold · " + fmt(left) + " left · " + fmt(short) + " unmet demand (units)"
      : "Check all three quantities to see the total.";
  }
  tool.addEventListener("input", update);
  tool.querySelector("button").addEventListener("click", () => {
    for (const input of inputs) input.value = input.defaultValue;
    update();
  });
  update();
  tool.hidden = false;
})();
