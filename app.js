/**
 * Перевірка результатів додавання у додатковому та зворотному коді (Таблиця 4).
 * 8-бітні числа: знаковий біт + 7 біт модуля.
 */

const BITS = 8;
const MASK = (1 << BITS) - 1; // 0xFF

// Формат з комою: "знак,магнітуда" (наприклад 1,0110001)
function formatWithComma(binStr) {
  if (binStr.length !== BITS) return binStr;
  return binStr.slice(0, 1) + ',' + binStr.slice(1);
}

// Десяткове -> 8-біт прямий код (знак + модуль, 7 біт модуля)
function decimalToDirect(n) {
  const sign = n < 0 ? 1 : 0;
  let mag = Math.abs(n);
  if (mag > 127) mag = 127;
  const magBits = mag.toString(2).padStart(7, '0').slice(-7);
  return (sign + magBits).padStart(BITS, '0').slice(-BITS);
}

// Прямий код -> десяткове
function directToDecimal(directStr) {
  const s = directStr.padStart(BITS, '0').slice(-BITS);
  const sign = s[0] === '1' ? -1 : 1;
  const mag = parseInt(s.slice(1), 2);
  return sign * mag;
}

// Прямий код -> зворотний код (інвертувати біти модуля для від'ємних)
function directToOnes(directStr) {
  const s = directStr.padStart(BITS, '0').slice(-BITS);
  if (s[0] === '0') return s;
  const sign = s[0];
  const mag = s.slice(1).split('').map(b => b === '1' ? '0' : '1').join('');
  return sign + mag;
}

// Зворотний код -> прямий
function onesToDirect(onesStr) {
  const s = onesStr.padStart(BITS, '0').slice(-BITS);
  if (s[0] === '0') return s;
  const sign = s[0];
  const mag = s.slice(1).split('').map(b => b === '1' ? '0' : '1').join('');
  return sign + mag;
}

// Прямий код -> додатковий код (для від'ємних: зворотний + 1)
function directToTwos(directStr) {
  const s = directStr.padStart(BITS, '0').slice(-BITS);
  if (s[0] === '0') return s;
  const ones = directToOnes(s);
  let num = parseInt(ones, 2) + 1;
  return (num & MASK).toString(2).padStart(BITS, '0');
}

// Додатковий код -> прямий (для від'ємних: інтерпретувати як signed і перевести в прямий)
function twosToDirect(twosStr) {
  const s = twosStr.padStart(BITS, '0').slice(-BITS);
  if (s[0] === '0') return s;
  let num = parseInt(s, 2);
  num = num - (1 << BITS);
  const sign = num < 0 ? 1 : 0;
  const mag = Math.abs(num);
  const magBits = mag.toString(2).padStart(7, '0').slice(-7);
  return (sign + magBits).padStart(BITS, '0').slice(-BITS);
}

// Зворотний код -> десяткове (для результату додавання у зворотному коді)
function onesToDecimal(onesStr) {
  const s = onesStr.padStart(BITS, '0').slice(-BITS);
  const n = parseInt(s, 2);
  return s[0] === '1' ? n - 255 : n;
}

// Додавання у додатковому коді (8-біт)
function addTwos(aTwos, bTwos) {
  const sum = (parseInt(aTwos, 2) + parseInt(bTwos, 2)) & MASK;
  return sum.toString(2).padStart(BITS, '0');
}

// Додавання у зворотному коді (end-around carry)
function addOnes(aOnes, bOnes) {
  let sum = parseInt(aOnes, 2) + parseInt(bOnes, 2);
  if (sum >= 1 << BITS) {
    sum = (sum & MASK) + 1;
  }
  return (sum & MASK).toString(2).padStart(BITS, '0');
}

function getTwosFromDecimal(n) {
  return directToTwos(decimalToDirect(n));
}

function getOnesFromDecimal(n) {
  return directToOnes(decimalToDirect(n));
}

function runCalculation() {
  const x = parseInt(document.getElementById('inputX').value, 10) || 0;
  const y = parseInt(document.getElementById('inputY').value, 10) || 0;
  const codeType = document.querySelector('input[name="codeType"]:checked').value;
  const operation = document.querySelector('input[name="operation"]:checked').value;

  const xDirect = decimalToDirect(x);
  const yDirect = decimalToDirect(y);
  const xOnes = directToOnes(xDirect);
  const yOnes = directToOnes(yDirect);
  const xTwos = directToTwos(xDirect);
  const yTwos = directToTwos(yDirect);

  document.getElementById('displayXDirect').textContent = formatWithComma(xDirect);
  document.getElementById('displayYDirect').textContent = formatWithComma(yDirect);
  document.getElementById('displayXInv').textContent = formatWithComma(xOnes);
  document.getElementById('displayYInv').textContent = formatWithComma(yOnes);
  document.getElementById('displayXTwos').textContent = formatWithComma(xTwos);
  document.getElementById('displayYTwos').textContent = formatWithComma(yTwos);

  // Операнди за таблицею: +X = |X|, -X = X (від'ємне), +Y = Y, -Y = -Y
  var aTwos, bTwos, aOnes, bOnes, opDesc;
  switch (operation) {
    case 'plus_plus':
      aTwos = getTwosFromDecimal(Math.abs(x)); bTwos = getTwosFromDecimal(Math.abs(y));
      aOnes = getOnesFromDecimal(Math.abs(x)); bOnes = getOnesFromDecimal(Math.abs(y));
      opDesc = '+X + (+Y)';
      break;
    case 'plus_minus':
      aTwos = getTwosFromDecimal(Math.abs(x)); bTwos = getTwosFromDecimal(-Math.abs(y));
      aOnes = getOnesFromDecimal(Math.abs(x)); bOnes = getOnesFromDecimal(-Math.abs(y));
      opDesc = '+X + (-Y)';
      break;
    case 'minus_minus':
      aTwos = getTwosFromDecimal(x); bTwos = getTwosFromDecimal(y);
      aOnes = getOnesFromDecimal(x); bOnes = getOnesFromDecimal(y);
      opDesc = '-X + (-Y)';
      break;
    case 'minus_plus':
      aTwos = getTwosFromDecimal(x); bTwos = getTwosFromDecimal(Math.abs(y));
      aOnes = getOnesFromDecimal(x); bOnes = getOnesFromDecimal(Math.abs(y));
      opDesc = '-X + (+Y)';
      break;
    default:
      return;
  }

  let resultTwos;
  const codeLabel = codeType === 'twos' ? 'додатковому' : 'зворотному';

  if (codeType === 'twos') {
    resultTwos = addTwos(aTwos, bTwos);
  } else {
    resultTwos = addOnes(aOnes, bOnes);
  }
  let resultDirect, resultDecimal;
  if (codeType === 'twos') {
    resultDirect = twosToDirect(resultTwos);
    resultDecimal = directToDecimal(resultDirect);
  } else {
    resultDirect = onesToDirect(resultTwos);
    resultDecimal = directToDecimal(resultDirect);
  }

  document.getElementById('resultDescription').textContent =
    'Результат ' + opDesc + ' (у ' + codeLabel + ' коді):';
  document.getElementById('resultTwos').textContent = formatWithComma(resultTwos);
  document.getElementById('resultDirect').textContent = formatWithComma(resultDirect);
  document.getElementById('resultDecimal').textContent =
    (resultDecimal >= 0 ? '+' : '') + resultDecimal;
}

document.getElementById('btnSetNumbers').addEventListener('click', runCalculation);
document.querySelectorAll('input[name="codeType"], input[name="operation"]').forEach(function(el) {
  el.addEventListener('change', runCalculation);
});

runCalculation();
