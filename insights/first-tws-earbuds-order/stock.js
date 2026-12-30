(() => {
  const panel = document.getElementById("stock-calculator");
  const fields = panel.querySelector(".tws-inputs");
  const [stores, weekly, weeks] = fields.querySelectorAll("input");
  const reset = panel.querySelector("#restore-example");
  const message = panel.querySelector("#stock-error");
  const estimate = panel.querySelector("#estimate");
  const number = new Intl.NumberFormat("en-US");
  const balance = (order, demand) => {
    if (order === demand) return "Exact match";
    return number.format(Math.abs(order - demand)) + (order > demand ? " left" : " short");
  };

  function calculate() {
    const invalid = [stores, weekly, weeks].find(field => !field.validity.valid);
    message.hidden = !invalid;
    estimate.hidden = Boolean(invalid);
    if (invalid) {
      message.textContent = invalid === weekly
        ? "Enter weekly sales from 0 to 100,000, with up to two decimal places."
        : "Enter a whole number from 1 to " + number.format(invalid.max) + " for " + invalid.id + ".";
      return;
    }
    message.textContent = "";
    // Use hundredths before rounding up so 100 stores × 0.07 stays at 7.
    const rate = Math.round(weekly.valueAsNumber * 100);
    const demand = Math.ceil(stores.valueAsNumber * rate * weeks.valueAsNumber / 100);
    panel.querySelector("#demand").textContent = number.format(demand) + (demand === 1 ? " set" : " sets");
    panel.querySelector("#trial").textContent = balance(1000, demand);
    panel.querySelector("#standard").textContent = balance(2000, demand);
  }

  fields.addEventListener("input", calculate);
  reset.addEventListener("click", () => {
    for (const field of [stores, weekly, weeks]) field.value = field.defaultValue;
    calculate();
  });
  fields.hidden = reset.hidden = false;
  calculate();
})();
