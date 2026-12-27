import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validate} from './src/validate.js';
const {nodes,connections}=JSON.parse(readFileSync('StudentFeedback.json','utf8'));
const node=name=>nodes.find(n=>n.name===name);
const execute=(name,json)=>new Function('$input',node(name).parameters.jsCode)({first:()=>({json})})[0].json;
const sample={studentName:'  Sam ',email:'sam@example.org',courseName:'React',rating:'2',feedback:'More examples please.'};
test('Reject each missing field in React and n8n',()=>{
 for(const key of Object.keys(sample)){
  const body={...sample,[key]:'  '};
  assert.ok(validate(body).errors[key]);
  assert.equal(execute('Validate fields',{body}).valid,false);
 }
});
test('Reject malformed input',()=>{
 for(const rating of [0,6,'2.5',true,['5'],null,'3abc'])
  assert.equal(validate({...sample,rating}).valid,false);
 for(const email of ['sam','sam@host','a@b.co,c@d.co'])
  assert.equal(validate({...sample,email}).valid,false);
 assert.equal(validate({...sample,feedback:'x'.repeat(1501)}).valid,false);
});
test('Check workflow branches and saved columns',()=>{
 const condition=node('Rating 2 or less?').parameters.conditions.conditions[0];
 assert.equal(condition.operator.operation,'lte');
 for(let i=1;i<=5;i++){
  const data=execute('Validate fields',{body:{...sample,rating:String(i)}});
  assert.equal(data.studentName,'Sam');
  assert.equal(data.rating,i);
  const branch=connections['Rating 2 or less?'].main[i<=condition.rightValue?0:1][0].node;
  const row=execute(branch,data);
  assert.equal(row.status,i<=2?'Needs follow-up':'Received');
  assert.equal(Object.keys(row).join(','),readFileSync('Feedback.csv','utf8').trim());
 }
});
