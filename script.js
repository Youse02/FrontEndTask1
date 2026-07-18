(function(){
  const displayEl = document.getElementById('display');
  const historyEl = document.getElementById('history');

  let current = "0";
  let previous = null;
  let operator = null;
  let resetOnNextInput = false;
  let isError = false;

  const MAX_DIGITS = 12;

  function formatNumber(numStr){
    if (numStr === "Error") return numStr;
    let negative = numStr.startsWith('-');
    if (negative) numStr = numStr.slice(1);
    let [intPart, decPart] = numStr.split('.');
    intPart = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    let result = intPart + (decPart !== undefined ? '.' + decPart : '');
    return (negative ? '-' : '') + result;
  }

  function updateDisplay(pulse){
    displayEl.classList.toggle('error', isError);
    displayEl.textContent = isError ? "Error" : formatNumber(current);
    if (previous !== null && operator && !isError){
      historyEl.textContent = formatNumber(previous) + " " + operator;
    } else {
      historyEl.textContent = "\u00A0";
    }
    if (pulse){
      displayEl.classList.remove('pulse');
      void displayEl.offsetWidth;
      displayEl.classList.add('pulse');
    }
    document.querySelectorAll('.key-op').forEach(btn=>{
      btn.classList.toggle('active', btn.dataset.op === operator);
    });
  }

  function inputDigit(d){
    if (isError) clearAll();
    if (resetOnNextInput){
      current = "0";
      resetOnNextInput = false;
    }
    if (current.replace('-','').replace('.','').length >= MAX_DIGITS) return;
    current = (current === "0") ? d : current + d;
    updateDisplay(false);
  }

  function inputDecimal(){
    if (isError) clearAll();
    if (resetOnNextInput){
      current = "0";
      resetOnNextInput = false;
    }
    if (!current.includes('.')) current += '.';
    updateDisplay(false);
  }

  function chooseOperator(op){
    if (isError) return;
    if (operator && !resetOnNextInput){
      compute();
    }
    previous = current;
    operator = op;
    resetOnNextInput = true;
    updateDisplay(false);
  }

  function compute(){
    if (operator === null || previous === null) return;
    const a = parseFloat(previous);
    const b = parseFloat(current);
    let result;
    switch(operator){
      case '+': result = a + b; break;
      case '−': result = a - b; break;
      case '×': result = a * b; break;
      case '÷':
        if (b === 0){
          isError = true;
          current = "Error";
          operator = null;
          previous = null;
          updateDisplay(true);
          resetOnNextInput = true;
          return;
        }
        result = a / b;
        break;
      default: return;
    }
    result = Math.round((result + Number.EPSILON) * 1e10) / 1e10;
    current = String(result);
    if (current.replace('-','').replace('.','').length > MAX_DIGITS){
      current = parseFloat(result.toPrecision(MAX_DIGITS)).toString();
    }
    operator = null;
    previous = null;
    resetOnNextInput = true;
    updateDisplay(true);
  }

  function percent(){
    if (isError) return;
    current = String(parseFloat(current) / 100);
    updateDisplay(false);
  }

  function deleteLast(){
    if (isError){ clearAll(); return; }
    if (resetOnNextInput) return;
    current = current.length > 1 ? current.slice(0, -1) : "0";
    updateDisplay(false);
  }

  function clearAll(){
    current = "0";
    previous = null;
    operator = null;
    resetOnNextInput = false;
    isError = false;
    updateDisplay(false);
  }

  document.querySelectorAll('.key').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      if (btn.dataset.num !== undefined) inputDigit(btn.dataset.num);
      else if (btn.dataset.op !== undefined) chooseOperator(btn.dataset.op);
      else if (btn.dataset.action === 'decimal') inputDecimal();
      else if (btn.dataset.action === 'clear') clearAll();
      else if (btn.dataset.action === 'delete') deleteLast();
      else if (btn.dataset.action === 'percent') percent();
      else if (btn.dataset.action === 'equals') compute();
    });
  });

  const keyMap = {
    '+': '+', '-': '−', '*': '×', '/': '÷',
  };

  window.addEventListener('keydown', (e)=>{
    if (e.key >= '0' && e.key <= '9'){ inputDigit(e.key); return; }
    if (e.key === '.'){ inputDecimal(); return; }
    if (keyMap[e.key]){ chooseOperator(keyMap[e.key]); return; }
    if (e.key === 'Enter' || e.key === '='){ e.preventDefault(); compute(); return; }
    if (e.key === 'Backspace'){ deleteLast(); return; }
    if (e.key === 'Escape'){ clearAll(); return; }
    if (e.key === '%'){ percent(); return; }
  });

  updateDisplay(false);
})();
