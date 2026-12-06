/**
 * loop-practice.js
 * Standalone console demonstration of a do...while loop for the
 * Jeff Buckley Tribute & Archive Collective.
 *
 * Run with Node.js: node loop-practice.js
 */

const sampleReleases = [
  { title: "Grace (1994) 180g Archival Vinyl LP", price: 6800 },
  { title: "Live at Sin-e (Legacy Edition) Set", price: 3400 },
  { title: "Grace Full-Album Hi-Fi Listening Room", price: 1800 }
];

/**
 * Prints every item in a non-empty array using a do...while loop.
 * Why an empty array needs a guard:
 * Unlike `for` or `while`, a `do...while` loop checks its exit condition
 * AFTER executing the loop body. If the input array is empty (length === 0),
 * an unguarded `do...while` would still run iteration 0, reading `items[0]`
 * (undefined) and crashing when accessing `items[0].title` or `items[0].price`.
 */
function listSampleArchiveItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    console.log("Guard triggered: sample array is empty, skipping do...while loop.");
    return 0;
  }

  let index = 0;
  let runningTotal = 0;

  do {
    const currentItem = items[index];
    runningTotal += currentItem.price;
    console.log(
      `${index + 1}. ${currentItem.title} — PKR ${currentItem.price.toFixed(2)}`
    );
    index += 1;
  } while (index < items.length);

  console.log(`Combined sample total: PKR ${runningTotal.toFixed(2)}`);
  return runningTotal;
}

console.log("--- Non-empty array run ---");
listSampleArchiveItems(sampleReleases);

console.log("\n--- Empty array guard check ---");
listSampleArchiveItems([]);
