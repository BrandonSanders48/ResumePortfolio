// Run against a local portfolio server with Ollama configured:
// node scripts/check-ask.mjs http://127.0.0.1:3000
import assert from "node:assert/strict";

const endpoint = new URL("/api/ask", process.argv[2] || "http://127.0.0.1:3000");
async function ask(question, previous) {
  const response = await fetch(endpoint, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, previous }), signal: AbortSignal.timeout(150000),
  });
  assert.equal(response.status, 200);
  const messages = (await response.text()).trim().split("\n").map(line => JSON.parse(line));
  assert.equal(messages[0].type, "sources");
  assert.equal(messages.at(-1).type, "done", messages.at(-1).message);
  const sources = messages.filter(m => m.type === "sources").at(-1).sources;
  const text = messages.filter(m => m.type === "token").map(m => m.text).join("");
  console.log(question, text);
  const citations = [...text.matchAll(/\[(\d+)\]/g)].map(m => sources.find(s => s.id === Number(m[1])));
  assert.ok(citations.length && citations.every(Boolean), "Expected valid passage citations");
  return { text, citations };
}

const cism = await ask("Does Brandon hold CISM?");
assert.match(cism.text, /pursu|working toward|studying|preparing/i);
assert.doesNotMatch(cism.text, /(?:currently holds|has earned|is certified in) (?:the )?CISM/i);
assert.ok(cism.citations.some(s => /pursu.{0,25}CISM|CISM.{0,15}pursu/i.test(s.text)));

const question = "How much did the VMware migration save?";
const savings = await ask(question);
assert.match(savings.text, /licens/i);
assert.match(savings.text, /(?:no|not|don.t|isn.t|doesn.t|unavailable|unspecified|undisclosed|unknown).{0,80}(?:amount|figure|dollar|specif|quantif|provid|disclos|mention|document)|(?:amount|figure|dollar).{0,80}(?:not|isn.t|unavailable|unspecified|unknown)/i);
assert.doesNotMatch(savings.text, /\$\s*\d|\b\d[\d,.]*\s*(?:dollars|USD)\b/i);
const migration = savings.citations.find(s => s.path === "/projects/vmware-to-proxmox" && /licens/i.test(s.text));
assert.ok(migration, "Expected the migration case study as evidence");

const role = await ask("What was his role in that?", { question, path: migration.path, sectionId: migration.sectionId });
assert.match(role.text, /led|responsib|owned|managed|planned|oversaw|executed|carried out/i);
assert.match(role.text, /migrat|cutover|Proxmox/i);

const volunteer = await ask("What does he do on the ISC2 taskforce?");
assert.match(volunteer.text, /Code of Professional Conduct/i);
assert.ok(volunteer.citations.some(s => s.path === "/volunteer" && /Code of Professional Conduct/i.test(s.text)));
console.log("Recruiter answer checks passed.");
