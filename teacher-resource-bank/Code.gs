/** Smart Resource Hub — Google Apps Script backend
 * 1. Create a Google Sheet with a tab named Resources.
 * 2. Paste this code in Extensions > Apps Script.
 * 3. Deploy as a Web app: Execute as Me; access Anyone.
 * 4. Paste the deployed Web App URL into API_URL in index.html.
 * Public access is intentionally open for this first version.
 */
const SHEET_NAME = 'Resources';
const HEADERS = ['id','name','url','level','classNumber','topic','description','author','createdAt'];
function sheet_(){
  const ss=SpreadsheetApp.getActiveSpreadsheet();
  let sh=ss.getSheetByName(SHEET_NAME);
  if(!sh) sh=ss.insertSheet(SHEET_NAME);
  if(sh.getLastRow()===0) sh.appendRow(HEADERS);
  return sh;
}
function doGet(e){ return output_({success:true,message:'Smart Resource Hub API is ready. Use POST for list/add.'}); }
function doPost(e){
  try {
    const payload=JSON.parse((e.postData&&e.postData.contents)||'{}');
    if(payload.action==='list') return output_({success:true,resources:list_()});
    if(payload.action==='add') return output_(add_(payload));
    return output_({success:false,error:'Unknown action'});
  } catch(err){ return output_({success:false,error:String(err.message||err)}); }
}
function list_(){
  const sh=sheet_(); const values=sh.getDataRange().getValues();
  if(values.length<2) return [];
  const headers=values[0].map(String);
  return values.slice(1).filter(r=>r.some(v=>v!==''&&v!==null)).map(r=>{
    const o={}; headers.forEach((h,i)=>o[h]=r[i] instanceof Date?r[i].toISOString():r[i]);
    o.classNumber=Number(o.classNumber); return o;
  });
}
function add_(p){
  const required=['name','url','level','classNumber','topic','description','author'];
  for(const k of required) if(p[k]===undefined||String(p[k]).trim()==='') throw new Error('Missing required field: '+k);
  const url=String(p.url).trim();
  if(!/^https?:\/\//i.test(url)) throw new Error('URL must start with http:// or https://');
  if(!['A1','A2','B1','B2','C1'].includes(String(p.level))) throw new Error('Invalid level');
  const classNumber=Number(p.classNumber); if(!Number.isInteger(classNumber)||classNumber<1||classNumber>200) throw new Error('Invalid class number');
  const sh=sheet_(); const lock=LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const all=list_();
    const duplicate=all.some(r=>String(r.url).toLowerCase()===url.toLowerCase()&&String(r.level)===String(p.level)&&Number(r.classNumber)===classNumber);
    if(duplicate) throw new Error('A similar resource already exists for this level and class.');
    const id=Utilities.getUuid(); const createdAt=new Date().toISOString();
    sh.appendRow([id,String(p.name).trim(),url,String(p.level),classNumber,String(p.topic).trim(),String(p.description).trim(),String(p.author).trim(),createdAt]);
    return {success:true,id,createdAt};
  } finally {lock.releaseLock();}
}
function output_(obj){ return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
