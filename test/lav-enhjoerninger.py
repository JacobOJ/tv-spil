"""Laver de to enhjørninger (lyserødt og lilla hår) ud fra enhjørninge-emojien: kun de farvede pletter (manken) skifter farve."""
import base64, pathlib
from playwright.sync_api import sync_playwright
ud = pathlib.Path(__file__).resolve().parent.parent / 'public/dyr'
JS = '''([lys, moerk]) => { const S=360,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');x.font='270px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('🦄',S/2,S/2+16);
const d=x.getImageData(0,0,S,S),a=d.data;let n=0;for(let i=0;i<a.length;i+=4){if(a[i+3]<8)continue;const r=a[i],g=a[i+1],b=a[i+2],M=Math.max(r,g,b),m=Math.min(r,g,b),s=M?(M-m)/M:0;if(s<.22)continue;let h=M===r?((g-b)/(M-m))*60:M===g?120+((b-r)/(M-m))*60:240+((r-g)/(M-m))*60;if(h<0)h+=360;if(h<270&&h>25)continue;n++;const t=Math.min(1,Math.max(0,(M/255-.45)/.55)),k=Math.min(1,(s-.22)/.2);for(let q=0;q<3;q++)a[i+q]=a[i+q]*(1-k)+(moerk[q]+(lys[q]-moerk[q])*t)*k}
x.putImageData(d,0,0);return [n,c.toDataURL('image/png')]}'''
with sync_playwright() as p:
    b = p.chromium.launch(); q = b.new_page()
    for navn, lys, moerk in (('enh1', [255, 150, 205], [235, 90, 160]), ('enh2', [165, 95, 245], [105, 45, 190])):
        n, u = q.evaluate(JS, [lys, moerk]); (ud / f'{navn}.png').write_bytes(base64.b64decode(u.split(',')[1])); print(navn, n, 'punkter farvet')
