import {projects,schedule,product,interest,packing,findings} from './model.mjs'
const main=document.querySelector('main')
const el=(tag,text='',cls='')=>{
  const node=document.createElement(tag)
  node.textContent=text
  node.className=cls
  return node
}
const box=(cls,...children)=>{const node=el('div','',cls);node.append(...children);return node}
const row=(...nodes)=>box('row',...nodes)
const tools=(...nodes)=>box('tools',...nodes)
const link=(label,url)=>{const a=el('a',label);a.href=url;return a}
const button=(label,fn,secondary=false)=>{
  const b=el('button',label,secondary?'secondary':'')
  b.type='button'
  b.onclick=fn
  return b
}
const field=(label,value='',type='text')=>{
  const input=el('input')
  input.type=type
  input.value=value
  input.placeholder=label
  input.setAttribute('aria-label',label)
  input.required=true
  if(type==='number'){input.min=1;input.max=1000000}
  else input.maxLength=75
  return input
}
const pick=(label,options)=>{
  const s=el('select')
  s.setAttribute('aria-label',label)
  for(const option of options)s.add(new Option(option,option))
  return s
}
const form=(label,inputs,fn)=>{
  const f=el('form')
  f.append(...inputs,el('button',label))
  f.onsubmit=e=>{
    e.preventDefault()
    if(inputs.every(i=>i.value.trim()))fn(...inputs.map(i=>i.value.trim()))
  }
  return f
}
const rupees=n=>'₹'+n.toLocaleString('en-IN',{maximumFractionDigits:2})
const time=t=>typeof t==='string'?t:Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
function openDemo(){
  const project=projects.find(p=>p[0]===location.hash.slice(1))
  const head=el('header')
  main.replaceChildren(head)
  if(!project || project[0]==='founderlink'){
    document.title='Interactive projects · Suresh Cheemala'
    head.append(el('small','Suresh Cheemala / Project gallery'),el('h1','Try the projects'),el('p','Explore the decisions behind each project with a short, hands-on example.'))
    const grid=box('grid')
    projects.forEach(([id,title,desc,type],i)=>{
      const card=link('',i?'#'+id:'../founderlink/')
      card.append(el('small',String(i+1).padStart(2,'0')+' / '+type),el('h2',title+' ↗'),el('p',desc))
      grid.append(card)
    })
    main.append(grid)
    return
  }
  const [id,title,desc,type,repo]=project
  document.title=title+' · Suresh Cheemala'
  const links=tools(button('Reset demo',openDemo,true))
  const source=(label,path)=>links.append(link(label,'https://github.com/Sureshcheemala/'+path))
  if(repo)source('View source ↗',repo)
  if(id==='people')source('Express API ↗','person-api')
  head.append(el('small',type+' / Sample data'),el('h1',title),el('p',desc),links)
  const app=el('article'), result=el('div')
  result.setAttribute('aria-live','polite')
  main.append(app)
  if(id==='brand'){
    const draft=el('textarea')
    draft.setAttribute('aria-label','Launch draft')
    draft.value='Hi guys! Our new plan includes guaranteed 99.5% uptime. Get 20% off today.'
    function review(){
      result.replaceChildren()
      for(const [pattern,rule,change] of findings){
        const match=draft.value.match(pattern)
        if(match)result.append(row(box('',el('b',rule),el('p',match[0]+' → '+change)),button('Accept edit',()=>{
          draft.value=draft.value.replace(pattern,change)
          review()
        })))
      }
      if(!result.children.length)result.append(el('p','No sample rules matched. A human reviewer still needs to check the facts.'))
    }
    draft.oninput=review
    app.append(el('h2','Launch email'),el('p','Four example rules run locally as you type. Accept each change separately.'),draft,result)
    review()
  }else if(id==='offline'){
    const slider=field('Restart time',840,'range')
    slider.min=840;slider.max=990;slider.step=15;slider.value=840
    function plan(){
      result.replaceChildren(el('h2','Resume at '+time(+slider.value)),el('p','Fixed meeting 15:00–15:30 · Finish by 17:00'))
      schedule(+slider.value).forEach(([task,at])=>result.append(row(task,el('strong',time(at)))))
    }
    slider.oninput=plan
    slider.style.width='100%'
    app.append(el('p','Drag to delay the start. Higher priority work gets the first uninterrupted slot.'),slider,result)
    plan()
  }else if(['people','terms','tasks','expenses'].includes(id)){
    const [label,detail,records]={
      people:['Name','Age',[['Asha',29],['Nikhil',34]]],
      terms:['Term','Meaning',[['Cardiology','Study of the heart'],['Dermatology','Study of the skin'],['Neurology','Study of the nervous system']]],
      tasks:['Task','Priority',[['Plan release','High'],['Review notes','Normal']]],
      expenses:['Category','Amount in rupees',[['Food',350],['Travel',700],['Food',125],['Books',400]]]
    }[id]
    const first=field(label),second=id==='tasks'?pick(detail,['High','Normal','Low']):field(detail,'',id==='terms'?'text':'number')
    if(id==='people')second.max=120
    const search=field('Filter by '+label.toLowerCase())
    const status=el('output')
    let editing=null,next=1
    records.forEach(r=>r.push(next++))
    const editor=form('Save',[first,second],(name,value)=>{
      const record=editing||['','',next++]
      record[0]=name;record[1]=second.type==='number'?Number(value):value
      if(!editing)records.push(record)
      status.textContent=id==='people'?(editing?'PUT /person/'+record[2]:'POST /person'):'Saved '+name
      editing=null;editor.reset();search.value='';render()
    })
    function render(){
      const filtered=records.filter(([name])=>name.toLowerCase().includes(search.value.toLowerCase()))
      result.replaceChildren()
      if(id==='expenses'){
        const totals=new Map()
        const total=filtered.reduce((sum,[cat,n])=>{totals.set(cat,(totals.get(cat)||0)+n);return sum+n},0)
        result.append(el('h2',rupees(total)+' spent'))
        for(const [cat,n] of totals){
          const bar=el('meter');bar.max=total;bar.value=n;bar.setAttribute('aria-label',cat)
          result.append(cat+' · '+rupees(n),bar)
        }
      }
      if(id==='tasks')result.append(el('h3',records.filter(r=>r[3]).length+' of '+records.length+' complete'))
      if(!filtered.length)result.append(el('p','No matching entries.'))
      for(const record of filtered){
        const [name,value,key,done]=record
        const actions=tools()
        if(id==='tasks')actions.append(button(done?'Reopen':'Complete',()=>{record[3]=!done;render()}))
        actions.append(button('Edit',()=>{editing=record;first.value=name;second.value=value;first.focus()},true),
          button('Remove',()=>{
            records.splice(records.indexOf(record),1)
            if(record===editing){editing=null;editor.reset()}
            status.textContent=id==='people'?'DELETE /person/'+key:'Removed '+name
            render()
          },true))
        result.append(row(box('',el(done?'s':'b',name),el('div',id==='expenses'?rupees(value):detail+' · '+value)),actions))
      }
    }
    search.oninput=render
    app.append(el('h3',label+' / '+detail),editor,status,tools(search),result)
    render()
  }else if(id==='api'){
    const method=pick('Method',['GET','PUT','DELETE','POST'])
    const name=field('Product name','Canvas tote')
    let current={id:1,name:'Notebook'}
    function send(){
      const [code,item]=product(method.value,current,name.value.trim())
      current=item
      result.replaceChildren(el('pre',method.value+' /products'+(method.value==='POST'?'':'/1')+'\nHTTP '+code+'\n'+(code===404?'Product missing':code===409?'Sample slot occupied':item?JSON.stringify(item,null,2):'No content')))
    }
    app.append(el('p','One sample product. Try PUT to rename it, DELETE to remove it and POST to recreate it.'),form('Send',[method,name],send),result)
    send()
  }else if(id==='pipeline'){
    const stages=['Initialize workspace','Clone repository','Run unit tests','Package application']
    let step=0,fail=true
    function run(){
      result.replaceChildren()
      stages.forEach((stage,i)=>result.append(row(stage,el('strong',i<step?'Passed':i===step?(step===2&&fail?'Failed':'Ready'):'Waiting'))))
      if(step===2&&fail)result.append(el('p','A fixture omitted the account name. Packaging is blocked.'),button('Fix fixture and retry',()=>{fail=false;step++;run()}))
      else if(step<4)result.append(button('Run '+stages[step],()=>{step++;run()}))
      else result.append(el('h3','Build ready for review'))
    }
    app.append(el('p','The repository defines initialization and cloning. Tests and packaging illustrate how to extend the pipeline.'),result)
    run()
  }else if(id==='network'){
    const cases=[
      ['An old account remains active after an employee leaves.','Disable the account','Increase log retention'],
      ['Backup jobs ran successfully but recovery has never been verified.','Add more storage','Test a restore in isolation'],
      ['Everyone can edit a shared report. Only two reviewers need write access.','Restrict editing to reviewers','Rename the report']
    ]
    let i=0
    function quiz(){
      if(i===3){result.replaceChildren(el('h2','All three findings addressed.'));return}
      const [question,...answers]=cases[i],hint=el('p')
      result.replaceChildren(el('small','Finding '+(i+1)+' / 3'),el('h2',question),tools(...answers.map((text,j)=>button(text,()=>{
        if(j===i%2){i++;quiz()}else hint.textContent='That leaves the original risk unresolved. Try again.'
      }))),hint)
    }
    app.append(result);quiz()
  }else if(id==='orders'){
    const states=['Created','Paid','Shipped','Delivered','Cancelled']
    let step=0
    function show(){
      result.replaceChildren(el('h2','Order #104 · '+states[step]),row('2 notebooks × ₹120',el('strong','₹240')))
      if(step<3)result.append(button(['Simulate payment','Ship order','Confirm delivery'][step],()=>{step++;show()}))
      if(step<2)result.append(button('Cancel order',()=>{step=4;show()},true))
      if(step===2)result.append(el('p','Cancellation closes when the parcel ships.'))
      if(step===4)result.append(el('p','Stock returned to inventory.'))
    }
    app.append(result);show()
  }else if(id==='seats'){
    const taken=new Set(['A2','B4','C3']),selected=new Set()
    function draw(message=''){
      const map=box('seats')
      for(const letter of 'ABC')for(let i=1;i<=6;i++){
        const seat=letter+i
        const b=button(seat,()=>{if(selected.has(seat))selected.delete(seat);else selected.add(seat);draw()})
        b.disabled=taken.has(seat);b.setAttribute('aria-pressed',selected.has(seat));map.append(b)
      }
      const reserve=button('Confirm selection',()=>{
        selected.forEach(s=>taken.add(s));selected.clear();draw('Reservation simulated.')
      })
      const race=button('Simulate competing booking',()=>{
        const seat=[...selected][0];taken.add(seat);selected.delete(seat);draw(seat+' is no longer available. Review your selection.')
      },true)
      reserve.disabled=race.disabled=!selected.size
      result.replaceChildren(el('small','Screen · ₹180 per seat'),map,el('h3',selected.size+' selected · '+rupees(selected.size*180)),tools(reserve,race),el('strong',message))
    }
    app.append(result);draw()
  }else if(id==='interest'){
    const inputs=['Principal (₹)','Annual rate (%)','Years'].map((label,i)=>{
      const input=field(label,[10000,5,2][i],'number');input.min=0;input.step='any';return input
    })
    function calc(){
      if(inputs.some(i=>!i.validity.valid)){result.textContent='Enter valid non-negative numbers.';return}
      const [p,r,t]=inputs.map(i=>+i.value),value=interest(p,r,t)
      result.replaceChildren(row('Simple interest',el('strong',rupees(value))),row('Total',el('strong',rupees(p+value))))
    }
    for(const input of inputs){input.oninput=calc;const l=el('label',input.placeholder);l.append(input);app.append(l)}
    app.append(result);calc()
  }else if(id==='gluco'){
    function language(te){
      result.replaceChildren(el('h2',te?'నమూనా చరిత్ర':'Sample history'),row('12 Aug',te?'పూర్తయింది':'Completed'),row('09 Aug',te?'పూర్తయింది':'Completed'))
    }
    app.append(el('p','Language and history preview only. No health information is collected or assessed.'),tools(button('English',()=>language(false)),button('తెలుగు',()=>language(true))),result)
    language(false)
  }else if(id==='cuboid'){
    let rotated=false
    function draw(){
      const [w,h]=rotated?[2,4]:[4,2]
      const layer=box('bricks')
      layer.style.gridTemplateColumns='repeat('+Math.floor(12/w)+',1fr)'
      for(let i=0;i<packing(w,h)/3;i++)layer.append(el('i'))
      result.replaceChildren(el('h2',packing(w,h)+' bricks in three layers'),el('p','12 × 8 base · '+w+' × '+h+' bricks · one layer shown'),layer,button('Rotate 90°',()=>{rotated=!rotated;draw()}))
    }
    app.append(result);draw()
  }
}
window.addEventListener('hashchange',()=>{openDemo();window.scrollTo(0,0)})
openDemo()
