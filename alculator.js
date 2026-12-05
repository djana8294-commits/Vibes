(function(){
  var cur="0",prev=null,op=null,fresh=false,memory=0,history=[];
  var outEl=document.getElementById("out"),exprEl=document.getElementById("expr"),memEl=document.getElementById("mem"),tapeEl=document.getElementById("tape");
  function fmt(s){
    if(s==="Error")return s;
    var neg=s[0]==="-",p=s.replace("-","").split("."),i=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,",");
    return (neg?"-":"")+i+(p.length>1?"."+p[1]:"");
  }
  function show(){
    outEl.textContent=fmt(cur);
    var n=cur.replace(/[-.]/g,"").length;
    outEl.style.fontSize=n>11?"28px":n>8?"36px":"46px";
    exprEl.textContent=op?fmt(prev)+" "+op:"";
    memEl.classList.toggle("on",memory!==0);
    document.querySelectorAll(".op").forEach(function(b){b.classList.toggle("active",fresh&&b.dataset.op===op)});
  }
  function calc(a,b,o){
    a=parseFloat(a);b=parseFloat(b);var r;
    if(o==="+")r=a+b;else if(o==="−")r=a-b;else if(o==="×")r=a*b;else if(o==="÷"){if(b===0)return"Error";r=a/b}
    return String(parseFloat(r.toPrecision(12)));
  }
  function renderTape(){
    tapeEl.innerHTML=history.length?"":"<em>No calculations yet</em>";
    history.slice(-20).reverse().forEach(function(h){
      var d=document.createElement("div");
      var a=document.createElement("em");a.textContent=h[0];
      var b=document.createElement("span");b.textContent="= "+fmt(h[1]);
      d.appendChild(a);d.appendChild(b);tapeEl.appendChild(d);
    });
  }
  function num(d){
    if(cur==="Error")cur="0";
    if(fresh){cur="0";fresh=false}
    if(cur.replace(/[-.]/g,"").length>=12)return;
    cur=cur==="0"?d:cur+d;
  }
  function chooseOp(o){
    if(cur==="Error")return;
    if(op&&!fresh)cur=calc(prev,cur,op);
    prev=cur;op=o;fresh=true;
  }
  function act(a){
    var v=parseFloat(cur);
    if(a==="clear"){cur="0";prev=null;op=null;fresh=false}
    else if(a==="sign"&&cur!=="Error"&&cur!=="0"){cur=cur[0]==="-"?cur.slice(1):"-"+cur}
    else if(a==="percent"&&cur!=="Error"){cur=String(parseFloat((v/100).toPrecision(12)))}
    else if(a==="dot"){if(fresh){cur="0";fresh=false}if(cur.indexOf(".")<0)cur+="."}
    else if(a==="eq"&&op&&!fresh){
      var s=fmt(prev)+" "+op+" "+fmt(cur);cur=calc(prev,cur,op);
      if(cur!=="Error")history.push([s,cur]);
      prev=null;op=null;fresh=true;renderTape();
    }
    else if(a==="eq"&&op&&fresh){op=null;prev=null}
    else if(a==="mc")memory=0;
    else if(a==="mr"&&memory!==0){cur=String(memory);fresh=true}
    else if(a==="mplus"&&cur!=="Error"){memory=parseFloat((memory+v).toPrecision(12));fresh=true}
    else if(a==="tape")tapeEl.classList.toggle("open");
  }
  document.getElementById("keys").addEventListener("click",function(e){
    var b=e.target.closest("button");if(!b)return;
    if(b.dataset.n!==undefined)num(b.dataset.n);
    else if(b.dataset.op)chooseOp(b.dataset.op);
    else act(b.dataset.a);
    show();
  });
  document.addEventListener("keydown",function(e){
    var k=e.key;
    if(/^[0-9]$/.test(k))num(k);
    else if(k==="+")chooseOp("+");else if(k==="-")chooseOp("−");
    else if(k==="*")chooseOp("×");else if(k==="/"){e.preventDefault();chooseOp("÷")}
    else if(k==="."||k===",")act("dot");
    else if(k==="Enter"||k==="="){e.preventDefault();act("eq")}
    else if(k==="Backspace"){if(!fresh&&cur!=="Error"){cur=cur.length>1?cur.slice(0,-1):"0";if(cur==="-")cur="0"}}
    else if(k==="Escape"||k==="Delete")act("clear");
    else if(k==="%")act("percent");
    else return;
    show();
  });
  renderTape();show();
})();