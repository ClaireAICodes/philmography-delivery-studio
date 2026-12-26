const assert=require("assert");
const {slugify,yyyymmdd,fileNames,presetById,estimateMB,daysBetween,turnaroundText,deliveryMessage,checklistProgress,exportRecipe,CHECKLIST}=require("./app.js");

assert.strictEqual(slugify("Haji Lane"),"HajiLane");
assert.strictEqual(slugify("  aisha  tan "), "AishaTan");
assert.strictEqual(slugify(""),"Shoot");
assert.strictEqual(slugify("Café Batavia"),"CafeBatavia");
assert.strictEqual(yyyymmdd("2026-12-26"),"20261226");
assert.strictEqual(yyyymmdd(""),"");

let n=fileNames({client:"Aisha",location:"Haji Lane, Kampong Glam",shootDate:"2026-12-26",count:20,pattern:"date-client-location",ext:".jpg"});
assert.strictEqual(n.length,20);
assert.strictEqual(n[0],"20261226_Aisha_HajiLane_001.jpg");
assert.strictEqual(n[19],"20261226_Aisha_HajiLane_020.jpg");
n=fileNames({client:"Aisha",location:"Haji Lane",count:150,pattern:"philmography-client",ext:".png"});
assert.strictEqual(n[149],"Philmography_Aisha_150.png");
assert.strictEqual(fileNames({client:"",location:"",count:0}).length,1);
assert.strictEqual(fileNames({client:"A",location:"B",count:5000}).length,999);

assert.strictEqual(presetById("ig-portrait").width,1080);
assert.strictEqual(presetById("nope").id,"ig-portrait");
assert.strictEqual(estimateMB(presetById("ig-portrait"),20),9);

assert.strictEqual(daysBetween("2026-12-26","2027-01-02"),7);
assert.strictEqual(daysBetween("","2027-01-02"),null);
assert.match(turnaroundText("2026-12-20","2026-12-25","2026-12-26").text,/passed 1 day ago/);
assert.match(turnaroundText("2026-12-20","2026-12-27","2026-12-26").text,/7-day turnaround/);
assert.match(turnaroundText("2026-12-20","2026-12-26","2026-12-26").text,/Due today/);

const d={client:"Aisha",type:"Portrait session",location:"Haji Lane",count:20,gallery:"https://example.com/g",expiry:"2027-01-25"};
for(const tone of ["friendly","professional","short"]){
  const m=deliveryMessage(tone,d);
  assert.ok(m.includes("Aisha")&&m.includes("https://example.com/g")&&m.includes("20"),tone);
}
assert.ok(deliveryMessage("friendly",{...d,gallery:""}).includes("[paste gallery link]"));

assert.deepStrictEqual(checklistProgress(CHECKLIST.map(()=>true)),{done:CHECKLIST.length,total:CHECKLIST.length,pct:100});
assert.strictEqual(checklistProgress([true,false]).done,1);
assert.match(exportRecipe(presetById("print"),10),/2400×3000/);
console.log("All Delivery Studio tests passed ✓");
