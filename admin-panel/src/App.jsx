import { useState, useEffect } from "react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

/* ═══════════════════════════════════════════════════════
   DESIGN TOKENS
═══════════════════════════════════════════════════════ */
const C = {
  sidebar: "#0F172A", sidebarHover: "#1E293B", sidebarActive: "#1847F0",
  bg: "#F1F5F9", surface: "#FFFFFF", surface2: "#F8FAFF",
  primary: "#1847F0", primaryLight: "#EEF2FF",
  success: "#059669", successLight: "#ECFDF5",
  warning: "#D97706", warningLight: "#FFFBEB",
  danger: "#DC2626", dangerLight: "#FEF2F2",
  gold: "#F59E0B",
  text: "#0F172A", text2: "#475569", text3: "#94A3B8",
  border: "#E2E8F0",
  gaming: "#7C3AED", mix: "#1847F0", highrisk: "#DC2626",
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Inter','Segoe UI',sans-serif;background:${C.bg}}
  ::-webkit-scrollbar{width:4px;height:4px}
  ::-webkit-scrollbar-track{background:transparent}
  ::-webkit-scrollbar-thumb{background:#CBD5E0;border-radius:4px}
  @keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
  @keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}
  .fade-in{animation:fadeIn .25s ease}
  .tap:active{opacity:.8;transition:opacity .1s}
  input:focus,select:focus,textarea:focus{outline:none;border-color:${C.primary}!important;box-shadow:0 0 0 3px rgba(24,71,240,.1)!important}
  tr:hover td{background:#F8FAFF!important}
  table{border-collapse:collapse;width:100%}
`;

/* ═══════════════════════════════════════════════════════
   MOCK DATA
═══════════════════════════════════════════════════════ */
const MOCK_USERS = [
  { id:"10113509", phone:"9876543210", email:"user1@mail.com", balance:415.50, fund:"mix",    status:"active",  joined:"2025-01-10", totalRecharge:1250, kycDone:true },
  { id:"10133713", phone:"8765432109", email:"user2@mail.com", balance:320.00, fund:"gaming", status:"active",  joined:"2025-01-15", totalRecharge:320,  kycDone:true },
  { id:"10150502", phone:"7654321098", email:"user3@mail.com", balance:280.00, fund:"highrisk",status:"active", joined:"2025-01-18", totalRecharge:580,  kycDone:false},
  { id:"10161904", phone:"6543210987", email:"user4@mail.com", balance:0,      fund:"mix",    status:"banned",  joined:"2025-01-20", totalRecharge:1040, kycDone:true },
  { id:"10172331", phone:"5432109876", email:"user5@mail.com", balance:180.00, fund:"gaming", status:"active",  joined:"2025-01-22", totalRecharge:180,  kycDone:false},
  { id:"10188045", phone:"4321098765", email:"user6@mail.com", balance:95.50,  fund:"mix",    status:"pending", joined:"2025-01-25", totalRecharge:95,   kycDone:false},
  { id:"10199012", phone:"3210987654", email:"user7@mail.com", balance:720.00, fund:"highrisk",status:"active", joined:"2025-01-28", totalRecharge:2100, kycDone:true },
  { id:"10205567", phone:"2109876543", email:"user8@mail.com", balance:55.00,  fund:"mix",    status:"active",  joined:"2025-02-01", totalRecharge:55,   kycDone:true },
];

const MOCK_TRANSACTIONS = [
  { id:"TX001", userId:"10113509", upi:"qwerty@naviaxis",   inr:5350, usdt:50,   fund:"Mix Fund",      rate:107.1, time:"10:24 AM", date:"2025-06-12", status:"completed" },
  { id:"TX002", userId:"10133713", upi:"kulvinder@ybl",     inr:3165, usdt:30,   fund:"Gaming Fund",   rate:105.5, time:"11:05 AM", date:"2025-06-12", status:"completed" },
  { id:"TX003", userId:"10150502", upi:"harsh@paytm",       inr:10980,usdt:100,  fund:"High Risk",     rate:109.8, time:"11:45 AM", date:"2025-06-12", status:"completed" },
  { id:"TX004", userId:"10199012", upi:"ravi@gpay",         inr:2142, usdt:20,   fund:"Mix Fund",      rate:107.1, time:"12:10 PM", date:"2025-06-12", status:"pending"   },
  { id:"TX005", userId:"10113509", upi:"qwerty@naviaxis",   inr:5490, usdt:50,   fund:"High Risk",     rate:109.8, time:"01:22 PM", date:"2025-06-12", status:"completed" },
  { id:"TX006", userId:"10205567", upi:"amit@sbi",          inr:1071, usdt:10,   fund:"Mix Fund",      rate:107.1, time:"02:15 PM", date:"2025-06-11", status:"completed" },
  { id:"TX007", userId:"10172331", upi:"nisha@icici",       inr:4220, usdt:40,   fund:"Gaming Fund",   rate:105.5, time:"03:40 PM", date:"2025-06-11", status:"failed"    },
  { id:"TX008", userId:"10188045", upi:"priya@bhim",        inr:2140, usdt:20,   fund:"Mix Fund",      rate:107.1, time:"04:55 PM", date:"2025-06-11", status:"completed" },
];

const MOCK_DEPOSITS = [
  { id:"DEP001", userId:"10113509", usdt:500,  network:"TRC-20", txHash:"TXabc123...f9d2", time:"09:10 AM", date:"2025-06-12", status:"confirmed" },
  { id:"DEP002", userId:"10199012", usdt:1000, network:"TRC-20", txHash:"TXdef456...a8c1", time:"10:30 AM", date:"2025-06-12", status:"pending"   },
  { id:"DEP003", userId:"10133713", usdt:200,  network:"ERC-20", txHash:"0xabc...def123",  time:"11:00 AM", date:"2025-06-12", status:"confirmed" },
  { id:"DEP004", userId:"10150502", usdt:300,  network:"TRC-20", txHash:"TXghi789...b3e4", time:"12:45 PM", date:"2025-06-12", status:"pending"   },
  { id:"DEP005", userId:"10172331", usdt:150,  network:"TRC-20", txHash:"TXjkl012...c5f6", time:"02:00 PM", date:"2025-06-11", status:"confirmed" },
  { id:"DEP006", userId:"10205567", usdt:50,   network:"TRC-20", txHash:"TXmno345...d7g8", time:"03:30 PM", date:"2025-06-11", status:"failed"    },
];

const MOCK_WITHDRAWALS = [
  { id:"WD001", userId:"10113509", usdt:100, wallet:"TUsn9b...D9U2", network:"TRC-20", fee:1,   date:"2025-06-12", time:"09:45 AM", status:"completed" },
  { id:"WD002", userId:"10199012", usdt:500, wallet:"TUab12...X3Y4", network:"TRC-20", fee:1,   date:"2025-06-12", time:"11:20 AM", status:"pending"   },
  { id:"WD003", userId:"10133713", usdt:200, wallet:"0xdef...789abc", network:"ERC-20", fee:8,  date:"2025-06-11", time:"02:10 PM", status:"pending"   },
  { id:"WD004", userId:"10150502", usdt:250, wallet:"TUcd34...Z5W6", network:"TRC-20", fee:1,   date:"2025-06-11", time:"04:00 PM", status:"completed" },
];

const MOCK_UPI = [
  { id:"UPI001", userId:"10113509", phone:"8670899298", handle:"qwertyuio@naviaxis", bank:"NaviAxis", saleOn:true,  fund:"Mix Fund",      rate:107.1, received:10720 },
  { id:"UPI002", userId:"10113509", phone:"9729208780", handle:"kulvinder@ybl",      bank:"PhonePe",  saleOn:false, fund:null,            rate:null,  received:0     },
  { id:"UPI003", userId:"10199012", phone:"9876543210", handle:"ravi@gpay",          bank:"GPay",     saleOn:true,  fund:"High Risk Fund", rate:109.8, received:21960 },
  { id:"UPI004", userId:"10133713", phone:"8765432109", handle:"harsh@paytm",        bank:"Paytm",    saleOn:true,  fund:"Gaming Fund",    rate:105.5, received:4220  },
  { id:"UPI005", userId:"10172331", phone:"7654321098", handle:"nisha@icici",        bank:"ICICI",    saleOn:false, fund:null,             rate:null,  received:0     },
];

const CHART_VOLUME = [
  { day:"Mon", volume:12400, txns:8  },
  { day:"Tue", volume:18200, txns:14 },
  { day:"Wed", volume:9800,  txns:7  },
  { day:"Thu", volume:24600, txns:19 },
  { day:"Fri", volume:31200, txns:24 },
  { day:"Sat", volume:28900, txns:21 },
  { day:"Sun", volume:19400, txns:15 },
];

const FUND_DIST = [
  { name:"Mix Fund",      value:415.5, color:C.mix     },
  { name:"Gaming Fund",   value:500,   color:C.gaming  },
  { name:"High Risk Fund",value:575,   color:C.highrisk},
];

const NAV_ITEMS = [
  { id:"dashboard",    icon:"📊", label:"Dashboard"    },
  { id:"users",        icon:"👥", label:"Users"        },
  { id:"transactions", icon:"🔄", label:"Transactions" },
  { id:"deposits",     icon:"⬆️", label:"Deposits"     },
  { id:"withdrawals",  icon:"⬇️", label:"Withdrawals"  },
  { id:"funds",        icon:"💼", label:"Fund Manager" },
  { id:"upi",          icon:"📱", label:"UPI Accounts" },
  { id:"announcements",icon:"📢", label:"Announcements"},
  { id:"settings",     icon:"⚙️", label:"Settings"     },
];

/* ═══════════════════════════════════════════════════════
   HELPERS
═══════════════════════════════════════════════════════ */
const f2 = n => parseFloat(n||0).toFixed(2);

function StatusBadge({ status }) {
  const map = {
    active:    { bg:"#ECFDF5", color:"#059669", label:"Active"    },
    pending:   { bg:"#FFFBEB", color:"#D97706", label:"Pending"   },
    banned:    { bg:"#FEF2F2", color:"#DC2626", label:"Banned"    },
    completed: { bg:"#ECFDF5", color:"#059669", label:"Completed" },
    confirmed: { bg:"#ECFDF5", color:"#059669", label:"Confirmed" },
    failed:    { bg:"#FEF2F2", color:"#DC2626", label:"Failed"    },
    processing:{ bg:"#EEF2FF", color:"#1847F0", label:"Processing"},
  };
  const s = map[status] || map.pending;
  return (
    <span style={{ background:s.bg, color:s.color, borderRadius:20, padding:"3px 10px", fontSize:11, fontWeight:700 }}>
      {s.label}
    </span>
  );
}

function KPICard({ icon, label, value, sub, color="#1847F0", trend }) {
  return (
    <div style={{ background:C.surface, borderRadius:16, padding:"20px", boxShadow:"0 2px 12px rgba(15,23,42,.06)", borderTop:`3px solid ${color}` }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <div style={{ fontSize:12, color:C.text2, fontWeight:600, marginBottom:8 }}>{label}</div>
          <div style={{ fontSize:28, fontWeight:900, color:C.text, letterSpacing:-1 }}>{value}</div>
          {sub && <div style={{ fontSize:12, color:C.text3, marginTop:4 }}>{sub}</div>}
        </div>
        <div style={{ width:48, height:48, borderRadius:14, background:`${color}15`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>
          {icon}
        </div>
      </div>
      {trend !== undefined && (
        <div style={{ marginTop:12, fontSize:12, color:trend>=0?C.success:C.danger, fontWeight:600 }}>
          {trend>=0?"▲":"▼"} {Math.abs(trend)}% from yesterday
        </div>
      )}
    </div>
  );
}

function SectionHeader({ title, sub, action, onAction }) {
  return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20 }}>
      <div>
        <div style={{ fontSize:20, fontWeight:800, color:C.text }}>{title}</div>
        {sub && <div style={{ fontSize:13, color:C.text2, marginTop:2 }}>{sub}</div>}
      </div>
      {action && (
        <button onClick={onAction} className="tap" style={{ background:C.primary, color:"#fff", border:"none", borderRadius:10, padding:"9px 18px", fontSize:13, fontWeight:700, cursor:"pointer" }}>
          {action}
        </button>
      )}
    </div>
  );
}

function Table({ cols, rows, renderRow }) {
  return (
    <div style={{ overflowX:"auto" }}>
      <table>
        <thead>
          <tr style={{ background:C.surface2 }}>
            {cols.map((c,i) => (
              <th key={i} style={{ padding:"11px 16px", textAlign:"left", fontSize:11, fontWeight:700, color:C.text3, letterSpacing:.5, borderBottom:`1px solid ${C.border}`, whiteSpace:"nowrap" }}>
                {c.toUpperCase()}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row,i) => (
            <tr key={i} style={{ borderBottom:`1px solid ${C.border}` }}>
              {renderRow(row, i)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TD({ children, style={} }) {
  return <td style={{ padding:"12px 16px", fontSize:13, color:C.text, ...style }}>{children}</td>;
}

function Modal({ title, children, onClose }) {
  return (
    <div onClick={onClose} style={{ position:"fixed", inset:0, background:"rgba(15,23,42,.6)", zIndex:200, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
      <div onClick={e=>e.stopPropagation()} className="fade-in" style={{ background:C.surface, borderRadius:20, padding:28, width:"100%", maxWidth:520, maxHeight:"90vh", overflowY:"auto", boxShadow:"0 20px 60px rgba(0,0,0,.25)" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
          <div style={{ fontSize:17, fontWeight:800, color:C.text }}>{title}</div>
          <button onClick={onClose} style={{ background:"transparent", border:"none", cursor:"pointer", fontSize:20, color:C.text3 }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function FormRow({ label, children }) {
  return (
    <div style={{ marginBottom:16 }}>
      <label style={{ display:"block", fontSize:12, fontWeight:600, color:C.text2, marginBottom:6 }}>{label}</label>
      {children}
    </div>
  );
}

const inputStyle = { width:"100%", border:`1.5px solid ${C.border}`, borderRadius:10, padding:"10px 13px", fontSize:14, color:C.text, background:C.surface, fontFamily:"inherit" };
const selectStyle = { ...inputStyle, cursor:"pointer" };

/* ═══════════════════════════════════════════════════════
   PAGES
═══════════════════════════════════════════════════════ */

function Dashboard() {
  const totalVolume = MOCK_TRANSACTIONS.filter(t=>t.status==="completed").reduce((a,b)=>a+b.inr,0);
  const totalUsdt = MOCK_DEPOSITS.filter(d=>d.status==="confirmed").reduce((a,b)=>a+b.usdt,0);
  return (
    <div className="fade-in">
      <SectionHeader title="Dashboard" sub="Welcome back, Admin. Here's what's happening today."/>

      {/* KPI Grid */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:24 }}>
        <KPICard icon="👥" label="Total Users"      value={MOCK_USERS.length}   sub={`${MOCK_USERS.filter(u=>u.status==="active").length} active`}  color={C.primary}  trend={12} />
        <KPICard icon="💰" label="Total INR Volume"  value={`₹${(totalVolume/1000).toFixed(1)}K`} sub="This week"       color={C.success}  trend={8}  />
        <KPICard icon="₮"  label="USDT Deposited"   value={`${totalUsdt} U`}    sub="All time"                           color={C.gaming}   trend={-3} />
        <KPICard icon="🔄" label="Transactions"      value={MOCK_TRANSACTIONS.length} sub={`${MOCK_TRANSACTIONS.filter(t=>t.status==="pending").length} pending`} color={C.warning} trend={5} />
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr", gap:20, marginBottom:24 }}>
        {/* Volume Chart */}
        <div style={{ background:C.surface, borderRadius:16, padding:"22px", boxShadow:"0 2px 12px rgba(15,23,42,.06)" }}>
          <div style={{ fontSize:15, fontWeight:800, color:C.text, marginBottom:4 }}>Weekly INR Volume</div>
          <div style={{ fontSize:12, color:C.text3, marginBottom:20 }}>Last 7 days trading activity</div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={CHART_VOLUME}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border}/>
              <XAxis dataKey="day" tick={{fontSize:11,fill:C.text3}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:11,fill:C.text3}} axisLine={false} tickLine={false} tickFormatter={v=>`₹${v/1000}K`}/>
              <Tooltip formatter={(v,n)=>[n==="volume"?`₹${v.toLocaleString()}`:v, n==="volume"?"Volume":"Transactions"]} contentStyle={{borderRadius:10,border:"none",boxShadow:"0 4px 16px rgba(0,0,0,.1)",fontSize:12}}/>
              <Line type="monotone" dataKey="volume" stroke={C.primary} strokeWidth={2.5} dot={{fill:C.primary,r:4}} activeDot={{r:6}}/>
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Fund Distribution */}
        <div style={{ background:C.surface, borderRadius:16, padding:"22px", boxShadow:"0 2px 12px rgba(15,23,42,.06)" }}>
          <div style={{ fontSize:15, fontWeight:800, color:C.text, marginBottom:4 }}>Fund Distribution</div>
          <div style={{ fontSize:12, color:C.text3, marginBottom:16 }}>USDT across all funds</div>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={FUND_DIST} cx="50%" cy="50%" innerRadius={42} outerRadius={65} paddingAngle={3} dataKey="value">
                {FUND_DIST.map((entry,i)=><Cell key={i} fill={entry.color}/>)}
              </Pie>
              <Tooltip formatter={(v)=>[`${v} USDT`]} contentStyle={{borderRadius:10,border:"none",fontSize:12}}/>
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display:"flex", flexDirection:"column", gap:6, marginTop:8 }}>
            {FUND_DIST.map(f=>(
              <div key={f.name} style={{ display:"flex", alignItems:"center", gap:8 }}>
                <div style={{ width:10, height:10, borderRadius:"50%", background:f.color, flexShrink:0 }}/>
                <span style={{ fontSize:12, color:C.text2, flex:1 }}>{f.name}</span>
                <span style={{ fontSize:12, fontWeight:700, color:C.text }}>{f.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
        {/* Recent Transactions */}
        <div style={{ background:C.surface, borderRadius:16, padding:"22px", boxShadow:"0 2px 12px rgba(15,23,42,.06)" }}>
          <div style={{ fontSize:15, fontWeight:800, color:C.text, marginBottom:16 }}>Recent Transactions</div>
          {MOCK_TRANSACTIONS.slice(0,5).map(tx=>(
            <div key={tx.id} style={{ display:"flex", justifyContent:"space-between", padding:"10px 0", borderBottom:`1px solid ${C.border}` }}>
              <div>
                <div style={{ fontSize:13, fontWeight:600, color:C.text }}>{tx.id}</div>
                <div style={{ fontSize:11, color:C.text3, marginTop:1 }}>{tx.upi} · {tx.time}</div>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontSize:13, fontWeight:700, color:C.success }}>₹{tx.inr.toLocaleString()}</div>
                <StatusBadge status={tx.status}/>
              </div>
            </div>
          ))}
        </div>

        {/* Pending Actions */}
        <div style={{ background:C.surface, borderRadius:16, padding:"22px", boxShadow:"0 2px 12px rgba(15,23,42,.06)" }}>
          <div style={{ fontSize:15, fontWeight:800, color:C.text, marginBottom:16 }}>Pending Actions</div>
          {[
            { label:"Deposit Approvals",  count:MOCK_DEPOSITS.filter(d=>d.status==="pending").length,     color:C.warning, icon:"⬆️" },
            { label:"Withdrawal Requests",count:MOCK_WITHDRAWALS.filter(w=>w.status==="pending").length,  color:C.danger,  icon:"⬇️" },
            { label:"KYC Verifications",  count:MOCK_USERS.filter(u=>!u.kycDone).length,                  color:C.primary, icon:"🪪" },
            { label:"Pending Transactions",count:MOCK_TRANSACTIONS.filter(t=>t.status==="pending").length,color:C.gaming,  icon:"🔄" },
          ].map(item=>(
            <div key={item.label} style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 0", borderBottom:`1px solid ${C.border}` }}>
              <div style={{ width:38, height:38, borderRadius:10, background:`${item.color}15`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>{item.icon}</div>
              <div style={{ flex:1, fontSize:14, fontWeight:600, color:C.text }}>{item.label}</div>
              <div style={{ background:item.color, color:"#fff", borderRadius:20, padding:"3px 10px", fontSize:12, fontWeight:800 }}>{item.count}</div>
            </div>
          ))}
          <div style={{ marginTop:12 }}>
            <div style={{ display:"flex", justifyContent:"space-between", padding:"10px 0", borderBottom:`1px solid ${C.border}` }}>
              <span style={{ fontSize:13, color:C.text2 }}>Active UPI Sales</span>
              <span style={{ fontSize:13, fontWeight:700, color:C.success }}>{MOCK_UPI.filter(u=>u.saleOn).length} accounts</span>
            </div>
            <div style={{ display:"flex", justifyContent:"space-between", padding:"10px 0" }}>
              <span style={{ fontSize:13, color:C.text2 }}>Total Users</span>
              <span style={{ fontSize:13, fontWeight:700, color:C.primary }}>{MOCK_USERS.length}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function UsersPage() {
  const [users, setUsers] = useState(MOCK_USERS);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [viewUser, setViewUser] = useState(null);
  const [editUser, setEditUser] = useState(null);

  const filtered = users.filter(u => {
    const matchSearch = u.id.includes(search) || u.phone.includes(search) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter==="all" || u.status===filter;
    return matchSearch && matchFilter;
  });

  const toggleBan = (id) => setUsers(p => p.map(u => u.id===id ? {...u, status: u.status==="banned"?"active":"banned"} : u));

  return (
    <div className="fade-in">
      <SectionHeader title="Users" sub={`${users.length} total users registered`} action="+ Add User"/>
      <div style={{ background:C.surface, borderRadius:16, boxShadow:"0 2px 12px rgba(15,23,42,.06)", overflow:"hidden" }}>
        {/* Filters */}
        <div style={{ padding:"16px 20px", borderBottom:`1px solid ${C.border}`, display:"flex", gap:12, alignItems:"center", flexWrap:"wrap" }}>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 Search by ID, phone, email..." style={{ ...inputStyle, flex:1, minWidth:200 }}/>
          <select value={filter} onChange={e=>setFilter(e.target.value)} style={{ ...selectStyle, width:160 }}>
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="banned">Banned</option>
          </select>
        </div>
        <Table
          cols={["User ID","Phone","Email","Balance","Fund","KYC","Status","Actions"]}
          rows={filtered}
          renderRow={(u)=>[
            <TD key="id"><span style={{ fontWeight:700, color:C.primary, fontSize:12 }}>{u.id}</span></TD>,
            <TD key="ph">{u.phone}</TD>,
            <TD key="em" style={{ color:C.text2 }}>{u.email}</TD>,
            <TD key="bal"><span style={{ fontWeight:700 }}>{f2(u.balance)} USDT</span></TD>,
            <TD key="fund"><span style={{ background:`${C[u.fund]}15`, color:C[u.fund], borderRadius:8, padding:"2px 8px", fontSize:11, fontWeight:600 }}>{u.fund}</span></TD>,
            <TD key="kyc">{u.kycDone ? <span style={{ color:C.success, fontWeight:700 }}>✓ Done</span> : <span style={{ color:C.danger, fontWeight:600 }}>✗ Pending</span>}</TD>,
            <TD key="st"><StatusBadge status={u.status}/></TD>,
            <TD key="ac">
              <div style={{ display:"flex", gap:6 }}>
                <button onClick={()=>setViewUser(u)} className="tap" style={{ background:C.primaryLight, color:C.primary, border:"none", borderRadius:7, padding:"5px 10px", fontSize:11, fontWeight:600, cursor:"pointer" }}>View</button>
                <button onClick={()=>toggleBan(u.id)} className="tap" style={{ background:u.status==="banned"?C.successLight:C.dangerLight, color:u.status==="banned"?C.success:C.danger, border:"none", borderRadius:7, padding:"5px 10px", fontSize:11, fontWeight:600, cursor:"pointer" }}>
                  {u.status==="banned"?"Unban":"Ban"}
                </button>
              </div>
            </TD>
          ]}
        />
        <div style={{ padding:"14px 20px", borderTop:`1px solid ${C.border}`, fontSize:12, color:C.text3 }}>
          Showing {filtered.length} of {users.length} users
        </div>
      </div>

      {viewUser && (
        <Modal title={`User Details — ${viewUser.id}`} onClose={()=>setViewUser(null)}>
          {[
            ["User ID", viewUser.id], ["Phone", viewUser.phone], ["Email", viewUser.email],
            ["Balance", `${f2(viewUser.balance)} USDT`], ["Fund Type", viewUser.fund],
            ["Total Recharge", `${viewUser.totalRecharge} USDT`], ["KYC Status", viewUser.kycDone?"Verified":"Pending"],
            ["Account Status", viewUser.status], ["Joined", viewUser.joined],
          ].map(([k,v])=>(
            <div key={k} style={{ display:"flex", justifyContent:"space-between", padding:"10px 0", borderBottom:`1px solid ${C.border}` }}>
              <span style={{ fontSize:13, color:C.text2, fontWeight:600 }}>{k}</span>
              <span style={{ fontSize:13, fontWeight:700, color:C.text }}>{v}</span>
            </div>
          ))}
          <div style={{ marginTop:16, display:"flex", gap:8 }}>
            <button onClick={()=>setViewUser(null)} className="tap" style={{ flex:1, background:C.primary, color:"#fff", border:"none", borderRadius:10, padding:"11px", fontSize:13, fontWeight:700, cursor:"pointer" }}>Edit User</button>
            <button onClick={()=>{toggleBan(viewUser.id);setViewUser(null);}} className="tap" style={{ flex:1, background:viewUser.status==="banned"?C.successLight:C.dangerLight, color:viewUser.status==="banned"?C.success:C.danger, border:"none", borderRadius:10, padding:"11px", fontSize:13, fontWeight:700, cursor:"pointer" }}>
              {viewUser.status==="banned"?"Unban User":"Ban User"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function TransactionsPage() {
  const [txns, setTxns] = useState(MOCK_TRANSACTIONS);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [fundFilter, setFundFilter] = useState("all");

  const filtered = txns.filter(t => {
    const ms = t.id.includes(search)||t.upi.includes(search)||t.userId.includes(search);
    const mf = filter==="all"||t.status===filter;
    const mff = fundFilter==="all"||t.fund.toLowerCase().includes(fundFilter);
    return ms&&mf&&mff;
  });
  const total = filtered.filter(t=>t.status==="completed").reduce((a,b)=>a+b.inr,0);

  return (
    <div className="fade-in">
      <SectionHeader title="Transactions" sub="All P2P payment records"/>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14, marginBottom:20 }}>
        <KPICard icon="✅" label="Completed"  value={txns.filter(t=>t.status==="completed").length} color={C.success}/>
        <KPICard icon="⏳" label="Pending"    value={txns.filter(t=>t.status==="pending").length}   color={C.warning}/>
        <KPICard icon="❌" label="Failed"     value={txns.filter(t=>t.status==="failed").length}    color={C.danger} />
      </div>
      <div style={{ background:C.surface, borderRadius:16, boxShadow:"0 2px 12px rgba(15,23,42,.06)", overflow:"hidden" }}>
        <div style={{ padding:"16px 20px", borderBottom:`1px solid ${C.border}`, display:"flex", gap:10, flexWrap:"wrap", alignItems:"center" }}>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 Search..." style={{ ...inputStyle, flex:1, minWidth:180 }}/>
          <select value={filter} onChange={e=>setFilter(e.target.value)} style={{ ...selectStyle, width:140 }}>
            <option value="all">All Status</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
          <select value={fundFilter} onChange={e=>setFundFilter(e.target.value)} style={{ ...selectStyle, width:150 }}>
            <option value="all">All Funds</option>
            <option value="gaming">Gaming</option>
            <option value="mix">Mix</option>
            <option value="high">High Risk</option>
          </select>
        </div>
        <Table
          cols={["TX ID","User ID","UPI Handle","INR Amount","USDT","Fund","Rate","Date","Status"]}
          rows={filtered}
          renderRow={(t)=>[
            <TD key="id"><span style={{ fontWeight:700, color:C.primary, fontSize:12 }}>{t.id}</span></TD>,
            <TD key="ui" style={{ color:C.text2, fontSize:12 }}>{t.userId}</TD>,
            <TD key="upi" style={{ fontSize:12 }}>{t.upi}</TD>,
            <TD key="inr"><span style={{ fontWeight:700, color:C.success }}>₹{t.inr.toLocaleString()}</span></TD>,
            <TD key="usdt"><span style={{ fontWeight:600 }}>{t.usdt} ₮</span></TD>,
            <TD key="fund" style={{ fontSize:11 }}>{t.fund}</TD>,
            <TD key="rate" style={{ fontSize:12 }}>₹{t.rate}</TD>,
            <TD key="date" style={{ fontSize:11, color:C.text2 }}>{t.date} {t.time}</TD>,
            <TD key="st"><StatusBadge status={t.status}/></TD>,
          ]}
        />
        <div style={{ padding:"14px 20px", borderTop:`1px solid ${C.border}`, display:"flex", justifyContent:"space-between" }}>
          <span style={{ fontSize:12, color:C.text3 }}>Showing {filtered.length} records</span>
          <span style={{ fontSize:12, fontWeight:700, color:C.success }}>Total: ₹{total.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
}

function DepositsPage() {
  const [deps, setDeps] = useState(MOCK_DEPOSITS);
  const approve = id => setDeps(p=>p.map(d=>d.id===id?{...d,status:"confirmed"}:d));
  const reject  = id => setDeps(p=>p.map(d=>d.id===id?{...d,status:"failed"}:d));

  return (
    <div className="fade-in">
      <SectionHeader title="Deposits" sub="All USDT deposit requests"/>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14, marginBottom:20 }}>
        <KPICard icon="✅" label="Confirmed" value={deps.filter(d=>d.status==="confirmed").length} color={C.success}/>
        <KPICard icon="⏳" label="Pending"   value={deps.filter(d=>d.status==="pending").length}   color={C.warning}/>
        <KPICard icon="₮"  label="Total USDT" value={deps.filter(d=>d.status==="confirmed").reduce((a,b)=>a+b.usdt,0)} color={C.primary}/>
      </div>
      <div style={{ background:C.surface, borderRadius:16, boxShadow:"0 2px 12px rgba(15,23,42,.06)", overflow:"hidden" }}>
        <Table
          cols={["Deposit ID","User ID","USDT Amount","Network","TX Hash","Date","Status","Actions"]}
          rows={deps}
          renderRow={(d)=>[
            <TD key="id"><span style={{ fontWeight:700, color:C.primary, fontSize:12 }}>{d.id}</span></TD>,
            <TD key="ui" style={{ fontSize:12, color:C.text2 }}>{d.userId}</TD>,
            <TD key="am"><span style={{ fontWeight:700 }}>{d.usdt} ₮</span></TD>,
            <TD key="net"><span style={{ background:`${C.primary}15`, color:C.primary, borderRadius:8, padding:"2px 8px", fontSize:11, fontWeight:600 }}>{d.network}</span></TD>,
            <TD key="tx" style={{ fontSize:11, color:C.text3, maxWidth:140 }}><span style={{ overflow:"hidden", textOverflow:"ellipsis", display:"block" }}>{d.txHash}</span></TD>,
            <TD key="dt" style={{ fontSize:11, color:C.text2 }}>{d.date} {d.time}</TD>,
            <TD key="st"><StatusBadge status={d.status}/></TD>,
            <TD key="ac">
              {d.status==="pending" ? (
                <div style={{ display:"flex", gap:6 }}>
                  <button onClick={()=>approve(d.id)} className="tap" style={{ background:C.successLight, color:C.success, border:"none", borderRadius:7, padding:"5px 10px", fontSize:11, fontWeight:700, cursor:"pointer" }}>✓ Approve</button>
                  <button onClick={()=>reject(d.id)} className="tap" style={{ background:C.dangerLight, color:C.danger, border:"none", borderRadius:7, padding:"5px 10px", fontSize:11, fontWeight:700, cursor:"pointer" }}>✕ Reject</button>
                </div>
              ) : <span style={{ fontSize:12, color:C.text3 }}>—</span>}
            </TD>
          ]}
        />
      </div>
    </div>
  );
}

function WithdrawalsPage() {
  const [wds, setWds] = useState(MOCK_WITHDRAWALS);
  const approve = id => setWds(p=>p.map(w=>w.id===id?{...w,status:"completed"}:w));
  const reject  = id => setWds(p=>p.map(w=>w.id===id?{...w,status:"failed"}:w));

  return (
    <div className="fade-in">
      <SectionHeader title="Withdrawals" sub="USDT withdrawal requests from users"/>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14, marginBottom:20 }}>
        <KPICard icon="✅" label="Completed" value={wds.filter(w=>w.status==="completed").length} color={C.success}/>
        <KPICard icon="⏳" label="Pending"   value={wds.filter(w=>w.status==="pending").length}   color={C.warning}/>
        <KPICard icon="₮"  label="Pending USDT" value={wds.filter(w=>w.status==="pending").reduce((a,b)=>a+b.usdt,0)} color={C.danger}/>
      </div>
      <div style={{ background:C.surface, borderRadius:16, boxShadow:"0 2px 12px rgba(15,23,42,.06)", overflow:"hidden" }}>
        <Table
          cols={["WD ID","User ID","Amount","Fee","Net Amount","Wallet","Network","Date","Status","Actions"]}
          rows={wds}
          renderRow={(w)=>[
            <TD key="id"><span style={{ fontWeight:700, color:C.primary, fontSize:12 }}>{w.id}</span></TD>,
            <TD key="ui" style={{ fontSize:12, color:C.text2 }}>{w.userId}</TD>,
            <TD key="am"><span style={{ fontWeight:700 }}>{w.usdt} ₮</span></TD>,
            <TD key="fee" style={{ color:C.danger, fontWeight:600 }}>-{w.fee} ₮</TD>,
            <TD key="net"><span style={{ fontWeight:700, color:C.success }}>{w.usdt-w.fee} ₮</span></TD>,
            <TD key="wa" style={{ fontSize:11, color:C.text3 }}>{w.wallet}</TD>,
            <TD key="nw"><span style={{ background:`${C.primary}15`, color:C.primary, borderRadius:8, padding:"2px 8px", fontSize:11, fontWeight:600 }}>{w.network}</span></TD>,
            <TD key="dt" style={{ fontSize:11, color:C.text2 }}>{w.date} {w.time}</TD>,
            <TD key="st"><StatusBadge status={w.status}/></TD>,
            <TD key="ac">
              {w.status==="pending" ? (
                <div style={{ display:"flex", gap:6 }}>
                  <button onClick={()=>approve(w.id)} className="tap" style={{ background:C.successLight, color:C.success, border:"none", borderRadius:7, padding:"5px 10px", fontSize:11, fontWeight:700, cursor:"pointer" }}>✓ Approve</button>
                  <button onClick={()=>reject(w.id)} className="tap" style={{ background:C.dangerLight, color:C.danger, border:"none", borderRadius:7, padding:"5px 10px", fontSize:11, fontWeight:700, cursor:"pointer" }}>✕ Reject</button>
                </div>
              ) : <span style={{ fontSize:12, color:C.text3 }}>—</span>}
            </TD>
          ]}
        />
      </div>
    </div>
  );
}

function FundsPage() {
  const [funds, setFunds] = useState([
    { id:"gaming",   name:"Gaming Fund",    emoji:"🎮", rate:105.5, active:true,  minDeposit:50,  color:C.gaming,   totalBalance:500,   totalUsers:2 },
    { id:"mix",      name:"Mix Fund",       emoji:"⚖️", rate:107.1, active:true,  minDeposit:50,  color:C.mix,      totalBalance:415.5, totalUsers:4 },
    { id:"highrisk", name:"High Risk Fund", emoji:"🔥", rate:109.8, active:true,  minDeposit:50,  color:C.highrisk, totalBalance:575,   totalUsers:2 },
  ]);
  const [editing, setEditing] = useState(null);
  const [editData, setEditData] = useState({});

  const startEdit = f => { setEditing(f.id); setEditData({rate:f.rate, minDeposit:f.minDeposit}); };
  const saveEdit = id => {
    setFunds(p=>p.map(f=>f.id===id?{...f,rate:parseFloat(editData.rate)||f.rate,minDeposit:parseFloat(editData.minDeposit)||f.minDeposit}:f));
    setEditing(null);
  };
  const toggleFund = id => setFunds(p=>p.map(f=>f.id===id?{...f,active:!f.active}:f));

  return (
    <div className="fade-in">
      <SectionHeader title="Fund Manager" sub="Control rates, limits and status of all funds"/>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:20 }}>
        {funds.map(f=>(
          <div key={f.id} style={{ background:C.surface, borderRadius:18, overflow:"hidden", boxShadow:"0 2px 12px rgba(15,23,42,.06)", borderTop:`4px solid ${f.color}` }}>
            <div style={{ padding:"20px 20px 16px" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:14 }}>
                <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <span style={{ fontSize:28 }}>{f.emoji}</span>
                  <div>
                    <div style={{ fontSize:15, fontWeight:800, color:f.color }}>{f.name}</div>
                    <div style={{ fontSize:11, color:C.text3, marginTop:2 }}>{f.totalUsers} users · {f.totalBalance} USDT</div>
                  </div>
                </div>
                <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                  <span style={{ fontSize:11, fontWeight:600, color:f.active?C.success:C.text3 }}>{f.active?"ON":"OFF"}</span>
                  <div onClick={()=>toggleFund(f.id)} style={{ width:40, height:22, borderRadius:11, background:f.active?C.success:C.border, position:"relative", cursor:"pointer", transition:"background .2s" }}>
                    <div style={{ position:"absolute", top:2, left:f.active?20:2, width:18, height:18, borderRadius:"50%", background:"#fff", transition:"left .2s", boxShadow:"0 1px 3px rgba(0,0,0,.2)" }}/>
                  </div>
                </div>
              </div>

              {editing===f.id ? (
                <>
                  <FormRow label="INR Rate per USDT">
                    <input style={inputStyle} type="number" step="0.1" value={editData.rate} onChange={e=>setEditData(p=>({...p,rate:e.target.value}))}/>
                  </FormRow>
                  <FormRow label="Minimum Deposit (USDT)">
                    <input style={inputStyle} type="number" value={editData.minDeposit} onChange={e=>setEditData(p=>({...p,minDeposit:e.target.value}))}/>
                  </FormRow>
                  <div style={{ display:"flex", gap:8 }}>
                    <button onClick={()=>saveEdit(f.id)} className="tap" style={{ flex:1, background:C.success, color:"#fff", border:"none", borderRadius:10, padding:"10px", fontSize:13, fontWeight:700, cursor:"pointer" }}>Save</button>
                    <button onClick={()=>setEditing(null)} className="tap" style={{ flex:1, background:C.border, color:C.text2, border:"none", borderRadius:10, padding:"10px", fontSize:13, fontWeight:600, cursor:"pointer" }}>Cancel</button>
                  </div>
                </>
              ) : (
                <>
                  {[["Current Rate",`₹${f.rate}/USDT`,f.color],["Min Deposit",`${f.minDeposit} USDT`,C.text],["Total Balance",`${f.totalBalance} USDT`,C.text],["Active Users",f.totalUsers,C.text]].map(([k,v,c])=>(
                    <div key={k} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:`1px solid ${C.border}` }}>
                      <span style={{ fontSize:12, color:C.text3 }}>{k}</span>
                      <span style={{ fontSize:13, fontWeight:700, color:c }}>{v}</span>
                    </div>
                  ))}
                  <button onClick={()=>startEdit(f)} className="tap" style={{ width:"100%", marginTop:14, background:`${f.color}15`, color:f.color, border:"none", borderRadius:10, padding:"10px", fontSize:13, fontWeight:700, cursor:"pointer" }}>
                    ✏️ Edit Rate & Limits
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Bar Chart */}
      <div style={{ background:C.surface, borderRadius:16, padding:"22px", boxShadow:"0 2px 12px rgba(15,23,42,.06)", marginTop:20 }}>
        <div style={{ fontSize:15, fontWeight:800, color:C.text, marginBottom:16 }}>Fund Balance Comparison</div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={funds}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.border}/>
            <XAxis dataKey="name" tick={{fontSize:11,fill:C.text3}} axisLine={false} tickLine={false}/>
            <YAxis tick={{fontSize:11,fill:C.text3}} axisLine={false} tickLine={false}/>
            <Tooltip contentStyle={{borderRadius:10,border:"none",boxShadow:"0 4px 16px rgba(0,0,0,.1)",fontSize:12}}/>
            <Bar dataKey="totalBalance" radius={[8,8,0,0]}>
              {funds.map((f,i)=><Cell key={i} fill={f.color}/>)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function UpiAccountsPage() {
  const [upiList, setUpiList] = useState(MOCK_UPI);
  const toggleSale = id => setUpiList(p=>p.map(u=>u.id===id?{...u,saleOn:!u.saleOn}:u));

  return (
    <div className="fade-in">
      <SectionHeader title="UPI Accounts" sub="All user UPI accounts across the platform"/>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14, marginBottom:20 }}>
        <KPICard icon="📱" label="Total Accounts" value={upiList.length}                    color={C.primary}/>
        <KPICard icon="✅" label="Active Sales"   value={upiList.filter(u=>u.saleOn).length} color={C.success}/>
        <KPICard icon="💰" label="Total Received" value={`₹${upiList.reduce((a,b)=>a+b.received,0).toLocaleString()}`} color={C.gold}/>
      </div>
      <div style={{ background:C.surface, borderRadius:16, boxShadow:"0 2px 12px rgba(15,23,42,.06)", overflow:"hidden" }}>
        <Table
          cols={["UPI ID","User ID","Phone","UPI Handle","Bank","Fund","Rate","Received","Sale Status","Toggle"]}
          rows={upiList}
          renderRow={(u)=>[
            <TD key="id"><span style={{ fontWeight:700, fontSize:12, color:C.primary }}>{u.id}</span></TD>,
            <TD key="ui" style={{ fontSize:12, color:C.text2 }}>{u.userId}</TD>,
            <TD key="ph">{u.phone}</TD>,
            <TD key="h" style={{ fontSize:12 }}>{u.handle}</TD>,
            <TD key="bk"><span style={{ background:`${C.primary}15`, color:C.primary, borderRadius:8, padding:"2px 8px", fontSize:11, fontWeight:600 }}>{u.bank}</span></TD>,
            <TD key="fn" style={{ fontSize:12 }}>{u.fund||<span style={{ color:C.text3 }}>None</span>}</TD>,
            <TD key="rt" style={{ fontSize:12 }}>{u.rate?`₹${u.rate}`:<span style={{ color:C.text3 }}>—</span>}</TD>,
            <TD key="rc"><span style={{ fontWeight:700, color:C.success }}>₹{u.received.toLocaleString()}</span></TD>,
            <TD key="st"><StatusBadge status={u.saleOn?"active":"pending"}/></TD>,
            <TD key="tg">
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <div onClick={()=>toggleSale(u.id)} style={{ width:36, height:20, borderRadius:10, background:u.saleOn?C.success:C.border, position:"relative", cursor:"pointer", transition:"background .2s", flexShrink:0 }}>
                  <div style={{ position:"absolute", top:2, left:u.saleOn?18:2, width:16, height:16, borderRadius:"50%", background:"#fff", transition:"left .2s", boxShadow:"0 1px 3px rgba(0,0,0,.2)" }}/>
                </div>
              </div>
            </TD>
          ]}
        />
      </div>
    </div>
  );
}

function AnnouncementsPage() {
  const [notices, setNotices] = useState([
    { id:1, title:"Security Alert", message:"WhatsApp is for order inquiries only. All official announcements via Support Chat.", type:"security", active:true,  created:"2025-06-10" },
    { id:2, title:"Rate Update",    message:"High Risk Fund rate has been updated to ₹109.8/USDT effective immediately.",        type:"info",     active:true,  created:"2025-06-11" },
    { id:3, title:"Maintenance",    message:"Scheduled maintenance on 15th June from 2 AM to 4 AM IST.",                         type:"warning",  active:false, created:"2025-06-09" },
  ]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title:"", message:"", type:"info" });

  const addNotice = () => {
    if(!form.title||!form.message) return;
    setNotices(p=>[...p, { ...form, id:Date.now(), active:true, created:new Date().toISOString().slice(0,10) }]);
    setForm({title:"",message:"",type:"info"}); setShowForm(false);
  };
  const toggleNotice = id => setNotices(p=>p.map(n=>n.id===id?{...n,active:!n.active}:n));
  const deleteNotice = id => setNotices(p=>p.filter(n=>n.id!==id));

  const typeColors = { security:{bg:"#FEF2F2",c:C.danger,icon:"🛡️"}, info:{bg:"#EEF2FF",c:C.primary,icon:"ℹ️"}, warning:{bg:"#FFFBEB",c:C.warning,icon:"⚠️"}, success:{bg:"#ECFDF5",c:C.success,icon:"✅"} };

  return (
    <div className="fade-in">
      <SectionHeader title="Announcements" sub="Manage platform banners and security notices" action="+ New Announcement" onAction={()=>setShowForm(true)}/>
      <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
        {notices.map(n=>{
          const tc = typeColors[n.type]||typeColors.info;
          return(
            <div key={n.id} style={{ background:C.surface, borderRadius:16, padding:"20px", boxShadow:"0 2px 12px rgba(15,23,42,.06)", borderLeft:`4px solid ${tc.c}`, opacity:n.active?1:.5 }}>
              <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:12 }}>
                <div style={{ display:"flex", gap:12, flex:1 }}>
                  <div style={{ width:42, height:42, borderRadius:12, background:tc.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, flexShrink:0 }}>{tc.icon}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:5 }}>
                      <span style={{ fontSize:15, fontWeight:700, color:C.text }}>{n.title}</span>
                      <span style={{ background:tc.bg, color:tc.c, borderRadius:8, padding:"2px 8px", fontSize:11, fontWeight:600 }}>{n.type.toUpperCase()}</span>
                      {n.active?<span style={{ background:C.successLight, color:C.success, borderRadius:8, padding:"2px 8px", fontSize:11, fontWeight:600 }}>LIVE</span>:<span style={{ background:C.border, color:C.text3, borderRadius:8, padding:"2px 8px", fontSize:11, fontWeight:600 }}>HIDDEN</span>}
                    </div>
                    <div style={{ fontSize:13, color:C.text2, lineHeight:1.5 }}>{n.message}</div>
                    <div style={{ fontSize:11, color:C.text3, marginTop:6 }}>Created: {n.created}</div>
                  </div>
                </div>
                <div style={{ display:"flex", gap:8, flexShrink:0 }}>
                  <button onClick={()=>toggleNotice(n.id)} className="tap" style={{ background:n.active?C.warningLight:C.successLight, color:n.active?C.warning:C.success, border:"none", borderRadius:8, padding:"6px 12px", fontSize:12, fontWeight:700, cursor:"pointer" }}>
                    {n.active?"Hide":"Show"}
                  </button>
                  <button onClick={()=>deleteNotice(n.id)} className="tap" style={{ background:C.dangerLight, color:C.danger, border:"none", borderRadius:8, padding:"6px 12px", fontSize:12, fontWeight:700, cursor:"pointer" }}>Delete</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showForm && (
        <Modal title="New Announcement" onClose={()=>setShowForm(false)}>
          <FormRow label="Title"><input style={inputStyle} value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))} placeholder="e.g. Rate Update"/></FormRow>
          <FormRow label="Type">
            <select style={selectStyle} value={form.type} onChange={e=>setForm(p=>({...p,type:e.target.value}))}>
              <option value="info">Info</option><option value="security">Security</option><option value="warning">Warning</option><option value="success">Success</option>
            </select>
          </FormRow>
          <FormRow label="Message">
            <textarea style={{...inputStyle,height:100,resize:"vertical"}} value={form.message} onChange={e=>setForm(p=>({...p,message:e.target.value}))} placeholder="Announcement text..."/>
          </FormRow>
          <button onClick={addNotice} className="tap" style={{ width:"100%", background:C.primary, color:"#fff", border:"none", borderRadius:12, padding:"13px", fontSize:14, fontWeight:700, cursor:"pointer" }}>
            Publish Announcement
          </button>
        </Modal>
      )}
    </div>
  );
}

function SettingsPage() {
  const [settings, setSettings] = useState({
    platformName:"SwiftPay", supportPhone:"+91 98765 43210", supportEmail:"support@swiftpay.app",
    minDeposit:50, minWithdrawal:50, withdrawalFee:1, rewardRatio:2,
    maintenanceMode:false, newRegistrations:true, kycRequired:false,
    trc20Wallet:"TUsn9bkahC4TzGh75UvDgqbY8bSCD8D9U2",
    erc20Wallet:"0x7a3c4D91bF40e2A80Fa6c9dE112345678abcDEF",
    telegramBot:"@SwiftPaySupport",
    gamingRate:105.5, mixRate:107.1, highriskRate:109.8,
  });
  const [saved, setSaved] = useState(false);
  const save = () => { setSaved(true); setTimeout(()=>setSaved(false),2500); };
  const set = (k,v) => setSettings(p=>({...p,[k]:v}));

  return (
    <div className="fade-in">
      <SectionHeader title="Settings" sub="Platform configuration and management"/>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
        {/* General */}
        <div style={{ background:C.surface, borderRadius:16, padding:"22px", boxShadow:"0 2px 12px rgba(15,23,42,.06)" }}>
          <div style={{ fontSize:15, fontWeight:800, color:C.text, marginBottom:18 }}>🏢 General Settings</div>
          <FormRow label="Platform Name"><input style={inputStyle} value={settings.platformName} onChange={e=>set("platformName",e.target.value)}/></FormRow>
          <FormRow label="Support Phone"><input style={inputStyle} value={settings.supportPhone} onChange={e=>set("supportPhone",e.target.value)}/></FormRow>
          <FormRow label="Support Email"><input style={inputStyle} value={settings.supportEmail} onChange={e=>set("supportEmail",e.target.value)}/></FormRow>
          <FormRow label="Telegram Bot"><input style={inputStyle} value={settings.telegramBot} onChange={e=>set("telegramBot",e.target.value)}/></FormRow>
        </div>

        {/* Financial */}
        <div style={{ background:C.surface, borderRadius:16, padding:"22px", boxShadow:"0 2px 12px rgba(15,23,42,.06)" }}>
          <div style={{ fontSize:15, fontWeight:800, color:C.text, marginBottom:18 }}>💰 Financial Limits</div>
          <FormRow label="Minimum Deposit (USDT)"><input style={inputStyle} type="number" value={settings.minDeposit} onChange={e=>set("minDeposit",e.target.value)}/></FormRow>
          <FormRow label="Minimum Withdrawal (USDT)"><input style={inputStyle} type="number" value={settings.minWithdrawal} onChange={e=>set("minWithdrawal",e.target.value)}/></FormRow>
          <FormRow label="Withdrawal Fee (USDT)"><input style={inputStyle} type="number" step="0.1" value={settings.withdrawalFee} onChange={e=>set("withdrawalFee",e.target.value)}/></FormRow>
          <FormRow label="Reward Ratio (%)"><input style={inputStyle} type="number" step="0.1" value={settings.rewardRatio} onChange={e=>set("rewardRatio",e.target.value)}/></FormRow>
        </div>

        {/* Fund Rates */}
        <div style={{ background:C.surface, borderRadius:16, padding:"22px", boxShadow:"0 2px 12px rgba(15,23,42,.06)" }}>
          <div style={{ fontSize:15, fontWeight:800, color:C.text, marginBottom:18 }}>📊 Fund Rates (INR/USDT)</div>
          <FormRow label="🎮 Gaming Fund Rate"><input style={inputStyle} type="number" step="0.1" value={settings.gamingRate} onChange={e=>set("gamingRate",e.target.value)}/></FormRow>
          <FormRow label="⚖️ Mix Fund Rate"><input style={inputStyle} type="number" step="0.1" value={settings.mixRate} onChange={e=>set("mixRate",e.target.value)}/></FormRow>
          <FormRow label="🔥 High Risk Fund Rate"><input style={inputStyle} type="number" step="0.1" value={settings.highriskRate} onChange={e=>set("highriskRate",e.target.value)}/></FormRow>
        </div>

        {/* Wallets */}
        <div style={{ background:C.surface, borderRadius:16, padding:"22px", boxShadow:"0 2px 12px rgba(15,23,42,.06)" }}>
          <div style={{ fontSize:15, fontWeight:800, color:C.text, marginBottom:18 }}>🔑 Deposit Wallets</div>
          <FormRow label="TRC-20 (TRON) Wallet"><input style={inputStyle} value={settings.trc20Wallet} onChange={e=>set("trc20Wallet",e.target.value)}/></FormRow>
          <FormRow label="ERC-20 (ETH) Wallet"><input style={inputStyle} value={settings.erc20Wallet} onChange={e=>set("erc20Wallet",e.target.value)}/></FormRow>
        </div>

        {/* Platform Controls */}
        <div style={{ background:C.surface, borderRadius:16, padding:"22px", boxShadow:"0 2px 12px rgba(15,23,42,.06)", gridColumn:"1/-1" }}>
          <div style={{ fontSize:15, fontWeight:800, color:C.text, marginBottom:18 }}>🎛️ Platform Controls</div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }}>
            {[
              { key:"maintenanceMode",   label:"Maintenance Mode",    sub:"Disable user access",        color:C.danger  },
              { key:"newRegistrations",  label:"New Registrations",   sub:"Allow new user signups",     color:C.success },
              { key:"kycRequired",       label:"KYC Required",        sub:"Require KYC to transact",    color:C.warning },
            ].map(ctrl=>(
              <div key={ctrl.key} style={{ background:C.surface2, borderRadius:14, padding:"16px", display:"flex", justifyContent:"space-between", alignItems:"center", border:`1px solid ${C.border}` }}>
                <div>
                  <div style={{ fontSize:14, fontWeight:700, color:C.text }}>{ctrl.label}</div>
                  <div style={{ fontSize:11, color:C.text3, marginTop:2 }}>{ctrl.sub}</div>
                  <div style={{ marginTop:6, fontSize:12, fontWeight:600, color:settings[ctrl.key]?C.success:C.text3 }}>
                    {settings[ctrl.key]?"● Enabled":"○ Disabled"}
                  </div>
                </div>
                <div onClick={()=>set(ctrl.key,!settings[ctrl.key])} style={{ width:44, height:24, borderRadius:12, background:settings[ctrl.key]?ctrl.color:C.border, position:"relative", cursor:"pointer", transition:"background .2s", flexShrink:0 }}>
                  <div style={{ position:"absolute", top:3, left:settings[ctrl.key]?22:3, width:18, height:18, borderRadius:"50%", background:"#fff", transition:"left .2s", boxShadow:"0 1px 4px rgba(0,0,0,.2)" }}/>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ marginTop:20, display:"flex", justifyContent:"flex-end" }}>
        <button onClick={save} className="tap" style={{ background:saved?C.success:C.primary, color:"#fff", border:"none", borderRadius:12, padding:"13px 32px", fontSize:15, fontWeight:700, cursor:"pointer", transition:"background .3s" }}>
          {saved?"✓ Saved!":"Save All Changes"}
        </button>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   ROOT APP
═══════════════════════════════════════════════════════ */
export default function AdminApp() {
  const [page, setPage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const PAGES = { dashboard:<Dashboard/>, users:<UsersPage/>, transactions:<TransactionsPage/>, deposits:<DepositsPage/>, withdrawals:<WithdrawalsPage/>, funds:<FundsPage/>, upi:<UpiAccountsPage/>, announcements:<AnnouncementsPage/>, settings:<SettingsPage/> };

  return (
    <>
      <style>{CSS}</style>
      <div style={{ display:"flex", minHeight:"100vh", background:C.bg, fontFamily:"'Inter','Segoe UI',sans-serif" }}>
        {/* SIDEBAR */}
        <div style={{ width:sidebarOpen?240:68, background:C.sidebar, flexShrink:0, display:"flex", flexDirection:"column", transition:"width .25s", position:"sticky", top:0, height:"100vh", overflowY:"auto", overflowX:"hidden" }}>
          {/* Logo */}
          <div style={{ padding:sidebarOpen?"20px 20px 16px":"20px 14px 16px", borderBottom:"1px solid rgba(255,255,255,.07)", display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:36, height:36, borderRadius:10, background:C.primary, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, flexShrink:0 }}>⚡</div>
            {sidebarOpen && <div style={{ fontSize:16, fontWeight:900, color:"#fff", letterSpacing:-0.5 }}>SwiftPay</div>}
            <div onClick={()=>setSidebarOpen(p=>!p)} style={{ marginLeft:"auto", cursor:"pointer", color:"rgba(255,255,255,.4)", fontSize:16, padding:4 }}>
              {sidebarOpen?"◀":"▶"}
            </div>
          </div>

          {/* Admin Badge */}
          {sidebarOpen && (
            <div style={{ padding:"12px 16px", borderBottom:"1px solid rgba(255,255,255,.07)", display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:34, height:34, borderRadius:"50%", background:"rgba(255,255,255,.1)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16 }}>👨‍💼</div>
              <div>
                <div style={{ fontSize:12, fontWeight:700, color:"#fff" }}>Admin</div>
                <div style={{ fontSize:10, color:"rgba(255,255,255,.4)" }}>Super Admin</div>
              </div>
              <div style={{ marginLeft:"auto", background:C.success, borderRadius:20, padding:"2px 8px", fontSize:10, fontWeight:700, color:"#fff" }}>LIVE</div>
            </div>
          )}

          {/* Nav */}
          <div style={{ padding:"10px 8px", flex:1 }}>
            {NAV_ITEMS.map(item => (
              <div key={item.id} onClick={()=>setPage(item.id)} className="tap"
                style={{ display:"flex", alignItems:"center", gap:10, padding:sidebarOpen?"11px 12px":"11px", borderRadius:12, marginBottom:3, cursor:"pointer", background:page===item.id?`${C.sidebarActive}25`:"transparent", borderLeft:page===item.id?`3px solid ${C.primary}`:"3px solid transparent", transition:"all .15s" }}>
                <span style={{ fontSize:18, flexShrink:0 }}>{item.icon}</span>
                {sidebarOpen && <span style={{ fontSize:13, fontWeight:page===item.id?700:500, color:page===item.id?"#fff":"rgba(255,255,255,.6)", transition:"color .15s" }}>{item.label}</span>}
              </div>
            ))}
          </div>

          {sidebarOpen && (
            <div style={{ padding:"12px 16px", borderTop:"1px solid rgba(255,255,255,.07)", fontSize:11, color:"rgba(255,255,255,.3)" }}>
              SwiftPay Admin v1.0
            </div>
          )}
        </div>

        {/* MAIN */}
        <div style={{ flex:1, display:"flex", flexDirection:"column", minWidth:0 }}>
          {/* Topbar */}
          <div style={{ background:C.surface, borderBottom:`1px solid ${C.border}`, padding:"14px 28px", display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:10, boxShadow:"0 1px 8px rgba(15,23,42,.06)" }}>
            <div>
              <div style={{ fontSize:14, fontWeight:800, color:C.text }}>{NAV_ITEMS.find(n=>n.id===page)?.label}</div>
              <div style={{ fontSize:11, color:C.text3, marginTop:1 }}>SwiftPay Admin Panel</div>
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:12 }}>
              <div style={{ background:C.successLight, color:C.success, borderRadius:20, padding:"5px 12px", fontSize:12, fontWeight:700 }}>● System Online</div>
              <div style={{ background:C.warningLight, color:C.warning, borderRadius:20, padding:"5px 12px", fontSize:12, fontWeight:700 }}>
                {MOCK_DEPOSITS.filter(d=>d.status==="pending").length+MOCK_WITHDRAWALS.filter(w=>w.status==="pending").length} Pending
              </div>
              <div style={{ width:36, height:36, borderRadius:"50%", background:C.primary, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16 }}>👨‍💼</div>
            </div>
          </div>

          {/* Content */}
          <div style={{ flex:1, padding:"28px", overflowY:"auto" }}>
            {PAGES[page]}
          </div>
        </div>
      </div>
    </>
  );
}
