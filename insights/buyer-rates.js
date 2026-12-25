for (const tool of document.querySelectorAll('.rate-tool')) {
  const [first, second] = tool.querySelectorAll('input');
  const battery = tool.dataset.mode === 'battery';
  function update() {
    const a = first.valueAsNumber, b = second.valueAsNumber;
    const result = tool.querySelector('output');
    if (![a,b].every(Number.isFinite) || a < 0 || b < 0) {
      result.textContent = 'Enter two non-negative numbers.';
    } else if (battery) {
      result.textContent = !a ? 'Lights-off hours must be above zero.' :
        a === b ? 'Same runtime in both tests.' :
        Math.abs(a-b).toFixed(2) + ' hours ' + (b<a ? 'less' : 'more') +
        ' with lights on (' + (Math.abs(a-b)/a*100).toFixed(2) + '%).';
    } else {
      result.textContent = !b || a>b || ![a,b].every(Number.isSafeInteger) ?
        'Use whole units. Sales must be above zero and at least equal to returns.' :
        'Return rate: ' + (a/b*100).toFixed(2) + '%';
    }
  }
  tool.addEventListener('input', update);
  update();
}
