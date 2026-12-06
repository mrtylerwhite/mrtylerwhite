# Case study charts in the letters' tk-chart idiom (same look as the Builder Loop course + kickoff letter).
COP='#AA462D'; BAR='#C95336'; MUTED='#a1a1aa'; AX='#52525b'; GRID='rgba(35,9,20,0.06)'; INK='#230914'
def hatch(i): return f'<pattern id="{i}" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)"><rect width="7" height="7" fill="rgba(209,109,84,0.12)"/><path d="M0 0V7" stroke="{BAR}" stroke-width="2.2"/></pattern>'
def legend(a,b,bkind): return f'<div class="tk-chart__legend"><span><i class="kc-sw kc-sw--solid"></i>{a}</span><span><i class="kc-sw kc-sw--{bkind}"></i>{b}</span></div>'
def axes(x0,x1,fs,Y,ticks,fmt):
    return ''.join(f'<text x="{x0-10}" y="{Y(v)+4:.1f}" text-anchor="end" font-size="{fs}" fill="{AX}">{fmt(v)}</text><path d="M{x0} {Y(v):.1f} H{x1}" stroke="{GRID}"/>' for v in ticks)
def line_svg(cls,W,H,x0,x1,fs,uid,main,base,xl,ymin,ymax,ticks,fmt,marker=None,end_main='',end_base='',show_x=None):
    T,B=24,H-40; n=len(main)-1
    X=lambda i: x0+(i/n)*(x1-x0); Y=lambda v: B-((v-ymin)/(ymax-ymin))*(B-T)
    P=lambda a:' L'.join(f'{X(i):.1f} {Y(v):.1f}' for i,v in enumerate(a))
    idx=show_x if show_x else list(range(0,n+1,max(1,n//4)))
    if cls=='tk-ring__m': idx=[0,n//2,n]
    xs=''.join(f'<text x="{X(i):.1f}" y="{B+22}" text-anchor="{"start" if i==0 else "end" if i==n else "middle"}" font-size="{fs}" fill="{AX}">{xl[i]}</text>' for i in idx)
    mk=''
    if marker:
        mi,ml=marker; mx=X(mi)
        late=(mx-x0)/(x1-x0)>0.55
        mk=f'<g class="tk-fade"><path d="M{mx:.1f} {T-6} V{B}" stroke="{INK}" stroke-opacity=".35" stroke-dasharray="3 4"/><text x="{(mx-6 if late else mx+6):.1f}" y="{T+4}" text-anchor="{"end" if late else "start"}" font-size="{fs}" font-weight="600" fill="{INK}" fill-opacity=".7">{ml}</text></g>'
    basep=f'<path class="tk-draw" pathLength="1" d="M{P(base)}" stroke="{MUTED}" stroke-width="1.75" stroke-dasharray="1" stroke-linecap="round" stroke-linejoin="round"/>' if base else ''
    ends=f'<circle cx="{X(n):.1f}" cy="{Y(main[-1]):.1f}" r="5" fill="#fff" stroke="{COP}" stroke-width="2.5"/><text x="{X(n)-10:.1f}" y="{Y(main[-1])-12:.1f}" text-anchor="end" font-size="{fs}" font-weight="600" fill="{COP}">{end_main}</text>'
    if base and end_base: ends+=f'<circle cx="{X(n):.1f}" cy="{Y(base[-1]):.1f}" r="5" fill="#fff" stroke="{MUTED}" stroke-width="2.5"/><text x="{X(n)-10:.1f}" y="{Y(base[-1])+20:.1f}" text-anchor="end" font-size="{fs}" font-weight="600" fill="#71717a">{end_base}</text>'
    return f'''<svg class="{cls}" viewBox="0 0 {W} {H}" fill="none" font-family="Inter, var(--ds-font-body)">
      <defs><linearGradient id="{uid}" x1="0" y1="{T}" x2="0" y2="{B}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#D16D54" stop-opacity="0.18"/><stop offset="1" stop-color="#D16D54" stop-opacity="0.02"/></linearGradient></defs>
      {axes(x0,x1,fs,Y,ticks,fmt)}{xs}{mk}
      <path class="tk-fade" d="M{P(main)} L{X(n):.1f} {B} L{X(0):.1f} {B} Z" fill="url(#{uid})"/>
      {basep}<path class="tk-draw" pathLength="1" d="M{P(main)}" stroke="{COP}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="tk-fade">{ends}</g>
      </svg>'''
def rbar(bx,top,bw,B):
    h=B-top; r=min(5,h/2)
    return f'M{bx:.1f} {B} V{top+r:.1f} Q{bx:.1f} {top:.1f} {bx+r:.1f} {top:.1f} H{bx+bw-r:.1f} Q{bx+bw:.1f} {top:.1f} {bx+bw:.1f} {top+r:.1f} V{B} Z'
def bars_svg(cls,W,H,x0,x1,fs,hid,groups,ymax,ticks,fmt):
    # groups: [(label, [(value, kind, text), ...])]
    T,B=24,H-46; Y=lambda v: B-(v/ymax)*(B-T)
    slot=(x1-x0)/len(groups); body=''; k=0
    for gi,(lab,items) in enumerate(groups):
        m=len(items); bw=min(54 if m>1 else 72, slot*(0.34 if m>1 else 0.5)); gap=8
        tot=m*bw+(m-1)*gap; start=x0+slot*(gi+0.5)-tot/2
        for j,(v,kind,txt) in enumerate(items):
            bx=start+j*(bw+gap); top=min(Y(v),B-3)
            fill=f'fill="{BAR}"' if kind=='solid' else f'fill="url(#{hid})" stroke="{BAR}" stroke-width="1.5"'
            body+=f'<path class="tk-grow" style="--d:{0.3+k*0.15:.2f}s" d="{rbar(bx,top,bw,B)}" {fill}/><text class="tk-fade" x="{bx+bw/2:.1f}" y="{top-9:.1f}" text-anchor="middle" font-size="{fs+1}" font-weight="700" fill="{INK}">{txt}</text>'; k+=1
        words=lab.split('|'); cx=x0+slot*(gi+0.5)
        body+=f'<text x="{cx:.1f}" y="{B+20}" text-anchor="middle" font-size="{fs}" fill="{AX}">{words[0]}</text>'
        if len(words)>1: body+=f'<text x="{cx:.1f}" y="{B+20+fs+3}" text-anchor="middle" font-size="{fs}" fill="#71717a">{words[1]}</text>'
    return f'''<svg class="{cls}" viewBox="0 0 {W} {H}" fill="none" font-family="Inter, var(--ds-font-body)">
      <defs>{hatch(hid)}</defs>
      {axes(x0,x1,fs,Y,ticks,fmt)}{body}
      </svg>'''
def template_svg(cls,W,H,x0,x1,fs,hid,pred,launch_i,ylab,xl,note):
    T,B=24,H-40; n=len(pred)-1
    X=lambda i: x0+(i/n)*(x1-x0); Y=lambda v: B-(v/100)*(B-T)
    P=' L'.join(f'{X(i):.1f} {Y(v):.1f}' for i,v in enumerate(pred))
    lx=X(launch_i)
    grid=''.join(f'<path d="M{x0} {Y(v):.1f} H{x1}" stroke="{GRID}"/>' for v in (0,33,66,100))
    idx=[0,launch_i,n]
    xs=''.join(f'<text x="{X(i):.1f}" y="{B+22}" text-anchor="{"start" if i==0 else "end" if i==n else "middle"}" font-size="{fs}" fill="{AX}">{xl[i]}</text>' for i in idx)
    return f'''<svg class="{cls}" viewBox="0 0 {W} {H}" fill="none" font-family="Inter, var(--ds-font-body)">
      <defs>{hatch(hid)}</defs>{grid}{xs}
      <text x="{x0-8}" y="{T+4}" text-anchor="end" font-size="{fs}" fill="{AX}" transform="rotate(-90 {x0-8} {T+4})"></text>
      <text x="{x0}" y="{T-8}" font-size="{fs}" fill="{AX}">{ylab}</text>
      <rect class="tk-fade" x="{lx:.1f}" y="{T}" width="{x1-lx:.1f}" height="{B-T}" fill="url(#{hid})" opacity=".55"/>
      <text class="tk-fade" x="{(lx+x1)/2:.1f}" y="{(T+B)/2+4:.1f}" text-anchor="middle" font-size="{fs+1}" font-weight="700" fill="{INK}">{note}</text>
      <path d="M{lx:.1f} {T-6} V{B}" stroke="{INK}" stroke-opacity=".35" stroke-dasharray="3 4"/>
      <path class="tk-fade" d="M{P}" stroke="{MUTED}" stroke-width="2" stroke-dasharray="6 6" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>'''
def figure(title,sub,leg,kpi_b,kpi_s,svg_d,svg_m,caption):
    kpi=f'<div class="tk-chart__kpi"><b>{kpi_b}</b><span>{kpi_s}</span></div>' if kpi_b else ''
    return f'''<figure class="letter-fig cs-chart">
  <div class="tk-tray"><div class="tk-ring tk-chart" aria-hidden="true">
    <div class="tk-chart__head">
      <div><p class="tk-chart__title">{title}</p><p class="tk-chart__sub">{sub}</p>{leg}</div>
      {kpi}
    </div>
      {svg_d}
      {svg_m}
  </div></div>
  <figcaption>{caption}</figcaption>
</figure>'''
def line_fig(uid,title,sub,leg,kpi_b,kpi_s,caption,**kw):
    return figure(title,sub,leg,kpi_b,kpi_s,line_svg('tk-ring__d',600,290,52,580,12,uid+'d',**kw),line_svg('tk-ring__m',360,300,40,350,13,uid+'m',**kw),caption)
def bars_fig(uid,title,sub,leg,kpi_b,kpi_s,caption,**kw):
    return figure(title,sub,leg,kpi_b,kpi_s,bars_svg('tk-ring__d',600,300,52,580,12,uid+'d',**kw),bars_svg('tk-ring__m',360,310,40,350,12,uid+'m',**kw),caption)
def template_fig(uid,title,sub,caption,**kw):
    leg='<div class="tk-chart__legend"><span><i class="kc-sw kc-sw--muted"></i>Prediction I&#8217;d write down</span><span><i class="kc-sw kc-sw--hatch"></i>Not measured</span></div>'
    return figure(title,sub,leg,'','',template_svg('tk-ring__d',600,290,52,580,12,uid+'d',**kw),template_svg('tk-ring__m',360,300,40,350,13,uid+'m',**kw),caption)
