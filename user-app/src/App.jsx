import { useState, useEffect, useCallback } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  doc, getDoc, setDoc, updateDoc,
  collection, addDoc, onSnapshot,
  serverTimestamp, query, orderBy, deleteDoc
} from "firebase/firestore";
import { auth, db } from "./firebase";
import LoginPage from "./LoginPage";

const T = {
  bg:"#EEF2FF", surface:"#FFFFFF", surface2:"#F8FAFF",
  primary:"#1847F0", primaryDark:"#0D35C8", primaryLight:"#EEF2FF",
  success:"#059669", successLight:"#ECFDF5",
  warning:"#D97706", warningLight:"#FFFBEB",
  danger:"#DC2626", dangerLight:"#FEF2F2",
  dark:"#0A1628", dark2:"#1C2537",
  text:"#0F172A", text2:"#475569", text3:"#94A3B8",
  border:"#E2E8F0", gold:"#F59E0B",
};
const FUNDS_CONFIG = {
  gaming:   { id:"gaming",   name:"Gaming Fund",    emoji:"🎮", rate:105.5, color:"#7C3AED", light:"#F5F3FF", desc:"Low volatility · Safe orders",             tag:"SAFE"       },
  mix:      { id:"mix",      name:"Mix Fund",       emoji:"⚖️", rate:107.1, color:T.primary, light:T.primaryLight, desc:"Balanced risk · Standard market rate", tag:"POPULAR"    },
  highrisk: { id:"highrisk", name:"High Risk Fund", emoji:"🔥", rate:109.8, color:T.danger,  light:T.dangerLight, desc:"Premium rate · Fast high-value orders", tag:"HIGH YIELD" },
};
const INIT_FUNDS = { gaming:0, mix:0, highrisk:0 };
const WALLETS = { trc20:"TUsn9bkahC4TzGh75UvDgqbY8bSCD8D9U2", erc20:"0x7a3c4D91bF40e2A80Fa6c9dE112345678abcDEF" };
const BANKS = [
  {name:"PhonePe",sym:"₱",color:"#5B4FCF"},{name:"Google Pay",sym:"G",color:"#4285F4"},
  {name:"Paytm",sym:"P",color:"#002970"},{name:"NaviAxis",sym:"N",color:"#00B37E"},
  {name:"BHIM",sym:"B",color:"#0066CC"},{name:"ICICI",sym:"I",color:"#F37021"},
  {name:"HDFC",sym:"H",color:"#004C8F"},{name:"SBI",sym:"S",color:"#22577A"},
];
const f2 = n => parseFloat(n||0).toFixed(2);

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:#EEF2FF;overflow-x:hidden}
  ::-webkit-scrollbar{display:none}
  @keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
  @keyframes slideUp{from{transform:translateY(100%);opacity:0}to{transform:translateY(0);opacity:1}}
  @keyframes spin{to{transform:rotate(360deg)}}
  @keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}
  .page-in{animation:fadeUp .28s cubic-bezier(.4,0,.2,1)}
  .modal-in{animation:slideUp .3s cubic-bezier(.34,1.2,.64,1)}
  .pulse{animation:pulse 2s ease infinite}
  .tap:active{transform:scale(.97);transition:transform .1s}
  .spin{animation:spin 1s linear infinite}
  input:focus{border-color:#1847F0!important;box-shadow:0 0 0 3px rgba(24,71,240,.1)!important;outline:none}
  input::placeholder{color:#94A3B8}
`;

function Pill({children,color="#1847F0"}){return <span style={{background:`${color}18`,color,fontSize:10,fontWeight:700,padding:"2px 7px",borderRadius:20,letterSpacing:.5}}>{children}</span>;}
function Toggle({on,onChange}){return(<div onClick={onChange} className="tap" style={{width:46,height:26,borderRadius:13,background:on?T.success:T.border,position:"relative",cursor:"pointer",transition:"background .25s",flexShrink:0}}><div style={{position:"absolute",top:3,left:on?23:3,width:20,height:20,borderRadius:"50%",background:"#fff",transition:"left .25s",boxShadow:"0 1px 4px rgba(0,0,0,.2)"}}/></div>);}
function Card({children,style={}}){return <div style={{background:T.surface,borderRadius:18,boxShadow:"0 2px 16px rgba(15,23,42,.07)",overflow:"hidden",...style}}>{children}</div>;}
function Btn({children,onClick,color=T.primary,style={},disabled=false}){return(<button onClick={onClick} disabled={disabled} className="tap" style={{width:"100%",background:disabled?T.border:color,color:"#fff",border:"none",borderRadius:13,padding:"14px 16px",fontSize:14,fontWeight:700,cursor:disabled?"not-allowed":"pointer",transition:"background .2s",...style}}>{children}</button>);}
function GhostBtn({children,onClick,color=T.primary}){return(<button onClick={onClick} className="tap" style={{width:"100%",background:"transparent",color,border:`1.5px solid ${color}`,borderRadius:13,padding:"13px 16px",fontSize:14,fontWeight:600,cursor:"pointer",marginTop:8}}>{children}</button>);}
function Spinner(){return <div className="spin" style={{width:22,height:22,borderRadius:"50%",border:`2.5px solid rgba(255,255,255,.3)`,borderTop:`2.5px solid #fff`,flexShrink:0}}/>;}
function InfoSection({title,items}){return(<div style={{margin:"28px 16px 0",padding:"20px",background:T.dark,borderRadius:18}}><div style={{fontSize:13,fontWeight:800,color:T.gold,letterSpacing:.5,marginBottom:14,textTransform:"uppercase"}}>{title}</div>{items.map((item,i)=>(<div key={i} style={{marginBottom:i<items.length-1?14:0,paddingBottom:i<items.length-1?14:0,borderBottom:i<items.length-1?"1px solid rgba(255,255,255,.07)":"none"}}><div style={{fontSize:13,fontWeight:700,color:"#F1F5F9",marginBottom:4}}>{item.q}</div><div style={{fontSize:12,color:"#94A3B8",lineHeight:1.65}}>{item.a}</div></div>))}</div>);}
function Overlay({children,onClose}){return(<div onClick={onClose} style={{position:"fixed",inset:0,background:"rgba(10,22,40,.6)",zIndex:300,display:"flex",alignItems:"flex-end",justifyContent:"center",backdropFilter:"blur(3px)"}}><div className="modal-in" onClick={e=>e.stopPropagation()} style={{background:T.surface,borderRadius:"22px 22px 0 0",width:"100%",maxWidth:430,maxHeight:"88vh",overflowY:"auto",padding:"22px 18px 36px"}}>{children}</div></div>);}
function ModalTitle({children}){return <div style={{fontSize:17,fontWeight:800,color:T.text,marginBottom:18}}>{children}</div>;}
function Toast({msg,type}){if(!msg)return null;return(<div style={{position:"fixed",top:72,left:"50%",transform:"translateX(-50%)",background:type==="error"?T.danger:T.dark,color:"#fff",padding:"10px 20px",borderRadius:26,fontSize:13,fontWeight:600,zIndex:500,boxShadow:"0 6px 24px rgba(0,0,0,.25)",whiteSpace:"nowrap",animation:"fadeUp .25s ease"}}>{msg}</div>);}

async function initUserDoc(uid,profile){const ref=doc(db,"users",uid);const snap=await getDoc(ref);if(!snap.exists()){await setDoc(ref,{profile:{name:profile.displayName,email:profile.email,photoURL:profile.photoURL,uid},funds:{gaming:0,mix:0,highrisk:0},totalInrReceived:0,createdAt:serverTimestamp()});}return(await getDoc(ref)).data();}

function FundModal({funds,currentFund,onSelect,onClose}){return(<Overlay onClose={onClose}><ModalTitle>💼 Select Fund for Sale</ModalTitle>{Object.values(FUNDS_CONFIG).map(f=>{const bal=funds[f.id]||0,sel=currentFund===f.id,empty=bal<=0;return(<div key={f.id} onClick={()=>!empty&&onSelect(f.id)} className="tap" style={{border:`2px solid ${sel?f.color:T.border}`,borderRadius:16,padding:"14px",marginBottom:10,cursor:empty?"not-allowed":"pointer",background:sel?f.light:T.surface2,opacity:empty?.45:1,transition:"all .2s"}}><div style={{display:"flex",alignItems:"center",gap:12}}><div style={{fontSize:32}}>{f.emoji}</div><div style={{flex:1}}><div style={{display:"flex",alignItems:"center",gap:8,marginBottom:3}}><span style={{fontSize:14,fontWeight:700,color:f.color}}>{f.name}</span><Pill color={f.color}>{f.tag}</Pill>{sel&&<Pill color={T.success}>✓ SELECTED</Pill>}</div><div style={{fontSize:12,color:T.text2}}>{f.desc}</div><div style={{fontSize:12,color:T.text2,marginTop:4}}>Balance: <b style={{color:T.text}}>{f2(bal)} USDT</b>{empty&&<span style={{color:T.danger}}> (Empty)</span>}</div></div><div style={{textAlign:"right",flexShrink:0}}><div style={{fontSize:20,fontWeight:900,color:f.color}}>₹{f.rate}</div><div style={{fontSize:10,color:T.text3}}>per USDT</div></div></div></div>);})}<GhostBtn onClick={onClose} color={T.text2}>Cancel</GhostBtn></Overlay>);}

function AddUpiModal({onAdd,onClose}){const [phone,setPhone]=useState("");const [handle,setHandle]=useState("");const [bank,setBank]=useState("PhonePe");const selBank=BANKS.find(b=>b.name===bank)||BANKS[0];const valid=phone.length===10&&handle.includes("@");return(<Overlay onClose={onClose}><ModalTitle>➕ Add UPI Account</ModalTitle><label style={{fontSize:12,fontWeight:600,color:T.text2,display:"block",marginBottom:6}}>Phone Number</label><input style={{width:"100%",border:`1.5px solid ${T.border}`,borderRadius:12,padding:"12px 14px",fontSize:14,color:T.text,marginBottom:14,fontFamily:"Inter,sans-serif"}} placeholder="10-digit mobile number" value={phone} onChange={e=>setPhone(e.target.value.replace(/\D/,"").slice(0,10))} type="tel"/><label style={{fontSize:12,fontWeight:600,color:T.text2,display:"block",marginBottom:6}}>UPI Handle</label><input style={{width:"100%",border:`1.5px solid ${T.border}`,borderRadius:12,padding:"12px 14px",fontSize:14,color:T.text,marginBottom:14,fontFamily:"Inter,sans-serif"}} placeholder="yourname@ybl" value={handle} onChange={e=>setHandle(e.target.value)}/><label style={{fontSize:12,fontWeight:600,color:T.text2,display:"block",marginBottom:10}}>Bank / App</label><div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:20}}>{BANKS.map(b=>(<div key={b.name} onClick={()=>setBank(b.name)} className="tap" style={{padding:"7px 13px",borderRadius:22,fontSize:12,fontWeight:600,cursor:"pointer",border:`2px solid ${bank===b.name?b.color:T.border}`,background:bank===b.name?b.color:T.surface2,color:bank===b.name?"#fff":T.text,transition:"all .2s"}}>{b.name}</div>))}</div><Btn onClick={()=>valid&&onAdd({phone,handle,bank:selBank.sym,bankColor:selBank.color,saleOn:false,fund:null,received:0,createdAt:serverTimestamp()})} disabled={!valid}>Add Account</Btn><GhostBtn onClick={onClose} color={T.text2}>Cancel</GhostBtn></Overlay>);}

function PaymentModal({upi,funds,onConfirm,onClose}){const [amt,setAmt]=useState("");const fc=upi.fund?FUNDS_CONFIG[upi.fund]:null;const inrNum=parseFloat(amt)||0;const usdt=fc&&inrNum?(inrNum/fc.rate):0;const enough=fc&&(funds[upi.fund]||0)>=usdt&&usdt>0;return(<Overlay onClose={onClose}><ModalTitle>💰 Record Payment Received</ModalTitle><div style={{background:T.dark,borderRadius:14,padding:"14px 16px",marginBottom:16,display:"flex",alignItems:"center",gap:12}}><div style={{width:40,height:40,borderRadius:"50%",background:upi.bankColor,color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontSize:17,fontWeight:700,flexShrink:0}}>{upi.bank}</div><div><div style={{fontSize:14,fontWeight:700,color:"#F1F5F9"}}>{upi.phone}</div><div style={{fontSize:12,color:"#94A3B8"}}>{upi.handle}</div></div></div>{fc&&(<div style={{background:fc.light,borderRadius:12,padding:"10px 14px",marginBottom:14,borderLeft:`3px solid ${fc.color}`,display:"flex",alignItems:"center",gap:10}}><span style={{fontSize:22}}>{fc.emoji}</span><div><div style={{fontSize:13,fontWeight:700,color:fc.color}}>{fc.name}</div><div style={{fontSize:11,color:T.text2}}>₹{fc.rate}/USDT · {f2(funds[upi.fund]||0)} USDT available</div></div></div>)}<label style={{fontSize:12,fontWeight:600,color:T.text2,display:"block",marginBottom:6}}>INR Amount Received</label><input style={{width:"100%",border:`1.5px solid ${T.border}`,borderRadius:12,padding:"12px 14px",fontSize:16,fontWeight:700,color:T.text,marginBottom:12,fontFamily:"Inter,sans-serif"}} placeholder="e.g. 5000" type="number" value={amt} onChange={e=>setAmt(e.target.value)}/>{inrNum>0&&fc&&(<div style={{background:enough?T.successLight:T.dangerLight,borderRadius:12,padding:"12px 14px",marginBottom:14}}><div style={{fontSize:14,fontWeight:700,color:enough?T.success:T.danger}}>{enough?`✅ Release ${usdt.toFixed(4)} USDT`:`❌ Insufficient fund balance`}</div><div style={{fontSize:12,color:T.text2,marginTop:4}}>{enough?`Remaining: ${f2((funds[upi.fund]||0)-usdt)} USDT`:`Need ${f2(usdt-(funds[upi.fund]||0))} more USDT`}</div></div>)}<Btn onClick={()=>inrNum>0&&enough&&onConfirm(upi.id,inrNum,usdt)} disabled={!inrNum||!enough}>✅ Confirm & Release USDT</Btn><GhostBtn onClick={onClose} color={T.text2}>Cancel</GhostBtn></Overlay>);}

function LoadingScreen(){return(<div style={{minHeight:"100vh",background:`linear-gradient(160deg,${T.dark},${T.dark2})`,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:20,fontFamily:"Inter,sans-serif"}}><div style={{width:64,height:64,borderRadius:18,background:"linear-gradient(135deg,#1847F0,#4F46E5)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:30}}>⚡</div><div style={{fontSize:22,fontWeight:900,color:"#fff"}}>SwiftPay</div><div className="spin" style={{width:32,height:32,borderRadius:"50%",border:"3px solid rgba(255,255,255,.1)",borderTop:"3px solid #1847F0"}}/><div style={{fontSize:13,color:"rgba(255,255,255,.4)"}}>Loading your account...</div></div>);}

function HomePage({funds,txHistory,setTab,user}){
  const totalUsdt=Object.values(funds).reduce((a,b)=>a+(b||0),0);
  const totalInr=txHistory.reduce((a,b)=>a+b.inr,0);
  return(
    <div className="page-in">
      <div style={{background:`linear-gradient(160deg,${T.dark} 0%,${T.dark2} 55%,#0D35C8 100%)`,padding:"22px 18px 28px",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",top:-40,right:-40,width:180,height:180,borderRadius:"50%",background:"rgba(24,71,240,.12)",pointerEvents:"none"}}/>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:16}}>
          {user?.photoURL?<img src={user.photoURL} alt="" style={{width:38,height:38,borderRadius:"50%",border:"2px solid rgba(255,255,255,.2)",flexShrink:0}}/>:<div style={{width:38,height:38,borderRadius:"50%",background:"rgba(255,255,255,.2)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>👤</div>}
          <div><div style={{fontSize:14,fontWeight:700,color:"#fff"}}>Welcome, {user?.displayName?.split(" ")[0]||"User"} 👋</div><div style={{fontSize:11,color:"rgba(255,255,255,.5)"}}>{user?.email}</div></div>
        </div>
        <div style={{fontSize:11,color:"rgba(255,255,255,.5)",fontWeight:600,letterSpacing:1,marginBottom:6}}>TOTAL PORTFOLIO</div>
        <div style={{fontSize:38,fontWeight:900,color:"#fff",letterSpacing:-1,marginBottom:4}}>{f2(totalUsdt)} <span style={{fontSize:18,fontWeight:600,color:"rgba(255,255,255,.6)"}}>USDT</span></div>
        <div style={{fontSize:14,color:"rgba(255,255,255,.5)",marginBottom:20}}>≈ ₹{f2(totalUsdt*107.1)} INR estimated value</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
          {[{label:"INR Received",value:`₹${f2(totalInr)}`,color:T.gold},{label:"Transactions",value:txHistory.length,color:"#60A5FA"},{label:"Funds Active",value:Object.values(funds).filter(v=>v>0).length,color:T.success}].map((s,i)=>(
            <div key={i} style={{background:"rgba(255,255,255,.07)",borderRadius:12,padding:"10px 11px"}}><div style={{fontSize:16,fontWeight:800,color:s.color}}>{s.value}</div><div style={{fontSize:10,color:"rgba(255,255,255,.45)",marginTop:2,lineHeight:1.3}}>{s.label}</div></div>
          ))}
        </div>
      </div>
      <div style={{margin:"14px 16px 0",background:T.surface,borderRadius:16,padding:"14px 16px",boxShadow:"0 2px 12px rgba(15,23,42,.07)"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
          <div style={{display:"flex",alignItems:"center",gap:7}}><div className="pulse" style={{width:7,height:7,borderRadius:"50%",background:T.success}}/><span style={{fontSize:12,fontWeight:700,color:T.text}}>LIVE RATES</span></div>
          <span style={{fontSize:11,color:T.text3}}>Updated now</span>
        </div>
        <div style={{display:"flex",gap:8,overflowX:"auto",paddingBottom:4}}>
          {Object.values(FUNDS_CONFIG).map(f=>(<div key={f.id} style={{background:f.light,borderRadius:12,padding:"10px 14px",flexShrink:0,border:`1.5px solid ${f.color}20`,minWidth:130}}><div style={{fontSize:11,color:f.color,fontWeight:700,marginBottom:4}}>{f.emoji} {f.name}</div><div style={{fontSize:20,fontWeight:900,color:f.color}}>₹{f.rate}</div><div style={{fontSize:10,color:T.text3,marginTop:2}}>per USDT</div><div style={{fontSize:11,color:T.text2,marginTop:4}}>{f2(funds[f.id]||0)} USDT</div></div>))}
        </div>
      </div>
      <div style={{margin:"14px 16px 0",display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
        <div onClick={()=>setTab("deposit")} className="tap" style={{background:`linear-gradient(135deg,${T.primary},#4F46E5)`,borderRadius:16,padding:"16px",cursor:"pointer",boxShadow:"0 4px 16px rgba(24,71,240,.3)"}}><div style={{fontSize:22,marginBottom:8}}>⬆️</div><div style={{fontSize:14,fontWeight:700,color:"#fff"}}>Deposit USDT</div><div style={{fontSize:11,color:"rgba(255,255,255,.65)",marginTop:2}}>Add funds to sell</div></div>
        <div onClick={()=>setTab("upi")} className="tap" style={{background:`linear-gradient(135deg,${T.success},#0284C7)`,borderRadius:16,padding:"16px",cursor:"pointer",boxShadow:"0 4px 16px rgba(5,150,105,.3)"}}><div style={{fontSize:22,marginBottom:8}}>📱</div><div style={{fontSize:14,fontWeight:700,color:"#fff"}}>Manage UPI</div><div style={{fontSize:11,color:"rgba(255,255,255,.65)",marginTop:2}}>Enable & receive INR</div></div>
      </div>
      <div style={{margin:"20px 16px 0",display:"flex",alignItems:"center",justifyContent:"space-between"}}><div style={{fontSize:15,fontWeight:800,color:T.text}}>💼 My Funds</div><div onClick={()=>setTab("deposit")} style={{fontSize:12,color:T.primary,fontWeight:600,cursor:"pointer"}}>Top Up →</div></div>
      {Object.values(FUNDS_CONFIG).map((f,i)=>(<Card key={f.id} style={{margin:`${i===0?"10px":"8px"} 16px 0`,borderLeft:`4px solid ${f.color}`}}><div style={{padding:"16px",display:"flex",alignItems:"center",gap:14}}><div style={{width:48,height:48,borderRadius:14,background:f.light,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,flexShrink:0}}>{f.emoji}</div><div style={{flex:1}}><div style={{display:"flex",alignItems:"center",gap:7,marginBottom:3}}><span style={{fontSize:14,fontWeight:700,color:f.color}}>{f.name}</span><Pill color={f.color}>{f.tag}</Pill></div><div style={{fontSize:12,color:T.text2,marginBottom:6}}>{f.desc}</div><div style={{fontSize:20,fontWeight:800,color:T.text}}>{f2(funds[f.id]||0)} <span style={{fontSize:12,fontWeight:600,color:T.text3}}>USDT</span></div></div><div style={{textAlign:"right",flexShrink:0}}><div style={{fontSize:18,fontWeight:900,color:f.color}}>₹{f.rate}</div><div style={{fontSize:10,color:T.text3,marginBottom:8}}>per USDT</div><div onClick={()=>setTab("deposit")} className="tap" style={{background:f.color,color:"#fff",borderRadius:22,padding:"5px 12px",fontSize:11,fontWeight:700,cursor:"pointer"}}>Top Up</div></div></div></Card>))}
      <Card style={{margin:"14px 16px 0"}}><div style={{background:`linear-gradient(135deg,${T.dark},${T.dark2})`,padding:"16px"}}><div style={{fontSize:11,color:T.gold,fontWeight:800,letterSpacing:1,marginBottom:10}}>🛡️ SECURITY NOTICE</div>{["WhatsApp is for order inquiries only.","All official announcements via Support Chat.","Strangers claiming to be SwiftPay are scams — report immediately.","Always screenshot suspicious messages and contact support."].map((t,i)=>(<div key={i} style={{display:"flex",gap:8,marginBottom:i<3?8:0}}><span style={{color:T.success,flexShrink:0}}>✓</span><span style={{fontSize:12,color:"#CBD5E1",lineHeight:1.5}}>{t}</span></div>))}</div></Card>
      {txHistory.length>0&&(<><div style={{margin:"20px 16px 10px",fontSize:15,fontWeight:800,color:T.text}}>🕐 Recent Transactions</div>{txHistory.slice(0,4).map((tx,i)=>(<Card key={i} style={{margin:"0 16px 8px"}}><div style={{padding:"13px 16px",display:"flex",alignItems:"center",justifyContent:"space-between"}}><div><div style={{fontSize:15,fontWeight:700,color:T.success}}>+₹{f2(tx.inr)}</div><div style={{fontSize:11,color:T.text2,marginTop:2}}>{tx.upi}</div><div style={{fontSize:10,color:T.text3,marginTop:1}}>{tx.time}</div></div><div style={{textAlign:"right"}}><div style={{fontSize:13,fontWeight:700,color:T.danger}}>−{tx.usdt?.toFixed(4)} USDT</div><div style={{fontSize:10,color:T.text3,marginTop:2}}>{tx.fund}</div></div></div></Card>))}</>)}
      <InfoSection title="About SwiftPay" items={[{q:"What is SwiftPay?",a:"SwiftPay is a P2P USDT-to-INR selling platform. Deposit USDT into your chosen fund, enable your UPI for sale, and buyers send you INR directly. SwiftPay manages the USDT release automatically."},{q:"How do the 3 funds work?",a:"Gaming Fund (₹105.5) — low risk, stable. Mix Fund (₹107.1) — balanced, most popular. High Risk Fund (₹109.8) — premium yield for high-value fast orders."},{q:"Is my money safe?",a:"All USDT is secured on blockchain. Funds only deduct when you manually confirm INR received. You are always in full control."},{q:"How to start selling?",a:"1. Deposit USDT → 2. Go to UPI → 3. Enable sale toggle → 4. Select fund → 5. Buyer sends INR → 6. Tap Payment Received to confirm and release USDT."}]}/>
      <div style={{height:20}}/>
    </div>
  );
}

function DepositPage({funds}){
  const [net,setNet]=useState("trc20");const [calcAmt,setCalcAmt]=useState("");const [copied,setCopied]=useState(false);
  const copy=txt=>{navigator.clipboard?.writeText(txt).catch(()=>{});setCopied(true);setTimeout(()=>setCopied(false),2200);};
  return(
    <div className="page-in">
      <div style={{background:`linear-gradient(160deg,${T.dark},${T.dark2})`,padding:"22px 18px 24px"}}><div style={{fontSize:11,color:"rgba(255,255,255,.5)",fontWeight:600,letterSpacing:1,marginBottom:6}}>DEPOSIT USDT</div><div style={{fontSize:22,fontWeight:800,color:"#fff",marginBottom:4}}>Add Funds to Your Account</div><div style={{fontSize:13,color:"rgba(255,255,255,.55)"}}>Choose network, copy wallet address and send USDT</div></div>
      <div style={{margin:"16px 16px 0",background:T.surface,borderRadius:16,padding:"14px",boxShadow:"0 2px 12px rgba(15,23,42,.07)"}}><div style={{fontSize:12,fontWeight:700,color:T.text2,marginBottom:10}}>SELECT NETWORK</div><div style={{display:"flex",background:T.bg,borderRadius:12,padding:3,gap:3}}>{[{id:"trc20",label:"TRC-20 (TRON)",fee:"~1 USDT fee"},{id:"erc20",label:"ERC-20 (ETH)",fee:"~5-15 USDT fee"}].map(n=>(<div key={n.id} onClick={()=>setNet(n.id)} className="tap" style={{flex:1,padding:"10px 8px",borderRadius:10,textAlign:"center",cursor:"pointer",background:net===n.id?T.primary:"transparent",transition:"all .2s"}}><div style={{fontSize:13,fontWeight:700,color:net===n.id?"#fff":T.text2}}>{n.label}</div><div style={{fontSize:10,color:net===n.id?"rgba(255,255,255,.7)":T.text3,marginTop:2}}>{n.fee}</div></div>))}</div></div>
      <Card style={{margin:"12px 16px 0",padding:"20px 16px"}}>
        <div style={{textAlign:"center",marginBottom:16}}><div style={{display:"inline-block",background:"#fff",borderRadius:16,padding:12,boxShadow:`0 4px 24px ${net==="trc20"?"rgba(124,58,237,.15)":"rgba(24,71,240,.15)"}`,border:`2px solid ${net==="trc20"?"#7C3AED20":"#1847F020"}`}}><svg width="144" height="144" viewBox="0 0 144 144"><rect width="144" height="144" rx="8" fill="white"/>{[[0,0],[0,1],[0,2],[1,0],[2,0],[2,1],[2,2],[1,2],[4,0],[4,1],[4,2],[5,0],[6,0],[6,1],[6,2],[5,2],[0,4],[0,5],[0,6],[1,4],[2,4],[2,5],[2,6],[1,6],[3,3],[3,5],[5,4],[4,5],[5,5],[3,1],[5,1],[1,3],[3,4],[4,3],[6,4],[4,6],[5,6],[6,5],[6,6],[6,3]].map(([r,c],i)=>(<rect key={i} x={12+c*17} y={12+r*17} width={13} height={13} rx={2} fill={net==="trc20"?"#7C3AED":"#1847F0"}/>))}<rect x="48" y="48" width="48" height="48" rx="12" fill={net==="trc20"?"#7C3AED":"#1847F0"}/><text x="72" y="79" textAnchor="middle" fontSize="22" fill="white" fontWeight="900">₮</text></svg></div></div>
        <div style={{background:T.bg,borderRadius:12,padding:"13px 14px",marginBottom:12}}><div style={{fontSize:11,fontWeight:700,color:T.primary,marginBottom:6}}>{net.toUpperCase()} WALLET ADDRESS</div><div style={{display:"flex",alignItems:"flex-start",gap:10}}><div style={{flex:1,fontSize:12,color:T.text,fontWeight:500,wordBreak:"break-all",lineHeight:1.65}}>{WALLETS[net]}</div><button onClick={()=>copy(WALLETS[net])} className="tap" style={{background:copied?T.success:T.primary,color:"#fff",border:"none",borderRadius:9,padding:"7px 12px",fontSize:12,fontWeight:700,cursor:"pointer",flexShrink:0,transition:"background .2s"}}>{copied?"✓":"📋"}</button></div></div>
        <div style={{background:"#EFF6FF",borderRadius:10,padding:"10px 12px",display:"flex",gap:8}}><span>ℹ️</span><span style={{fontSize:12,color:T.primary,fontWeight:500,lineHeight:1.5}}>Network fee paid by sender. Only send USDT — wrong network = permanent loss.</span></div>
      </Card>
      <Card style={{margin:"12px 16px 0",padding:"16px"}}><div style={{fontSize:13,fontWeight:800,color:T.text,marginBottom:12}}>📊 Fund Rates & Your Balances</div>{Object.values(FUNDS_CONFIG).map((f,i)=>(<div key={f.id} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 0",borderBottom:i<2?`1px solid ${T.border}`:"none"}}><div style={{width:38,height:38,borderRadius:11,background:f.light,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0}}>{f.emoji}</div><div style={{flex:1}}><div style={{fontSize:13,fontWeight:700,color:f.color}}>{f.name}</div><div style={{fontSize:11,color:T.text3,marginTop:1}}>Balance: {f2(funds[f.id]||0)} USDT</div></div><div style={{textAlign:"right"}}><div style={{fontSize:16,fontWeight:900,color:f.color}}>₹{f.rate}</div><div style={{fontSize:10,color:T.text3}}>per USDT</div></div></div>))}</Card>
      <Card style={{margin:"12px 16px 0",padding:"16px"}}><div style={{fontSize:13,fontWeight:800,color:T.text,marginBottom:12}}>🧮 Earnings Calculator</div><input style={{width:"100%",border:`1.5px solid ${T.border}`,borderRadius:12,padding:"12px 14px",fontSize:15,fontWeight:600,color:T.text,marginBottom:calcAmt?12:0,fontFamily:"Inter,sans-serif"}} placeholder="Enter USDT amount..." type="number" value={calcAmt} onChange={e=>setCalcAmt(e.target.value)}/>{calcAmt&&(<div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>{Object.values(FUNDS_CONFIG).map(f=>(<div key={f.id} style={{background:f.light,borderRadius:12,padding:"10px",textAlign:"center"}}><div style={{fontSize:11,color:f.color,fontWeight:700,marginBottom:4}}>{f.emoji}</div><div style={{fontSize:14,fontWeight:800,color:f.color}}>₹{(parseFloat(calcAmt)*f.rate).toFixed(0)}</div><div style={{fontSize:9,color:T.text3,marginTop:2}}>{f.name.split(" ")[0]}</div></div>))}</div>)}<div style={{fontSize:11,color:T.text3,marginTop:12}}>* Min deposit: 50 USDT. Balance appears in 3-5 minutes.</div></Card>
      <InfoSection title="How Deposits Work" items={[{q:"Which network?",a:"TRC-20 (TRON) recommended — fast and ~1 USDT fee. ERC-20 has $5-15 gas fees. Always verify network before sending."},{q:"How long?",a:"TRC-20 arrives in 1-3 minutes after 1 confirmation. ERC-20 takes 5-15 minutes."},{q:"Wrong network?",a:"Sending on wrong network = permanent loss. SwiftPay cannot recover cross-chain deposits."},{q:"Minimum?",a:"Minimum is 50 USDT per deposit."}]}/>
      <div style={{height:20}}/>
    </div>
  );
}

function UpiPage({uid,upiList,funds,setFunds,setTxHistory,showToast}){
  const [fundModal,setFundModal]=useState(null);const [addModal,setAddModal]=useState(false);const [payModal,setPayModal]=useState(null);const [saving,setSaving]=useState(false);
  const toggleSale=async(upi)=>{if(!upi.saleOn&&!upi.fund){setFundModal(upi.id);await updateDoc(doc(db,"users",uid,"upiAccounts",upi.id),{saleOn:true});return;}await updateDoc(doc(db,"users",uid,"upiAccounts",upi.id),{saleOn:!upi.saleOn});};
  const setFundForUpi=async(upiId,fundId)=>{await updateDoc(doc(db,"users",uid,"upiAccounts",upiId),{fund:fundId});setFundModal(null);showToast(`✅ ${FUNDS_CONFIG[fundId].name} linked!`);};
  const confirmPayment=async(upiId,inrAmt,usdtAmt)=>{const upi=upiList.find(u=>u.id===upiId);if(!upi?.fund)return;const fc=FUNDS_CONFIG[upi.fund];if((funds[upi.fund]||0)<usdtAmt){showToast("Insufficient balance!","error");return;}setSaving(true);try{const newFunds={...funds,[upi.fund]:(funds[upi.fund]||0)-usdtAmt};await updateDoc(doc(db,"users",uid),{funds:newFunds});setFunds(newFunds);await updateDoc(doc(db,"users",uid,"upiAccounts",upiId),{received:(upi.received||0)+inrAmt});const txData={upi:upi.handle,inr:inrAmt,usdt:usdtAmt,fund:fc.name,rate:fc.rate,time:new Date().toLocaleTimeString(),date:new Date().toLocaleDateString()};await addDoc(collection(db,"users",uid,"transactions"),{...txData,createdAt:serverTimestamp()});setTxHistory(p=>[{...txData,id:Date.now()},...p]);setPayModal(null);showToast(`💰 ₹${inrAmt} recorded · ${usdtAmt.toFixed(4)} USDT released`);}catch(e){showToast("Error saving","error");}finally{setSaving(false);}};
  const handleAddUpi=async(data)=>{setSaving(true);try{await addDoc(collection(db,"users",uid,"upiAccounts"),data);setAddModal(false);showToast("UPI added!");}catch(e){showToast("Error","error");}finally{setSaving(false);}};
  const handleRemoveUpi=async(upiId)=>{await deleteDoc(doc(db,"users",uid,"upiAccounts",upiId));showToast("UPI removed");};
  const activeSales=upiList.filter(u=>u.saleOn).length;
  return(
    <div className="page-in">
      {fundModal&&<FundModal funds={funds} currentFund={upiList.find(u=>u.id===fundModal)?.fund} onSelect={fid=>setFundForUpi(fundModal,fid)} onClose={()=>setFundModal(null)}/>}
      {addModal&&<AddUpiModal onAdd={handleAddUpi} onClose={()=>setAddModal(false)}/>}
      {payModal&&<PaymentModal upi={payModal} funds={funds} onConfirm={confirmPayment} onClose={()=>setPayModal(null)}/>}
      <div style={{background:`linear-gradient(160deg,${T.dark},${T.dark2})`,padding:"22px 18px 24px"}}><div style={{fontSize:11,color:"rgba(255,255,255,.5)",fontWeight:600,letterSpacing:1,marginBottom:6}}>UPI MANAGEMENT</div><div style={{fontSize:22,fontWeight:800,color:"#fff",marginBottom:4}}>Receive INR Payments</div><div style={{fontSize:13,color:"rgba(255,255,255,.55)",marginBottom:16}}>Enable sale on your UPIs to accept INR from buyers</div><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}><div style={{background:"rgba(255,255,255,.07)",borderRadius:12,padding:"11px 13px"}}><div style={{fontSize:20,fontWeight:800,color:T.gold}}>{upiList.length}</div><div style={{fontSize:11,color:"rgba(255,255,255,.45)",marginTop:2}}>Total Accounts</div></div><div style={{background:"rgba(255,255,255,.07)",borderRadius:12,padding:"11px 13px"}}><div style={{fontSize:20,fontWeight:800,color:T.success}}>{activeSales}</div><div style={{fontSize:11,color:"rgba(255,255,255,.45)",marginTop:2}}>Active Sales</div></div></div></div>
      <div style={{padding:"14px 16px 0"}}>
        <div style={{background:"#EFF6FF",borderRadius:12,padding:"11px 14px",display:"flex",gap:10,fontSize:13,color:T.primary,fontWeight:500,marginBottom:14}}><span>ℹ️</span> Enable toggle → select fund → wait for buyer → record payment</div>
        {upiList.map(upi=>{const fc=upi.fund?FUNDS_CONFIG[upi.fund]:null;return(<Card key={upi.id} style={{marginBottom:12,border:upi.saleOn?`2px solid ${T.success}`:`2px solid ${T.border}`,transition:"border .25s"}}>
          <div style={{padding:"15px 16px",display:"flex",alignItems:"center",gap:12}}><div style={{width:46,height:46,borderRadius:"50%",background:upi.bankColor,color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,fontWeight:700,flexShrink:0,boxShadow:`0 2px 8px ${upi.bankColor}50`}}>{upi.bank}</div><div style={{flex:1,minWidth:0}}><div style={{fontSize:15,fontWeight:700,color:T.text}}>{upi.phone}</div><div style={{fontSize:12,color:T.text2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{upi.handle}</div><div style={{display:"flex",alignItems:"center",gap:5,marginTop:4}}><div style={{width:6,height:6,borderRadius:"50%",background:upi.saleOn?T.success:T.border}}/><span style={{fontSize:11,fontWeight:600,color:upi.saleOn?T.success:T.text3}}>{upi.saleOn?"Active — Receiving":"Not selling"}</span></div></div><div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:6}}><Toggle on={upi.saleOn} onChange={()=>toggleSale(upi)}/><span style={{fontSize:10,fontWeight:700,color:upi.saleOn?T.success:T.text3}}>{upi.saleOn?"ON":"OFF"}</span></div></div>
          {upi.saleOn&&(<div style={{borderTop:`1px solid ${T.border}`,padding:"14px 16px",background:T.surface2}}><div style={{fontSize:11,fontWeight:700,color:T.text2,marginBottom:8,letterSpacing:.3}}>SELLING FROM</div>{fc?(<div style={{background:fc.light,borderRadius:12,padding:"12px 14px",border:`1.5px solid ${fc.color}30`,display:"flex",alignItems:"center",gap:10,marginBottom:10}}><span style={{fontSize:24}}>{fc.emoji}</span><div style={{flex:1}}><div style={{fontSize:13,fontWeight:700,color:fc.color}}>{fc.name}</div><div style={{fontSize:11,color:T.text2}}>₹{fc.rate}/USDT · {f2(funds[upi.fund]||0)} USDT left</div></div><div onClick={()=>setFundModal(upi.id)} className="tap" style={{background:"#fff",borderRadius:9,padding:"5px 12px",fontSize:11,fontWeight:700,color:T.primary,cursor:"pointer",border:`1px solid ${T.border}`,flexShrink:0}}>Change</div></div>):(<div onClick={()=>setFundModal(upi.id)} className="tap" style={{background:T.warningLight,border:`1.5px dashed ${T.warning}`,borderRadius:12,padding:"12px 14px",textAlign:"center",cursor:"pointer",marginBottom:10}}><div style={{fontSize:13,fontWeight:700,color:T.warning}}>⚠️ No Fund Selected</div><div style={{fontSize:11,color:T.text2,marginTop:3}}>Tap to select a fund to sell from</div></div>)}{fc&&(<Btn onClick={()=>setPayModal(upi)} color={T.success} disabled={saving}>{saving?<div style={{display:"flex",justifyContent:"center"}}><Spinner/></div>:"💰 Payment Received? Record It"}</Btn>)}{(upi.received||0)>0&&(<div style={{marginTop:8,background:T.successLight,borderRadius:10,padding:"9px 13px",textAlign:"center"}}><span style={{fontSize:13,fontWeight:700,color:T.success}}>✅ Total Received: ₹{f2(upi.received)}</span></div>)}</div>)}
          <div style={{borderTop:`1px solid ${T.border}`,padding:"9px 16px",display:"flex",justifyContent:"flex-end"}}><span onClick={()=>handleRemoveUpi(upi.id)} className="tap" style={{fontSize:11,color:T.danger,fontWeight:600,cursor:"pointer"}}>🗑 Remove Account</span></div>
        </Card>);})}
        <Btn onClick={()=>setAddModal(true)}>➕ Add New UPI Account</Btn>
      </div>
      <InfoSection title="How UPI Selling Works" items={[{q:"How do I start receiving?",a:"Toggle ON → select fund → wait for buyer to send INR → tap Payment Received → enter amount → confirm. USDT auto-deducts from your selected fund."},{q:"Multiple UPI accounts?",a:"Yes! Add multiple UPIs, enable sale on all, each linked to different funds. This maximizes daily volume."},{q:"When to confirm?",a:"Only confirm AFTER INR is actually in your bank account. Check your UPI app first, then record here."},{q:"Which fund to link?",a:"Regular orders → Mix Fund. Gaming buyers → Gaming Fund. Large premium orders → High Risk Fund at ₹109.8."}]}/>
      <div style={{height:20}}/>
    </div>
  );
}

function TeamPage({showToast}){
  const [copied,setCopied]=useState(false);
  const copy=txt=>{navigator.clipboard?.writeText(txt).catch(()=>{});setCopied(true);setTimeout(()=>setCopied(false),2200);showToast("Invite link copied!");};
  return(<div className="page-in"><div style={{background:`linear-gradient(160deg,${T.dark},${T.dark2})`,padding:"22px 18px 24px"}}><div style={{fontSize:11,color:"rgba(255,255,255,.5)",fontWeight:600,letterSpacing:1,marginBottom:6}}>YOUR TEAM</div><div style={{fontSize:22,fontWeight:800,color:"#fff",marginBottom:16}}>Referral & Commission</div><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>{[{v:"3.12",l:"Total Commission",c:T.gold},{v:"1040",l:"Team Recharge",c:"#60A5FA"}].map(s=>(<div key={s.l} style={{background:"rgba(255,255,255,.07)",borderRadius:14,padding:"14px"}}><div style={{fontSize:26,fontWeight:900,color:s.c}}>{s.v}</div><div style={{fontSize:11,color:"rgba(255,255,255,.45)",marginTop:3}}>{s.l}</div></div>))}</div><div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>{[{v:"5",l:"Members"},{v:"0",l:"Quota (A)"},{v:"0",l:"Quota (A+B)"}].map(s=>(<div key={s.l} style={{background:"rgba(255,255,255,.06)",borderRadius:11,padding:"10px 12px"}}><div style={{fontSize:18,fontWeight:800,color:"#fff"}}>{s.v}</div><div style={{fontSize:10,color:"rgba(255,255,255,.4)",marginTop:2}}>{s.l}</div></div>))}</div></div><Card style={{margin:"14px 16px",padding:"16px"}}><div style={{fontSize:13,fontWeight:800,color:T.text,marginBottom:10}}>💰 Commission Structure</div>{[{level:"Level 1 (Direct referral)",rate:"0.3%",color:T.gold},{level:"Level 2 (Their referrals)",rate:"0.1%",color:T.primary},{level:"Level 3 (Deep network)",rate:"0.05%",color:T.success}].map((c,i)=>(<div key={i} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"9px 0",borderBottom:i<2?`1px solid ${T.border}`:"none"}}><div style={{fontSize:13,fontWeight:600,color:T.text}}>{c.level}</div><div style={{fontSize:15,fontWeight:800,color:c.color}}>{c.rate}</div></div>))}</Card><Card style={{margin:"0 16px 12px",padding:"16px"}}><div style={{fontSize:13,fontWeight:800,color:T.text,marginBottom:10}}>🔗 Your Invite Link</div><div style={{background:T.bg,borderRadius:12,padding:"12px 14px",display:"flex",alignItems:"center",gap:10}}><div style={{flex:1,fontSize:12,color:T.text2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>swiftpay.app/regist?code=2invitguzd</div><button onClick={()=>copy("swiftpay.app/regist?code=2invitguzd")} className="tap" style={{background:copied?T.success:T.primary,color:"#fff",border:"none",borderRadius:9,padding:"7px 14px",fontSize:12,fontWeight:700,cursor:"pointer",flexShrink:0,transition:"background .2s"}}>{copied?"✓":"Copy"}</button></div></Card><InfoSection title="About the Referral Program" items={[{q:"How does commission work?",a:"When someone you invite deposits USDT, you earn 0.3% instantly. If they invite others, you earn 0.1% (Level 2) and 0.05% (Level 3) — automatically forever."},{q:"When is commission credited?",a:"Instantly when your referred user makes a successful USDT deposit. No minimum payout threshold."},{q:"Can I withdraw commission?",a:"Yes, from Me → Token History anytime. Minimum withdrawal: 50 USDT."}]}/><div style={{height:20}}/></div>);
}

function MePage({user,funds,setTab,handleSignOut}){
  const totalUsdt=Object.values(funds).reduce((a,b)=>a+(b||0),0);const [signingOut,setSigningOut]=useState(false);
  const doSignOut=async()=>{setSigningOut(true);await handleSignOut();};
  const menu=[{icon:"🔄",label:"Recharge History",sub:"All your USDT deposits"},{icon:"🪙",label:"Token History",sub:"Commission & withdrawals"},{icon:"💳",label:"Bank Card",sub:"Linked withdrawal cards"},{icon:"🌐",label:"Languages",sub:"English",right:true},{icon:"🔐",label:"Google Auth",sub:"2FA security"},{icon:"💬",label:"Contact Us",sub:"24/7 support chat"},{icon:"📋",label:"Terms & Conditions",sub:"Platform rules"}];
  return(<div className="page-in"><div style={{background:`linear-gradient(160deg,${T.primary} 0%,#4F46E5 100%)`,padding:"26px 18px 24px",position:"relative",overflow:"hidden"}}><div style={{position:"absolute",top:-30,right:-30,width:160,height:160,borderRadius:"50%",background:"rgba(255,255,255,.08)"}}/><div style={{display:"flex",alignItems:"center",gap:14,marginBottom:20}}>{user?.photoURL?<img src={user.photoURL} alt="" style={{width:58,height:58,borderRadius:"50%",border:"3px solid rgba(255,255,255,.3)",flexShrink:0}}/>:<div style={{width:58,height:58,borderRadius:"50%",background:"rgba(255,255,255,.2)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:26}}>👤</div>}<div><div style={{fontSize:17,fontWeight:800,color:"#fff"}}>{user?.displayName||"User"}</div><div style={{fontSize:12,color:"rgba(255,255,255,.65)",marginTop:2}}>{user?.email}</div><div style={{display:"flex",alignItems:"center",gap:6,marginTop:5}}><Pill color="#fff">VERIFIED</Pill><Pill color="#34D399">GOOGLE</Pill></div></div></div><div style={{background:"rgba(255,255,255,.15)",borderRadius:16,padding:"14px 16px",display:"flex",justifyContent:"space-between",alignItems:"center",backdropFilter:"blur(8px)"}}><div><div style={{fontSize:11,color:"rgba(255,255,255,.55)",fontWeight:600,marginBottom:4}}>TOTAL HOLDINGS</div><div style={{fontSize:26,fontWeight:900,color:"#fff"}}>{f2(totalUsdt)} <span style={{fontSize:14,fontWeight:600,color:"rgba(255,255,255,.65)"}}>USDT</span></div><div style={{fontSize:11,color:"rgba(255,255,255,.5)",marginTop:2}}>Reward ratio: 2%</div></div><div onClick={()=>setTab("deposit")} className="tap" style={{background:"rgba(255,255,255,.25)",borderRadius:22,padding:"10px 18px",cursor:"pointer"}}><div style={{fontSize:13,fontWeight:700,color:"#fff"}}>Top Up</div></div></div></div>
  <div style={{margin:"14px 16px 0",display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>{Object.values(FUNDS_CONFIG).map(f=>(<div key={f.id} style={{background:T.surface,borderRadius:14,padding:"12px 10px",textAlign:"center",boxShadow:"0 2px 10px rgba(15,23,42,.06)",borderTop:`3px solid ${f.color}`}}><div style={{fontSize:18}}>{f.emoji}</div><div style={{fontSize:13,fontWeight:800,color:f.color,marginTop:4}}>{f2(funds[f.id]||0)}</div><div style={{fontSize:9,color:T.text3,marginTop:2}}>USDT</div></div>))}</div>
  <div onClick={()=>setTab("team")} className="tap" style={{margin:"12px 16px 0",background:T.dark,borderRadius:16,padding:"16px",display:"flex",alignItems:"center",gap:14,cursor:"pointer"}}><div style={{fontSize:36}}>🎁</div><div style={{flex:1}}><div style={{fontSize:15,fontWeight:700,color:"#fff"}}>Invite & Earn Commission</div><div style={{fontSize:12,color:"#94A3B8",marginTop:2}}>Up to 0.3% on every referral deposit</div></div><span style={{color:"#60A5FA",fontSize:18}}>›</span></div>
  <Card style={{margin:"12px 16px 0"}}>{menu.map((item,i)=>(<div key={i} className="tap" style={{padding:"14px 16px",display:"flex",alignItems:"center",gap:12,borderBottom:i<menu.length-1?`1px solid ${T.border}`:"none",cursor:"pointer"}}><div style={{width:38,height:38,borderRadius:11,background:T.primaryLight,display:"flex",alignItems:"center",justifyContent:"center",fontSize:17,flexShrink:0}}>{item.icon}</div><div style={{flex:1}}><div style={{fontSize:14,fontWeight:600,color:T.text}}>{item.label}</div><div style={{fontSize:11,color:T.text3,marginTop:1}}>{item.sub}</div></div>{item.right&&<span style={{fontSize:12,color:T.text2,fontWeight:600}}>English</span>}<span style={{color:T.text3,fontSize:16}}>›</span></div>))}</Card>
  <div style={{margin:"12px 16px 0"}}><button onClick={doSignOut} disabled={signingOut} className="tap" style={{width:"100%",background:T.dangerLight,color:T.danger,border:`1.5px solid ${T.danger}20`,borderRadius:14,padding:"14px",fontSize:14,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:10}}>{signingOut?<><Spinner/><span style={{color:T.danger}}>Signing out...</span></>:<>🚪 Sign Out</>}</button></div>
  <InfoSection title="Account & Security" items={[{q:"How is my account secured?",a:"Protected by Google OAuth 2.0 — no passwords stored. Enable 2FA via Google Authentication in the menu above."},{q:"How to withdraw earnings?",a:"Go to Token History → withdrawal option → enter TRC-20 wallet. Min 50 USDT. Fee: 1 USDT."},{q:"How to contact support?",a:"Tap Contact Us for live support chat. Response within 5 min (9 AM–11 PM IST). Support chat only — not WhatsApp."}]}/>
  <div style={{height:20}}/></div>);
}

const NAV=[{id:"home",icon:"🏠",label:"Home"},{id:"deposit",icon:"💳",label:"Deposit"},{id:"upi",icon:"📱",label:"UPI"},{id:"team",icon:"👥",label:"Team"},{id:"me",icon:"👤",label:"Me"}];

export default function App(){
  const [authState,setAuthState]=useState("loading");
  const [user,setUser]=useState(null);
  const [tab,setTab]=useState("home");
  const [funds,setFunds]=useState(INIT_FUNDS);
  const [upiList,setUpiList]=useState([]);
  const [txHistory,setTxHistory]=useState([]);
  const [toast,setToast]=useState(null);
  const showToast=useCallback((msg,type="success")=>{setToast({msg,type});setTimeout(()=>setToast(null),3000);},[]);

  useEffect(()=>{
    const unsub=onAuthStateChanged(auth,async fbUser=>{
      if(fbUser){setUser(fbUser);const data=await initUserDoc(fbUser.uid,fbUser);if(data?.funds)setFunds(data.funds);setAuthState("authenticated");}
      else{setUser(null);setAuthState("unauthenticated");}
    });
    return()=>unsub();
  },[]);

  useEffect(()=>{
    if(!user)return;
    const unsub=onSnapshot(query(collection(db,"users",user.uid,"upiAccounts")),snap=>{setUpiList(snap.docs.map(d=>({id:d.id,...d.data()})));});
    return()=>unsub();
  },[user]);

  useEffect(()=>{
    if(!user)return;
    const unsub=onSnapshot(query(collection(db,"users",user.uid,"transactions"),orderBy("createdAt","desc")),snap=>{setTxHistory(snap.docs.map(d=>({id:d.id,...d.data()})));});
    return()=>unsub();
  },[user]);

  useEffect(()=>{
    if(!user)return;
    const unsub=onSnapshot(doc(db,"users",user.uid),snap=>{if(snap.exists()&&snap.data()?.funds)setFunds(snap.data().funds);});
    return()=>unsub();
  },[user]);

  const handleSignOut=async()=>{await signOut(auth);setUser(null);setFunds(INIT_FUNDS);setUpiList([]);setTxHistory([]);setTab("home");};

  if(authState==="loading")return(
    <><style>{CSS}</style>
    <div style={{minHeight:"100vh",background:`linear-gradient(160deg,${T.dark},${T.dark2})`,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:20,fontFamily:"Inter,sans-serif"}}>
      <div style={{width:64,height:64,borderRadius:18,background:"linear-gradient(135deg,#1847F0,#4F46E5)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:30}}>⚡</div>
      <div style={{fontSize:22,fontWeight:900,color:"#fff"}}>SwiftPay</div>
      <div className="spin" style={{width:32,height:32,borderRadius:"50%",border:"3px solid rgba(255,255,255,.1)",borderTop:"3px solid #1847F0"}}/>
      <div style={{fontSize:13,color:"rgba(255,255,255,.4)"}}>Loading your account...</div>
    </div></>
  );
  if(authState==="unauthenticated")return <LoginPage/>;
  const activeSaleCount=upiList.filter(u=>u.saleOn).length;
  return(
    <><style>{CSS}</style>
    <div style={{maxWidth:430,margin:"0 auto",minHeight:"100vh",background:T.bg,fontFamily:"'Inter','Segoe UI',sans-serif",position:"relative",paddingBottom:80}}>
      <Toast {...(toast||{})}/>
      <div style={{background:T.surface,padding:"12px 18px 11px",display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:`1px solid ${T.border}`,position:"sticky",top:0,zIndex:50,boxShadow:"0 1px 10px rgba(15,23,42,.07)"}}>
        <div style={{fontSize:20,fontWeight:900,background:`linear-gradient(135deg,${T.primary},${T.gold})`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>⚡ SwiftPay</div>
        <div style={{display:"flex",gap:8,alignItems:"center"}}>
          {activeSaleCount>0&&<div style={{background:T.successLight,color:T.success,borderRadius:20,padding:"3px 10px",fontSize:11,fontWeight:700,border:`1px solid ${T.success}30`}}>{activeSaleCount} Live</div>}
          {user?.photoURL&&<img src={user.photoURL} alt="" style={{width:30,height:30,borderRadius:"50%",border:`2px solid ${T.primary}20`}}/>}
        </div>
      </div>
      {tab==="home"    &&<HomePage    funds={funds} txHistory={txHistory} setTab={setTab} user={user}/>}
      {tab==="deposit" &&<DepositPage funds={funds}/>}
      {tab==="upi"     &&<UpiPage     uid={user.uid} upiList={upiList} funds={funds} setFunds={setFunds} setTxHistory={setTxHistory} showToast={showToast}/>}
      {tab==="team"    &&<TeamPage    showToast={showToast}/>}
      {tab==="me"      &&<MePage      user={user} funds={funds} setTab={setTab} handleSignOut={handleSignOut}/>}
      <div style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:430,background:T.surface,borderTop:`1px solid ${T.border}`,display:"flex",justifyContent:"space-around",padding:"8px 0 14px",zIndex:100,boxShadow:"0 -4px 24px rgba(15,23,42,.09)"}}>
        {NAV.map(item=>(<div key={item.id} onClick={()=>setTab(item.id)} className="tap" style={{display:"flex",flexDirection:"column",alignItems:"center",gap:3,cursor:"pointer",padding:"2px 10px",minWidth:52}}><div style={{fontSize:22,filter:tab===item.id?"none":"grayscale(0.3)"}}>{item.icon}</div><span style={{fontSize:10,fontWeight:700,color:tab===item.id?T.primary:T.text3,transition:"color .2s"}}>{item.label}</span>{tab===item.id&&<div style={{width:16,height:3,borderRadius:2,background:T.primary,marginTop:-1}}/>}</div>))}
      </div>
    </div></>
  );
}
