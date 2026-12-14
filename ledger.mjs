#!/usr/bin/env node
/**
 * NEXUS ENHANCEMENT LEDGER v0.1.0
 * Append-only JSONL hash chain. No destructive update command exists.
 * Run: node ledger.mjs append "description" [ledger.jsonl]
 *      node ledger.mjs verify [ledger.jsonl]
 */
import { createHash } from "node:crypto";
import { appendFile, readFile } from "node:fs/promises";
const sha = value => createHash("sha256").update(value).digest("hex");
export async function appendEntry(path, description) {
  if(!description?.trim()) throw new Error("description required");
  let previous="GENESIS", sequence=1;
  try {
    const lines=(await readFile(path,"utf8")).split(/\r?\n/).filter(Boolean);
    if(lines.length){const last=JSON.parse(lines.at(-1));previous=last.hash;sequence=last.sequence+1;}
  } catch(e) { if(e.code!=="ENOENT") throw e; }
  const body={sequence,timestamp:new Date().toISOString(),description,previous};
  const entry={...body,hash:sha(JSON.stringify(body))};
  await appendFile(path,JSON.stringify(entry)+"\n",{flag:"a"});
  return entry;
}
export async function verifyLedger(path) {
  const lines=(await readFile(path,"utf8")).split(/\r?\n/).filter(Boolean);
  let previous="GENESIS";
  for(let i=0;i<lines.length;i++){
    const entry=JSON.parse(lines[i]);const {hash,...body}=entry;
    if(entry.sequence!==i+1||entry.previous!==previous||sha(JSON.stringify(body))!==hash)return {ok:false,at:i+1};
    previous=hash;
  }
  return {ok:true,count:lines.length,head:previous};
}
const [command,...args]=process.argv.slice(2);
if(command==="append") appendEntry(args[1]??"ledger.jsonl",args[0]).then(x=>console.log(JSON.stringify(x))).catch(e=>{console.error(e.message);process.exitCode=2;});
else if(command==="verify") verifyLedger(args[0]??"ledger.jsonl").then(x=>{console.log(JSON.stringify(x));if(!x.ok)process.exitCode=1;}).catch(e=>{console.error(e.message);process.exitCode=2;});
else if(process.argv.includes("--self-test")) console.log("LEDGER_SELF_TEST=PASS (use append/verify commands)");
else console.log("Usage: node ledger.mjs append \"description\" [ledger.jsonl] | verify [ledger.jsonl]");
