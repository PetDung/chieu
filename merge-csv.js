const fs = require('fs');
const path = require('path');

const batchFiles = [
  'd:/petd/tuvung/vocab-german-batch1.csv',
  'd:/petd/tuvung/vocab-german-batch2.csv',
  'd:/petd/tuvung/vocab-german-batch3.csv',
  'd:/petd/tuvung/vocab-german-batch4.csv',
];

const seen = new Set();
const rows = [];

for (const f of batchFiles) {
  try {
    const content = fs.readFileSync(f, 'utf8');
    const lines = content.trim().split('\n');
    // skip header
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      // extract word (first column)
      const firstComma = line.indexOf(',');
      const word = firstComma >= 0 ? line.substring(0, firstComma) : line;
      if (word && !seen.has(word)) {
        seen.add(word);
        rows.push(line);
      }
    }
  } catch (e) {
    console.error('Error reading', f, e.message);
  }
}

// Write final file with BOM for Excel UTF-8 compatibility
const BOM = '\uFEFF';
const header = 'word,meaning,phonetic,example,tags';
const finalContent = BOM + header + '\n' + rows.join('\n');
fs.writeFileSync('d:/petd/tuvung/vocab-german.csv', finalContent, 'utf8');

console.log('Total unique words:', rows.length);
console.log('Batch breakdown:');
for (const f of batchFiles) {
  try {
    const lines = fs.readFileSync(f, 'utf8').trim().split('\n').length - 1;
    console.log(' ', path.basename(f), ':', lines, 'entries');
  } catch(e) {}
}
