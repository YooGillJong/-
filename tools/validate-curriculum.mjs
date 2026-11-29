import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const date=process.argv[2];if(!/^\d{4}-\d{2}-\d{2}$/.test(date??''))throw Error('Pass the client-facing validation date YYYY-MM-DD');
const records=[];
for(const [configuration,backend] of [['Debug','warp'],['Debug','gpu'],['Release','warp']]) {
 for(let n=6;n<=15;n++) {
  const file=`build/${configuration}/course/reports/lesson${String(n).padStart(2,'0')}-${backend}.json`;
  const report=JSON.parse(readFileSync(file,'utf8'));
  assert.equal(report.lesson,n);assert.equal(report.passed,true);assert.equal(report.frames,64);assert.ok(report.checks>=6);
  assert.equal(report.width,1200);assert.equal(report.height,600);
  assert.equal(report.backend,backend==='warp'?'WARP':'hardware');
  if(n>=14)assert.ok(report.culled>0&&report.main_draws<10);
  if(n===15){assert.ok(report.gpu_samples>0&&Number.isFinite(report.gpu_ms));
   const csv=readFileSync(file.replace('.json','.csv'),'utf8').trim().split(/\r?\n/);
   assert.ok(csv[0].includes('gpu_frame')&&csv[0].includes('offscreen'));assert.equal(csv.length,65);
  }
  records.push({lesson:n,configuration,backend:report.backend,adapter:report.adapter,frames:report.frames,checks:report.checks,
   gpuSamples:report.gpu_samples,visible:report.visible,culled:report.culled,mainDraws:report.main_draws,shadowDraws:report.shadow_draws});
 }
}
mkdirSync('docs/validation',{recursive:true});
writeFileSync('docs/validation/dx11-curriculum.json',JSON.stringify({date,scope:'DX11 lessons 06-15',tests:'Debug and Release curriculum core + 10 WARP samples; 10 Debug hardware samples',records},null,2)+'\n');
console.log(`PASS: ${records.length} render reports, GPU timestamp samples, and CSV frame attribution.`);
