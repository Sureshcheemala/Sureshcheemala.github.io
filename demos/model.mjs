export const projects = [
 ['founderlink','FounderLink','Fund a startup or accept a team invitation.','React demo','founderlink-ci-cd'],
 ['brand','BrandSentinel','Review a launch email and choose which edits to accept.','Rule simulation','brandsentinel'],
 ['offline','Daymark Offline','Recover a disrupted schedule around a fixed meeting.','Scheduling preview'],
 ['tasks','Daymark','Prioritize tasks and track what you finish.','Mobile preview','todo-app-react-native'],
 ['people','People Manager','Create, edit and remove people. Inspect each request.','Angular & Express preview','angular-people-manager'],
 ['api','Product API','Try HTTP methods and inspect responses for a sample product.','API simulation','tdd-bdd-final-project'],
 ['expenses','Expense Tracker','Record expenses and filter a spending breakdown.','Concept demo','Expense-tracker'],
 ['pipeline','DevOps Capstone','Walk through a pipeline and recover from a failed test.','Pipeline simulation','devops-capstone-project'],
 ['terms','Medical Dictionary','Search, add and edit glossary entries.','C project preview','medical_dictionary'],
 ['network','Network Security','Review fictional findings and choose a mitigation.','Concept demo','Network_Security'],
 ['orders','Order Management','Advance a sample order or cancel before shipment.','Workflow simulation'],
 ['seats','Movie Ticket Booking','Select seats and simulate a competing reservation.','Booking simulation'],
 ['interest','Simple Interest','Compare interest and total repayment as inputs change.','Browser calculator','github-final-project'],
 ['gluco','GlucoGuide','Switch languages and explore a fictional local history.','Interface preview'],
 ['cuboid','Cuboid packing','Rotate a brick and compare grid layouts.','Geometry preview','Terafec_Cuboid']
]
export function schedule(start) {
  const slots = [[Math.max(840,start),900],[Math.max(930,start),1020]]
  return [['Finish release notes',35],['Review pull request',40],['Sort inbox',20]].map(([name,duration])=>{
    const slot = slots.find(([a,b])=>b-a>=duration)
    if(!slot) return [name,'Deferred']
    const at=slot[0]
    slot[0]+=duration
    return [name,at]
  })
}
export function product(method, current, name) {
  if(method==='POST') return current?[409,current]:[201,{id:1,name}]
  if(!current) return [404,null]
  if(method==='DELETE') return [204,null]
  return [200,method==='PUT'?{id:1,name}:current]
}
export const interest=(p,r,t)=>p*r*t/100
export const packing=(w,h)=>Math.floor(12/w)*Math.floor(8/h)*3
export const findings=[
  [/\bguys\b/i,'Voice 01 · Use inclusive language','team'],
  [/\bguaranteed\b/i,'Claims 02 · Avoid absolute promises','expected'],
  [/99\.5%/,'Evidence 03 · Verify the uptime figure before publication','[uptime pending review]'],
  [/20% off/i,'Offers 04 · Remove the expired promotion','our current offers']
]
