const { chromium } = require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try {
 const page=await browser.newPage({viewport:{width:1400,height:1000}}); const errors=[]; page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>localStorage.setItem('noorcut_lang_v1','en'));
 await page.route('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.3.3',route=>route.fulfill({contentType:'text/javascript',headers:{'Access-Control-Allow-Origin':'*'},body:`
 export const env={backends:{onnx:{wasm:{}}}};
 export const AutoModel={from_pretrained:async(id)=>{const model=async()=>{await new Promise(r=>setTimeout(r,400));if(window.failBiRefNet && id.toLowerCase().includes('birefnet')) throw new Error('Simulated model failure');return id.toLowerCase().includes('birefnet') ? {logits:{dims:[1,1,2,2],data:new Float32Array([10,10,10,10])}} : {output:[{mul:()=>({to:()=>({})})}]};};model.dispose=async()=>{};return model;}};
 export const AutoProcessor={from_pretrained:async()=>async()=>({pixel_values:{}})};
 export const RawImage={fromURL:async url=>{const im=new Image();im.src=url;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const ctx=c.getContext('2d');ctx.drawImage(im,0,0);window.aiInputs??=[];window.aiInputs.push([...ctx.getImageData(0,0,1,1).data]);return {};},fromTensor:()=>({resize:async(w,h)=>({data:new Uint8Array(w*h).fill(255),channels:1})})};` }));
 await page.goto(process.env.APP_URL || 'http://127.0.0.1:3000');
 const files=await page.evaluate(async()=>{const out=[];for(const color of ['red','blue','green']){const c=document.createElement('canvas');c.width=64;c.height=48;const x=c.getContext('2d');x.fillStyle=color;x.fillRect(0,0,64,48);out.push(Array.from(new Uint8Array(await (await new Promise(r=>c.toBlob(r))).arrayBuffer())));}return out;});
 const file=(i,name)=>({name,mimeType:'image/png',buffer:Buffer.from(files[i])});
 await page.locator('main > section input[type=file]').setInputFiles(file(0,'red.png'));
 await page.getByRole('button',{name:'Re-Cutout',exact:false}).waitFor({timeout:15000});
 await page.locator('[data-testid=batch-studio] input[type=file]').setInputFiles([file(1,'blue.png'),file(2,'green.png')]);
 await page.getByRole('button',{name:'Start',exact:false}).click();
 await page.getByRole('button',{name:'Single',exact:false}).click();
 await page.getByRole('button',{name:'Batch',exact:false}).click();
 const running=page.getByRole('button',{name:'Processing',exact:false});
 await assert.doesNotReject(()=>running.waitFor()); assert.equal(await running.isDisabled(),true);
 await page.getByRole('button',{name:'Open in Studio',exact:false}).first().waitFor({timeout:15000});
 await page.waitForFunction(()=>window.aiInputs?.length===3);
 await page.getByRole('button',{name:'Open in Studio',exact:false}).first().click();
 await page.getByRole('button',{name:'Re-Cutout',exact:false}).click();
 await page.waitForFunction(()=>window.aiInputs?.length===4);
 const inputs=await page.evaluate(()=>window.aiInputs); assert.deepEqual(inputs.map(x=>x.slice(0,3)),[[255,0,0],[0,0,255],[0,128,0],[0,0,255]]);
 await page.getByRole('button',{name:'Re-Cutout',exact:false}).waitFor();
 await page.getByRole('button',{name:'Export',exact:true}).last().click();
 const download=page.waitForEvent('download'); await page.getByRole('button',{name:'Download',exact:false}).last().click(); assert.match((await download).suggestedFilename(),/blue/);

 // Cloud requests cannot begin without permission, including direct service calls.
 const denied = await page.evaluate(async()=>{try{await (await import('/src/services/aiBgEngine.ts')).removeBackgroundWithAI(new Blob([]),'cloud');return false;}catch(e){return /permission/.test(e.message);}});
 assert.equal(denied,true);
 await page.getByRole('button',{name:'BiRefNet Lite Local',exact:true}).click();
 await page.getByRole('button',{name:'ZeroGPU Cloud Ultra',exact:false}).click();
 await page.getByRole('dialog').waitFor();
 await page.getByRole('button',{name:'Keep processing locally'}).click();
 assert.equal(await page.getByRole('dialog').count(),0);
 await page.getByRole('button',{name:'BiRefNet Lite Local',exact:true}).click();
 await page.getByRole('button',{name:'ZeroGPU Cloud Ultra',exact:false}).click();
 await page.getByRole('button',{name:'Allow uploads for this session'}).click();
 await page.getByText('Cloud mode: photos are sent to Hugging Face.',{exact:true}).first().waitFor();
 await page.getByRole('button',{name:'ZeroGPU Cloud Ultra',exact:true}).click();
 await page.getByRole('button',{name:'BiRefNet Lite Local',exact:false}).last().click();

 // Export failures are visible instead of silently failing.
 await page.evaluate(()=>{window.originalToBlob=HTMLCanvasElement.prototype.toBlob;HTMLCanvasElement.prototype.toBlob=function(cb){cb(null);};});
 await page.getByRole('button',{name:'Download High-Res Image'}).click();
 await page.getByRole('alert').filter({hasText:'Export failed'}).waitFor();
 await page.evaluate(()=>{HTMLCanvasElement.prototype.toBlob=window.originalToBlob;});

 // Persist text, custom background, and the edited alpha mask across reload.
 await page.getByRole('button',{name:'Backdrop & Bokeh',exact:true}).click();
 await page.getByRole('button',{name:'Custom Photo',exact:true}).click();
 await page.locator('[data-testid=studio-editor] input[type=file]').last().setInputFiles(file(0,'background.png'));
 await page.getByRole('button',{name:'Text Behind',exact:true}).click();
 await page.getByRole('button',{name:'Add Text Layer',exact:true}).click();
 await page.getByRole('textbox',{name:'Text Content'}).fill('RESTORED PROJECT');
 await page.getByRole('button',{name:'Magic Brush',exact:true}).click();
 const canvas=page.locator('[data-testid=studio-editor] canvas').first(); await canvas.scrollIntoViewIfNeeded();
 const rect=await canvas.boundingBox();await page.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2);await page.mouse.down();await page.mouse.up();
 await page.getByRole('button',{name:'Save project',exact:true}).click();
 await page.getByText('Project saved on this device.',{exact:true}).waitFor();
 const saved=await page.evaluate(async()=>{const p=await (await import('/src/utils/projectStorage.ts')).loadProject();return {text:p.state.textLayers[0].text,bg:p.state.background.type,custom:!!p.state.background.customImageEl,center:p.cutout.maskCanvas.getContext('2d').getImageData(32,24,1,1).data[3]};});
 assert.deepEqual(saved,{text:'RESTORED PROJECT',bg:'image',custom:true,center:0});
 await page.reload();
 await page.getByRole('button',{name:'Resume saved project'}).click();
 await page.getByRole('button',{name:'Text Behind',exact:true}).click();
 assert.equal(await page.getByRole('textbox',{name:'Text Content'}).inputValue(),'RESTORED PROJECT');

 // Pausing holds subsequent images; cancelling wakes a paused queue safely.
 await page.getByRole('button',{name:'Bulk Batch',exact:false}).click();
 await page.locator('[data-testid=batch-studio] input[type=file]').setInputFiles([file(0,'one.png'),file(1,'two.png'),file(2,'three.png')]);
 await page.getByRole('button',{name:'Start Batch Processing'}).click();
 await page.getByRole('button',{name:'Pause',exact:true}).click();
 await page.waitForTimeout(750);
 assert.equal(await page.evaluate(()=>window.aiInputs?.length),1);
 await page.getByRole('button',{name:'Resume',exact:true}).click();
 await page.waitForFunction(()=>window.aiInputs?.length===2);
 await page.getByRole('button',{name:'Pause',exact:true}).click();
 await page.getByRole('button',{name:'Cancel batch',exact:true}).click();
 await page.getByRole('button',{name:'Start Batch Processing'}).waitFor();
 assert.equal(await page.getByRole('button',{name:'Start Batch Processing'}).isEnabled(),true);
 assert.equal(await page.evaluate(()=>window.aiInputs?.length),2);
 await page.getByRole('button',{name:'Start Batch Processing'}).click();
 await page.waitForFunction(()=>window.aiInputs?.length===4);
 await page.waitForTimeout(450);
 assert.equal(await page.getByRole('button',{name:'Open in Studio'}).count(),3);
 await page.route('https://esm.sh/@imgly/background-removal@1.5.5',route=>route.fulfill({contentType:'text/javascript',headers:{'Access-Control-Allow-Origin':'*'},body:'export async function removeBackground(blob){return blob;}'}));
 const fallback=await page.evaluate(async bytes=>{window.failBiRefNet=true; const service=await import('/src/services/aiBgEngine.ts');const result=await service.removeBackgroundWithAI(new Blob([new Uint8Array(bytes)],{type:'image/png'}),'birefnet');window.failBiRefNet=false;return {engine:result.engineUsed,from:result.fallbackFrom};},files[0]);
 assert.deepEqual(fallback,{engine:'imgly',from:'birefnet'});
 assert.deepEqual(errors,[]);
 console.log('PASS: import/export, correct reprocessing, persistent queue, cloud permission, export errors, project reload with text/custom background/edited mask, pause/resume/cancel.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
