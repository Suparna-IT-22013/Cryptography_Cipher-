const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

let currentCipher = "mono";

const cipherInfo = {
  mono: {
    title: "MONOALPHABETIC CIPHER",
    type: "SUBSTITUTION",
    description: "Replaces each plaintext letter with a fixed substitute letter.",
    key: "QWERTYUIOPASDFGHJKLZXCVBNM",
    keyLabel: "SUBSTITUTION ALPHABET",
    keyHelp: "Enter 26 unique letters. Example: QWERTYUIOPASDFGHJKLZXCVBNM",
    sample: "HELLO WORLD"
  },

  playfair: {
    title: "PLAYFAIR CIPHER",
    type: "DIGRAPH SUBSTITUTION",
    description: "Encrypts letters in pairs using a 5×5 key square.",
    key: "MONARCHY",
    keyLabel: "KEYWORD",
    keyHelp: "Example: MONARCHY. I and J are treated as the same letter.",
    sample: "HIDE THE GOLD"
  },

  hill: {
    title: "HILL CIPHER",
    type: "MATRIX CIPHER",
    description: "Encrypts letter pairs using a 2×2 matrix and modulo 26 arithmetic.",
    key: "3,3,2,5",
    keyLabel: "2×2 MATRIX KEY",
    keyHelp: "Enter four numbers separated by commas. Example: 3,3,2,5",
    sample: "HELP"
  }
};

document.addEventListener("DOMContentLoaded", () => {
  selectCipher("mono", document.querySelector(".cipher-btn"));
});

function toggleNav() {
  document.getElementById("navbar").classList.toggle("show");
}

function showPage(pageId, btn) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active-page");
  });

  document.getElementById(pageId).classList.add("active-page");

  document.querySelectorAll(".nav-btn").forEach(button => {
    button.classList.remove("active");
  });

  if (btn) {
    btn.classList.add("active");
  }

  document.getElementById("navbar").classList.remove("show");
}

function showPageById(pageId) {
  const relatedButton = document.querySelector(`.nav-btn[data-page="${pageId}"]`);
  showPage(pageId, relatedButton);
}

function openCipher(cipherName) {
  showPageById("playground");

  const buttons = [...document.querySelectorAll(".cipher-btn")];

  const matchedButton = buttons.find(button =>
    button.textContent.toLowerCase().includes(cipherName)
  );

  selectCipher(cipherName, matchedButton);
}

function selectCipher(cipherName, btn) {
  currentCipher = cipherName;

  document.querySelectorAll(".cipher-btn").forEach(button => {
    button.classList.remove("active-cipher");
  });

  if (btn) {
    btn.classList.add("active-cipher");
  }

  const info = cipherInfo[cipherName];

  document.getElementById("cipherTitle").textContent = info.title;
  document.getElementById("cipherType").textContent = info.type;
  document.getElementById("cipherDescription").textContent = info.description;
  document.getElementById("keyInput").value = info.key;
  document.getElementById("keyLabel").textContent = info.keyLabel;
  document.getElementById("keyHelp").textContent = info.keyHelp;
  document.getElementById("messageInput").value = info.sample;

  runCipher();
}

function setMode(modeValue) {
  document.getElementById("mode").value = modeValue;

  document.getElementById("encryptBtn").classList.remove("active-mode");
  document.getElementById("decryptBtn").classList.remove("active-mode");

  if (modeValue === "encrypt") {
    document.getElementById("encryptBtn").classList.add("active-mode");
  } else {
    document.getElementById("decryptBtn").classList.add("active-mode");
  }

  runCipher();
}

function runCipher() {
  const message = document.getElementById("messageInput").value.toUpperCase();
  const key = document.getElementById("keyInput").value.toUpperCase();
  const mode = document.getElementById("mode").value;

  let result;

  try {
    if (currentCipher === "mono") {
      result = monoalphabeticCipher(message, key, mode);
    } else if (currentCipher === "playfair") {
      result = playfairCipher(message, key, mode);
    } else if (currentCipher === "hill") {
      result = hillCipher(message, key, mode);
    }

    document.getElementById("resultBox").classList.remove("error-text");
    document.getElementById("resultBox").textContent = result.output;
    document.getElementById("statusPill").textContent = "VALID KEY";

    updateTrace(result.trace);
    updateStats(message, result.output);
    updateKeyPreview();

  } catch (error) {
    document.getElementById("resultBox").classList.add("error-text");
    document.getElementById("resultBox").textContent = "ERROR: " + error.message;
    document.getElementById("statusPill").textContent = "KEY ERROR";

    updateTrace([]);
    updateStats(message, "");
    updateKeyPreview(true, error.message);
  }
}

function copyOutput() {
  const output = document.getElementById("resultBox").textContent;

  navigator.clipboard.writeText(output).then(() => {
    showToast("Copied to clipboard");
  }).catch(() => {
    showToast("Copy failed");
  });
}

function showToast(message) {
  const toast = document.getElementById("toast");

  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 1800);
}

function clearMessage() {
  document.getElementById("messageInput").value = "";
  runCipher();
}

function loadSample() {
  document.getElementById("messageInput").value = cipherInfo[currentCipher].sample;
  runCipher();
}

function resetKey() {
  document.getElementById("keyInput").value = cipherInfo[currentCipher].key;
  runCipher();
}

function swapInputOutput() {
  const output = document.getElementById("resultBox").textContent;

  if (output.startsWith("ERROR:")) {
    showToast("Cannot use error as input");
    return;
  }

  document.getElementById("messageInput").value = output;
  showToast("Output moved to input");

  runCipher();
}

function generateSmartKey() {
  if (currentCipher === "mono") {
    const letters = alphabet.split("");

    for (let i = letters.length - 1; i > 0; i--) {
      const randomIndex = Math.floor(Math.random() * (i + 1));

      [letters[i], letters[randomIndex]] = [letters[randomIndex], letters[i]];
    }

    document.getElementById("keyInput").value = letters.join("");
  }

  else if (currentCipher === "playfair") {
    const keys = ["SECURITY", "MONARCHY", "CRYPTO", "NETWORK", "FORTRESS"];

    document.getElementById("keyInput").value =
      keys[Math.floor(Math.random() * keys.length)];
  }

  else if (currentCipher === "hill") {
    const validKeys = ["3,3,2,5", "5,8,17,3", "7,8,11,11", "9,4,5,7"];

    document.getElementById("keyInput").value =
      validKeys[Math.floor(Math.random() * validKeys.length)];
  }

  runCipher();
}

function updateStats(message, output) {
  const cleaned = cleanText(message);

  const groups = currentCipher === "mono"
    ? cleaned.length
    : Math.ceil(cleaned.length / 2);

  document.getElementById("letterCount").textContent = `Letters: ${cleaned.length}`;
  document.getElementById("groupCount").textContent = `Groups: ${groups}`;
  document.getElementById("outputCount").textContent = `Output: ${cleanText(output).length}`;
}

function updateKeyPreview(hasError = false, errorMessage = "") {
  const box = document.getElementById("keyPreviewBox");
  box.innerHTML = "";

  if (hasError) {
    const error = document.createElement("p");
    error.className = "error-text";
    error.textContent = errorMessage;
    box.appendChild(error);
    return;
  }

  const key = document.getElementById("keyInput").value.toUpperCase();

  try {
    if (currentCipher === "mono") {
      const cleanedKey = cleanText(key);

      const map = document.createElement("div");
      map.className = "preview-map";

      for (let i = 0; i < alphabet.length; i++) {
        const cell = document.createElement("div");
        cell.className = "preview-cell";
        cell.textContent = `${alphabet[i]} → ${cleanedKey[i] || "?"}`;
        map.appendChild(cell);
      }

      box.appendChild(map);
    }

    else if (currentCipher === "playfair") {
      const square = createPlayfairSquare(key);

      const grid = document.createElement("div");
      grid.className = "playfair-square";

      square.flat().forEach(letter => {
        const cell = document.createElement("div");
        cell.className = "square-cell";
        cell.textContent = letter;
        grid.appendChild(cell);
      });

      box.appendChild(grid);
    }

    else if (currentCipher === "hill") {
      const matrix = parseHillKey(key);
      const det = determinant2x2(matrix);
      const inv = modularInverse(det);

      const grid = document.createElement("div");
      grid.className = "hill-matrix";

      matrix.flat().forEach(num => {
        const cell = document.createElement("div");
        cell.className = "matrix-cell";
        cell.textContent = num;
        grid.appendChild(cell);
      });

      const note = document.createElement("p");
      note.className = "matrix-note";

      if (inv === null) {
        note.textContent =
          `Determinant = ${det}. This matrix is not invertible modulo 26. Decryption will not work.`;
      } else {
        note.textContent =
          `Determinant = ${det}. Modular inverse = ${inv}. This matrix is valid for encryption and decryption.`;
      }

      box.appendChild(grid);
      box.appendChild(note);
    }
  } catch (error) {
    const message = document.createElement("p");
    message.className = "error-text";
    message.textContent = error.message;
    box.appendChild(message);
  }
}

/* HELPER FUNCTIONS */

function cleanText(text) {
  return text.toUpperCase().replace(/[^A-Z]/g, "");
}

function mod(n, m) {
  return ((n % m) + m) % m;
}

function updateTrace(trace) {
  const table = document.getElementById("traceTable");
  table.innerHTML = "";

  if (trace.length === 0) {
    const row = document.createElement("tr");

    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.textContent = "No trace available.";

    row.appendChild(cell);
    table.appendChild(row);

    return;
  }

  trace.forEach(rowData => {
    const row = document.createElement("tr");

    const stepCell = document.createElement("td");
    stepCell.textContent = rowData.step;

    const inputCell = document.createElement("td");
    inputCell.textContent = rowData.input;

    const ruleCell = document.createElement("td");
    ruleCell.textContent = rowData.rule;

    const outputCell = document.createElement("td");
    outputCell.textContent = rowData.output;

    row.appendChild(stepCell);
    row.appendChild(inputCell);
    row.appendChild(ruleCell);
    row.appendChild(outputCell);

    table.appendChild(row);
  });
}

/* MONOALPHABETIC CIPHER */

function monoalphabeticCipher(message, key, mode) {
  key = cleanText(key);

  if (key.length !== 26) {
    throw new Error("Monoalphabetic key must contain exactly 26 letters.");
  }

  if (new Set(key).size !== 26) {
    throw new Error("Monoalphabetic key must not contain repeated letters.");
  }

  let output = "";
  let trace = [];

  for (let i = 0; i < message.length; i++) {
    let char = message[i];

    if (!alphabet.includes(char)) {
      output += char;

      trace.push({
        step: i + 1,
        input: char,
        rule: "Non-letter kept same",
        output: char
      });

      continue;
    }

    let resultChar;

    if (mode === "encrypt") {
      let index = alphabet.indexOf(char);
      resultChar = key[index];

      trace.push({
        step: i + 1,
        input: char,
        rule: `${char} maps to ${resultChar}`,
        output: resultChar
      });

    } else {
      let index = key.indexOf(char);
      resultChar = alphabet[index];

      trace.push({
        step: i + 1,
        input: char,
        rule: `${char} reverse maps to ${resultChar}`,
        output: resultChar
      });
    }

    output += resultChar;
  }

  return { output, trace };
}

/* PLAYFAIR CIPHER */

function createPlayfairSquare(key) {
  key = cleanText(key).replace(/J/g, "I");

  let used = "";
  let squareLetters = "";

  for (let char of key + "ABCDEFGHIKLMNOPQRSTUVWXYZ") {
    if (!used.includes(char)) {
      used += char;
      squareLetters += char;
    }
  }

  let square = [];

  for (let i = 0; i < 5; i++) {
    square.push(squareLetters.slice(i * 5, i * 5 + 5).split(""));
  }

  return square;
}

function findPosition(square, char) {
  if (char === "J") {
    char = "I";
  }

  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 5; col++) {
      if (square[row][col] === char) {
        return { row, col };
      }
    }
  }

  return null;
}

function preparePlayfairText(text) {
  text = cleanText(text).replace(/J/g, "I");

  let pairs = [];

  for (let i = 0; i < text.length; i++) {
    let first = text[i];
    let second = text[i + 1];

    if (!second) {
      pairs.push(first + "X");
    } else if (first === second) {
      pairs.push(first + "X");
    } else {
      pairs.push(first + second);
      i++;
    }
  }

  return pairs;
}

function playfairCipher(message, key, mode) {
  const square = createPlayfairSquare(key);

  let pairs;

  if (mode === "encrypt") {
    pairs = preparePlayfairText(message);
  } else {
    const text = cleanText(message).replace(/J/g, "I");
    pairs = [];

    for (let i = 0; i < text.length; i += 2) {
      pairs.push(text[i] + (text[i + 1] || "X"));
    }
  }

  let output = "";
  let trace = [];

  pairs.forEach((pair, index) => {
    let a = pair[0];
    let b = pair[1];

    let posA = findPosition(square, a);
    let posB = findPosition(square, b);

    let outA;
    let outB;
    let rule;

    if (posA.row === posB.row) {
      rule = "Same row";

      if (mode === "encrypt") {
        outA = square[posA.row][mod(posA.col + 1, 5)];
        outB = square[posB.row][mod(posB.col + 1, 5)];
      } else {
        outA = square[posA.row][mod(posA.col - 1, 5)];
        outB = square[posB.row][mod(posB.col - 1, 5)];
      }

    } else if (posA.col === posB.col) {
      rule = "Same column";

      if (mode === "encrypt") {
        outA = square[mod(posA.row + 1, 5)][posA.col];
        outB = square[mod(posB.row + 1, 5)][posB.col];
      } else {
        outA = square[mod(posA.row - 1, 5)][posA.col];
        outB = square[mod(posB.row - 1, 5)][posB.col];
      }

    } else {
      rule = "Rectangle rule";
      outA = square[posA.row][posB.col];
      outB = square[posB.row][posA.col];
    }

    let pairOutput = outA + outB;
    output += pairOutput;

    trace.push({
      step: index + 1,
      input: pair,
      rule: rule,
      output: pairOutput
    });
  });

  return { output, trace };
}

/* HILL CIPHER */

function parseHillKey(key) {
  const numbers = key.split(",").map(num => parseInt(num.trim()));

  if (numbers.length !== 4 || numbers.some(isNaN)) {
    throw new Error("Hill key must be four numbers. Example: 3,3,2,5");
  }

  return [
    [mod(numbers[0], 26), mod(numbers[1], 26)],
    [mod(numbers[2], 26), mod(numbers[3], 26)]
  ];
}

function determinant2x2(matrix) {
  return mod(
    matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0],
    26
  );
}

function modularInverse(number) {
  number = mod(number, 26);

  for (let i = 1; i < 26; i++) {
    if (mod(number * i, 26) === 1) {
      return i;
    }
  }

  return null;
}

function inverseHillMatrix(matrix) {
  const det = determinant2x2(matrix);
  const detInverse = modularInverse(det);

  if (detInverse === null) {
    throw new Error("This Hill matrix is not invertible modulo 26.");
  }

  return [
    [
      mod(detInverse * matrix[1][1], 26),
      mod(-detInverse * matrix[0][1], 26)
    ],
    [
      mod(-detInverse * matrix[1][0], 26),
      mod(detInverse * matrix[0][0], 26)
    ]
  ];
}

function hillCipher(message, key, mode) {
  let matrix = parseHillKey(key);

  if (mode === "decrypt") {
    matrix = inverseHillMatrix(matrix);
  }

  let text = cleanText(message);

  if (text.length % 2 !== 0) {
    text += "X";
  }

  let output = "";
  let trace = [];

  for (let i = 0; i < text.length; i += 2) {
    let first = alphabet.indexOf(text[i]);
    let second = alphabet.indexOf(text[i + 1]);

    let result1 = mod(matrix[0][0] * first + matrix[0][1] * second, 26);
    let result2 = mod(matrix[1][0] * first + matrix[1][1] * second, 26);

    let outPair = alphabet[result1] + alphabet[result2];
    output += outPair;

    trace.push({
      step: i / 2 + 1,
      input: text[i] + text[i + 1],
      rule: `Matrix [[${matrix[0]}], [${matrix[1]}]] × [${first}, ${second}] mod 26`,
      output: outPair
    });
  }

  return { output, trace };
}