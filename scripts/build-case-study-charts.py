"""Generate the case study charts (scripts/data/case-study-charts.json).
Run: python3 scripts/build-case-study-charts.py, then npm run build:letters.
Charts use the letters' tk-chart idiom. Anything not measured is labeled illustrative."""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from case_study_charts_lib import *
ILL='Illustrative, based on reported results.'
STEPS=['Find the target','Prove it&#8217;s worth hitting','Build toward it','Check your aim','Did you hit it?']
M9=[f'Month {i}' for i in range(1,10)]
def P(i): return [f'Project {k}' for k in range(1,10)]
specs={
'notch-financial':dict(
  move=('what-id-do-differently','results'),
  steps={'the-real-constraint':[1],'what-we-found':[2],'the-decision':[3],'what-id-do-differently':[4],'results':[5]},
  results_id='results',
  f1=lambda: line_fig('csn1','Payment method capture after the portal','Customers with a payment method on file, indexed to the month before launch.',legend('With the access rule','Without it','muted'),'+30%','payment method capture',
     f'{ILL} The launch and the +30% are real. The month-by-month shape is drawn to show the jump, not measured.',
     main=[100,101,100,102,101,108,117,125,130],base=[100,101,100,102,101,101,102,101,102],xl=M9,ymin=90,ymax=135,ticks=[90,100,110,120,130],fmt=str,marker=(4,'Portal launched'),end_main='+30%',end_base='No gate'),
  f2=lambda: bars_fig('csn2','Before and after, indexed to 100','Three numbers that moved in the same cycle.',legend('After','Before','hatch'),'3','numbers moved',
     f'{ILL} Transaction cost uses the midpoint of the 10 to 20% drop, which came from moving payments from Stripe to Adyen in the same cycle.',
     groups=[('Payment method|capture',[(100,'hatch','100'),(130,'solid','130')]),('Cash flow|predictability',[(100,'hatch','100'),(125,'solid','125')]),('Transaction|cost',[(100,'hatch','100'),(85,'solid','85')])],ymax=140,ticks=[0,35,70,105,140],fmt=str)),
'kepler-pipeline-builder':dict(
  move=('what-id-do-differently','results'),
  steps={'the-real-cost-of-rebuilding':[1],'what-we-found':[2],'the-decision':[3],'what-id-do-differently':[4],'results':[5]},
  results_id='results',
  f1=lambda: line_fig('csk1','Weeks to deliver a client project','Each point is a project, before and after the block library.',legend('Starting from saved blocks','Starting from a blank notebook','muted'),'Months &rarr; weeks','client delivery',
     f'{ILL} Months before, weeks after. Each project starting further ahead is the library compounding.',
     main=[14,15,13,14,10,7,5,4,3],base=[14,15,13,14,14,15,13,14,14],xl=P(0),ymin=0,ymax=16,ticks=[0,4,8,12,16],fmt=lambda v:f'{v}w',marker=(3,'Library live'),end_main='~3 weeks',end_base='Months'),
  f2=lambda: bars_fig('csk2','Notebooks per experiment','Copies of the same model a data scientist kept open.',legend('One block pipeline','Duplicate notebooks','hatch'),'30&ndash;40 &rarr; 1','per experiment',
     f'{ILL} The 30 to 40 is from watching the team work. After, an experiment is one pipeline built from saved blocks.',
     groups=[('Before|one-off notebooks',[(35,'hatch','30&ndash;40')]),('After|block pipeline',[(1,'solid','1')])],ymax=40,ticks=[0,10,20,30,40],fmt=str)),
'keplers-prebuilt-workflows':dict(
  steps={'the-real-constraint':[1],'what-we-found':[2],'the-decision':[3],'the-hard-part-waiting':[4],'results':[5]},
  results_id='results',
  f1=lambda: line_fig('csp1','Days an analyst waits for a model','Routine models, month by month.',legend('Self-serve workflow','Queue for data science','muted'),'Weeks &rarr; days','typical project',
     f'{ILL} Weeks before, a few days after, once analysts could run routine models themselves.',
     main=[14,15,14,13,8,5,3,3,3],base=[14,15,14,13,14,15,14,13,14],xl=M9,ymin=0,ymax=16,ticks=[0,4,8,12,16],fmt=lambda v:f'{v}d',marker=(3,'Guided workflow'),end_main='~3 days',end_base='Weeks'),
  f2=lambda: bars_fig('csp2','Time to a trained model','Same routine model, two ways to get it.',legend('Analyst runs it','Waits on data science','hatch'),'0','lines of code asked of analysts',
     f'{ILL} Two weeks stands in for &ldquo;weeks,&rdquo; three days for &ldquo;a few days.&rdquo;',
     groups=[('Before|ask data science',[(14,'hatch','~2 wks')]),('After|guided workflow',[(3,'solid','~3 days')])],ymax=16,ticks=[0,4,8,12,16],fmt=lambda v:f'{v}d')),
'the-innovation-of-verify':dict(
  steps={'the-real-constraint':[1],'what-we-found':[2],'the-decision-we-had-to-reverse':[3,4],'results':[5]},
  results_id='results',
  f1=lambda: line_fig('csv1','GlobalVision ARR, year one','Recurring revenue by month, in thousands.','<div class="tk-chart__legend"><span><i class="kc-sw kc-sw--solid"></i>ARR</span></div>','$1.1M','ARR in year one',
     f'{ILL} The $1.1M in year one and the 8 months to production are real. The curve between them is drawn, not measured.',
     main=[0,40,95,160,235,320,415,515,615,720,830,960,1100],base=None,xl=[f'Month {i}' for i in range(0,13)],ymin=0,ymax=1150,ticks=[0,250,500,750,1000],fmt=lambda v:'$1M' if v==1000 else f'${v}K',marker=(8,'Verify in production'),end_main='$1.1M ARR',show_x=[0,4,8,12]),
  f2=lambda: bars_fig('csv2','Average document review time','Hours to review one document.',legend('Verify','Manual proofreading','hatch'),'Days &rarr; &lt;10 min','per document',
     f'{ILL} &ldquo;Days&rdquo; drawn as two working days. Verify&rsquo;s bar is under 10 minutes, which is why you can barely see it.',
     groups=[('Manual|proofreading',[(48,'hatch','Days')]),('Verify',[(0.4,'solid','&lt;10 min')])],ymax=48,ticks=[0,12,24,36,48],fmt=lambda v:f'{v}h')),
'essentia-matresses':dict(
  steps={'the-real-constraint':[1],'what-we-found':[2],'the-decision':[3],'what-id-measure-today':[4,5]},
  template=('what-id-measure-today', lambda: template_fig('cse1','The readout I&#8217;d run today','Close-rate gap between the best and worst store.',
     'No post-launch data for this project. This is the prediction I&#8217;d write down before rollout, so there&#8217;s something to check 60 days later.',
     pred=[70,72,69,71,55,45,38,34,32],launch_i=4,ylab='Gap between best and worst store',xl=['Before','','','','Rollout','','','','Day 60'],note='Not measured'))),
'eyecare-provider':dict(
  steps={'the-real-constraint':[1,2],'the-decision':[3],'what-id-measure-today':[4,5]},
  real=('the-storefront', lambda: bars_fig('cso1','Who the storefront is for','Share of a practice&#8217;s patients.',legend('Want to buy online','Buy in the practice','hatch'),'~20%','of patients',
     'From the project: roughly one in five patients wants to buy glasses online. That slice is who the storefront was built for.',
     groups=[('Want to buy|online',[(20,'solid','~20%')]),('Buy in|the practice',[(80,'hatch','~80%')])],ymax=100,ticks=[0,25,50,75,100],fmt=lambda v:f'{v}%')),
  template=('what-id-measure-today', lambda: template_fig('cso2','The readout I&#8217;d run today','Share of invited patients who place an order.',
     'No post-launch numbers for this project. This is the prediction I&#8217;d write down before the first invites went out.',
     pred=[5,5,5,5,12,20,26,30,32],launch_i=4,ylab='Invited patients who order',xl=['Before','','','','Invites sent','','','','Day 60'],note='Not measured'))),
'guroo-chat-app':dict(
  steps={'the-real-constraint':[1],'what-we-found':[2],'the-decision':[3],'results':[4,5]},
  template=('results', lambda: template_fig('csg1','The readout I&#8217;d run today','Matches that turn into a first date.',
     'Early testing was qualitative, so there&#8217;s no number here. This is the prediction I&#8217;d write down before the next test.',
     pred=[10,10,11,10,18,26,32,36,38],launch_i=4,ylab='Matches that become a date',xl=['Before','','','','MVP','','','','Day 60'],note='Not measured'))),
}

charts={}
for slug,sp in specs.items():
    if 'f1' in sp: charts[slug+'-1']=sp['f1']()
    if 'f2' in sp: charts[slug+'-2']=sp['f2']()
    if 'real' in sp: charts[slug+'-real']=sp['real'][1]()
    if 'template' in sp: charts[slug+'-readout']=sp['template'][1]()
json.dump(charts, open(os.path.join(os.path.dirname(__file__),'data','case-study-charts.json'),'w'), indent=1)
print(len(charts),'charts')
