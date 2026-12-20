import colorsys, json
F = {
"US":["#B22234","#3C3B6E","#FFFFFF"],"CA":["#D80621","#FFFFFF"],"MX":["#006847","#FFFFFF","#CE1126"],"BR":["#009C3B","#FFDF00","#002776"],
"AR":["#74ACDF","#FFFFFF","#F6B40E"],"CO":["#FCD116","#003893","#CE1126"],"CL":["#0039A6","#FFFFFF","#D52B1E"],"GB":["#012169","#FFFFFF","#C8102E"],
"IE":["#169B62","#FFFFFF","#FF883E"],"FR":["#0055A4","#FFFFFF","#EF4135"],"BE":["#000000","#FDDA24","#EF3340"],"NL":["#AE1C28","#FFFFFF","#21468B"],
"LU":["#EF3340","#FFFFFF","#00A3E0"],"CH":["#DA291C","#FFFFFF"],"DE":["#000000","#DD0000","#FFCE00"],"AT":["#ED2939","#FFFFFF","#ED2939"],
"ES":["#AA151B","#F1BF00","#AA151B"],"PT":["#006600","#FF0000"],"IT":["#009246","#FFFFFF","#CE2B37"],"PL":["#FFFFFF","#DC143C"],
"SE":["#006AA7","#FECC00"],"TR":["#E30A17","#FFFFFF"],"DZ":["#006233","#FFFFFF","#D21034"],"MA":["#C1272D","#006233"],"TN":["#E70013","#FFFFFF"],
"EG":["#CE1126","#FFFFFF","#000000"],"SA":["#006C35","#FFFFFF"],"AE":["#FF0000","#00732F","#FFFFFF","#000000"],"QA":["#FFFFFF","#8A1538"],
"KW":["#007A3D","#FFFFFF","#CE1126","#000000"],"JO":["#000000","#FFFFFF","#007A3D","#CE1126"],"LB":["#ED1C24","#FFFFFF","#00A651","#FFFFFF","#ED1C24"],
"SN":["#00853F","#FDEF42","#E31B23"],"CI":["#F77F00","#FFFFFF","#009E60"],"CM":["#007A5E","#CE1126","#FCD116"],"NG":["#008751","#FFFFFF","#008751"],
"GH":["#CE1126","#FCD116","#006B3F"],"KE":["#000000","#BB0000","#006600"],"ZA":["#DE3831","#007A4D","#002395","#FFB612"],"IN":["#FF9933","#FFFFFF","#138808"],
"PK":["#01411C","#FFFFFF"],"BD":["#006A4E","#F42A41"],"JP":["#FFFFFF","#BC002D","#FFFFFF"],"KR":["#CD2E3A","#FFFFFF","#0047A0"],"SG":["#EF3340","#FFFFFF"],
"MY":["#CC0001","#FFFFFF","#010066","#FFCC00"],"ID":["#FF0000","#FFFFFF"],"PH":["#0038A8","#FCD116","#CE1126"],"AU":["#012169","#E4002B","#FFFFFF"],"NZ":["#012169","#C8102E","#FFFFFF"]}
# main / second brand choices (main = buttons & accents; second = Sell button & badges)
PICK = {"US":("#B22234","#3C3B6E"),"CA":("#D80621","#D80621"),"MX":("#006847","#CE1126"),"BR":("#009C3B","#002776"),"AR":("#74ACDF","#F6B40E"),
"CO":("#003893","#CE1126"),"CL":("#0039A6","#D52B1E"),"GB":("#012169","#C8102E"),"IE":("#169B62","#FF883E"),"FR":("#0055A4","#EF4135"),
"BE":("#EF3340","#000000"),"NL":("#21468B","#AE1C28"),"LU":("#00A3E0","#EF3340"),"CH":("#DA291C","#DA291C"),"DE":("#DD0000","#000000"),
"AT":("#ED2939","#ED2939"),"ES":("#AA151B","#F1BF00"),"PT":("#006600","#FF0000"),"IT":("#009246","#CE2B37"),"PL":("#DC143C","#DC143C"),
"SE":("#006AA7","#FECC00"),"TR":("#E30A17","#E30A17"),"DZ":("#006233","#D21034"),"MA":("#C1272D","#006233"),"TN":("#E70013","#E70013"),
"EG":("#CE1126","#000000"),"SA":("#006C35","#006C35"),"AE":("#00732F","#FF0000"),"QA":("#8A1538","#8A1538"),"KW":("#007A3D","#CE1126"),
"JO":("#007A3D","#CE1126"),"LB":("#00A651","#ED1C24"),"SN":("#00853F","#E31B23"),"CI":("#F77F00","#009E60"),"CM":("#007A5E","#CE1126"),
"NG":("#008751","#008751"),"GH":("#006B3F","#CE1126"),"KE":("#BB0000","#006600"),"ZA":("#007A4D","#DE3831"),"IN":("#FF9933","#138808"),
"PK":("#01411C","#01411C"),"BD":("#006A4E","#F42A41"),"JP":("#BC002D","#BC002D"),"KR":("#0047A0","#CD2E3A"),"SG":("#EF3340","#EF3340"),
"MY":("#010066","#CC0001"),"ID":("#FF0000","#FF0000"),"PH":("#0038A8","#CE1126"),"AU":("#012169","#E4002B"),"NZ":("#012169","#C8102E")}
GOLDS = {"BR":"#FFDF00","AR":"#F6B40E","CO":"#FCD116","BE":"#FDDA24","DE":"#FFCE00","ES":"#F1BF00","SE":"#FECC00","SN":"#FDEF42","CM":"#FCD116","GH":"#FCD116","ZA":"#FFB612","MY":"#FFCC00","PH":"#FCD116","IN":"#FF9933","IE":"#FF883E","CI":"#F77F00","EG":"#C09300"}
h2r=lambda h:tuple(int(h[i:i+2],16)/255 for i in (1,3,5))
r2h=lambda r:"#%02x%02x%02x"%tuple(round(max(0,min(1,c))*255) for c in r)
def lum(h):
    f=lambda c:c/12.92 if c<=0.03928 else ((c+0.055)/1.055)**2.4
    r,g,b=h2r(h); return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b)
def cr(a,b):
    la,lb=sorted([lum(a),lum(b)],reverse=True); return (la+0.05)/(lb+0.05)
def adjust(h, against, target, darker):
    r,g,b=h2r(h); H,L,S=colorsys.rgb_to_hls(r,g,b)
    for _ in range(100):
        c=r2h(colorsys.hls_to_rgb(H,L,S))
        if cr(c,against)>=target: return c
        L = L-0.01 if darker else L+0.01
        if L<0 or L>1: break
    return c
def mix(a,b,t):
    A,B=h2r(a),h2r(b); return r2h(tuple(x*(1-t)+y*t for x,y in zip(A,B)))
def soft_black(h): return "#2b2b2b" if h.upper()=="#000000" else h
out={}
for code,(m,s) in PICK.items():
    m=soft_black(m); s=soft_black(s)
    brand=adjust(m,"#ffffff",4.6,True)            # white text on it
    second=adjust(s if s.upper()!="#F1BF00" and s.upper()!="#FECC00" else m,"#ffffff",4.6,True)
    linkL=adjust(m,"#fffaf3",4.8,True); linkD=adjust(m,"#14182a",4.8,False)
    gold=GOLDS.get(code, mix(m,"#ffffff",0.45))
    bgL=mix("#fffaf3",m,0.05); bg2L=mix("#fffaf3",m,0.13); lineL=mix("#fffaf3",m,0.24)
    bgD=mix("#14182a",m,0.07); bg2D=mix("#14182a",m,0.13); lineD=mix("#14182a",m,0.26)
    cols=F[code]; n=len(cols); stops=",".join(f"{c} {round(i*100/n)}% {round((i+1)*100/n)}%" for i,c in enumerate(cols))
    out[code]={"brand":brand,"brand2":f"light-dark({linkL},{linkD})","green":second,"gold":gold,
      "bg":f"light-dark({bgL},{bgD})","bg2":f"light-dark({bg2L},{bg2D})","line":f"light-dark({lineL},{lineD})","flag":f"linear-gradient(90deg,{stops})","meta":brand}
    assert cr(brand,"#ffffff")>=4.5 and cr(second,"#ffffff")>=4.5, code
js="""/* Bazardino country themes: colors taken from each country's flag (contrast-checked for white text).
   Runs in <head> before the page paints, and again whenever the visitor picks another country. */
(() => {
  const T = %s;
  const KEYS = ["brand", "brand2", "green", "gold", "bg", "bg2", "line", "flag"];
  function pick() {
    try { const q = new URLSearchParams(location.search).get("country"); if (q && T[q.toUpperCase()]) return q.toUpperCase(); } catch {}
    try { return JSON.parse(localStorage.getItem("bz_country")) || ""; } catch { return ""; }
  }
  function apply(code) {
    const t = T[code], s = document.documentElement.style;
    if (!t) { KEYS.forEach((k) => s.removeProperty("--" + k)); s.removeProperty("--flagimg"); return; }
    KEYS.forEach((k) => s.setProperty("--" + k, t[k]));
    s.setProperty("--flagimg", `url("/assets/flags/${code.toLowerCase()}.svg")`);
    document.documentElement.dataset.theme = code;
    let m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = t.meta;
  }
  apply(pick());
  document.addEventListener("bz:change", () => apply(pick()));
  window.BZTheme = { apply, themes: T };
})();
""" % json.dumps(out, separators=(",",":"))
open("theme.js","w").write(js)
print(len(out), "themes; sample DZ:", out["DZ"]["brand"], out["DZ"]["green"], " FR:", out["FR"]["brand"], out["FR"]["green"], " IN:", out["IN"]["brand"])
