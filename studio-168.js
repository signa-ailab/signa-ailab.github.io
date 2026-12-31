(() => {
  "use strict";
  const menus=[...document.querySelectorAll("header details")];
  for(const menu of menus){
    menu.addEventListener("toggle",()=>{if(menu.open) for(const other of menus) if(other!==menu) other.open=false;});
    menu.addEventListener("click",e=>{if(e.target.closest("a"))menu.open=false;});
  }
  document.addEventListener("click",e=>{for(const menu of menus)if(menu.open&&!menu.contains(e.target))menu.open=false;});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")for(const menu of menus)if(menu.open){menu.open=false;menu.querySelector("summary").focus();}});
  function revealHash(){
    if(!location.hash)return;
    let el;
    try{el=document.getElementById(decodeURIComponent(location.hash.slice(1)));}catch{return;}
    if(!el)return;
    let parent=el.matches("details")?el:el.closest("details");
    if(parent&&!parent.open){parent.open=true;requestAnimationFrame(()=>el.scrollIntoView({block:"start"}));}
  }
  window.addEventListener("hashchange",revealHash);
  revealHash();
})();
