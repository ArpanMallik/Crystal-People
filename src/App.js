/* eslint-disable */
import { useState, useEffect } from "react";

const GOOGLE_SHEETS_CONFIG = {
  SPREADSHEET_ID: "1hIz9YM_aznr2nyS078uzheghWEF4uFOL8YCEyM3Rxd0",
  API_KEY: process.env.REACT_APP_GOOGLE_API_KEY,
  APPS_SCRIPT_URL:process.env.REACT_APPS_SCRIPT_URL,
};

const USERS = [
  { id: "mgr1", name: "Abhishek Das", email: "abhishek@crystal.com", role: "manager", password: "abhishek@123", avatar: "AD", dept: "Management" },
  { id: "emp1", name: "Indranil Gupta", email: "indranil@crystal.com", role: "employee", password: "indranil@123", avatar: "IG", dept: "Engineering" },
  { id: "emp2", name: "Vijay Sharma", email: "vijay@crystal.com", role: "employee", password: "vijay@123", avatar: "VS", dept: "Design" },
  { id: "emp3", name: "Alakh Patel", email: "alakh@crystal.com", role: "employee", password: "alakh@123", avatar: "AP", dept: "Marketing" },
  { id: "emp4", name: "Sourav Nayak", email: "sourav@crystal.com", role: "employee", password: "sourav@123", avatar: "SN", dept: "Engineering" },
  { id: "emp5", name: "Ayan Das", email: "ayan@crystal.com", role: "employee", password: "ayan@123", avatar: "AD", dept: "Product" },
];

const EMPLOYEES = USERS.filter(u => u.role === "employee");
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const DEMO_REVIEWS = [
  { id:"r1", employeeId:"emp1", employeeName:"Indranil Gupta", month:"Jan", year:"2025", outputQuality:4, attendance:5, teamwork:4, comment:"Strong delivery on the auth module. Very reliable.", timestamp:"2025-01-31T10:00:00Z" },
  { id:"r2", employeeId:"emp1", employeeName:"Indranil Gupta", month:"Feb", year:"2025", outputQuality:3, attendance:4, teamwork:4, comment:"Good effort but some delays in PR reviews.", timestamp:"2025-02-28T10:00:00Z" },
  { id:"r3", employeeId:"emp1", employeeName:"Indranil Gupta", month:"Mar", year:"2025", outputQuality:5, attendance:5, teamwork:5, comment:"Exceptional work on the API refactor. Led standups brilliantly.", timestamp:"2025-03-31T10:00:00Z" },
  { id:"r4", employeeId:"emp2", employeeName:"Vijay Sharma", month:"Jan", year:"2025", outputQuality:5, attendance:4, teamwork:5, comment:"Outstanding design work. The new brand system is cohesive.", timestamp:"2025-01-31T11:00:00Z" },
  { id:"r5", employeeId:"emp2", employeeName:"Vijay Sharma", month:"Feb", year:"2025", outputQuality:4, attendance:3, teamwork:4, comment:"Good work but missed two standup meetings.", timestamp:"2025-02-28T11:00:00Z" },
  { id:"r6", employeeId:"emp2", employeeName:"Vijay Sharma", month:"Mar", year:"2025", outputQuality:5, attendance:5, teamwork:5, comment:"Phenomenal month - shipped the entire component library.", timestamp:"2025-03-31T11:00:00Z" },
  { id:"r7", employeeId:"emp3", employeeName:"Alakh Patel", month:"Jan", year:"2025", outputQuality:3, attendance:3, teamwork:4, comment:"Struggled with campaign deadlines. Needs better planning.", timestamp:"2025-01-31T12:00:00Z" },
  { id:"r8", employeeId:"emp3", employeeName:"Alakh Patel", month:"Feb", year:"2025", outputQuality:3, attendance:4, teamwork:3, comment:"Content quality is below expectations for Q2 prep.", timestamp:"2025-02-28T12:00:00Z" },
  { id:"r9", employeeId:"emp3", employeeName:"Alakh Patel", month:"Mar", year:"2025", outputQuality:4, attendance:4, teamwork:4, comment:"Noticeable improvement. Campaign metrics are up 18%.", timestamp:"2025-03-31T12:00:00Z" },
  { id:"r10", employeeId:"emp4", employeeName:"Sourav Nayak", month:"Feb", year:"2025", outputQuality:4, attendance:5, teamwork:3, comment:"Solid technical output but could collaborate more with design.", timestamp:"2025-02-28T09:00:00Z" },
  { id:"r11", employeeId:"emp5", employeeName:"Ayan Das", month:"Jan", year:"2025", outputQuality:4, attendance:4, teamwork:5, comment:"Great roadmap work. Team loves the clarity.", timestamp:"2025-01-31T09:00:00Z" },
  { id:"r12", employeeId:"emp5", employeeName:"Ayan Das", month:"Mar", year:"2025", outputQuality:5, attendance:4, teamwork:5, comment:"Product vision is excellent. Launch week execution was flawless.", timestamp:"2025-03-31T09:00:00Z" },
];

async function fetchReviews() {
  try {
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${GOOGLE_SHEETS_CONFIG.SPREADSHEET_ID}/values/Reviews!A2:J1000?key=${GOOGLE_SHEETS_CONFIG.API_KEY}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("failed");
    const data = await res.json();
    if (!data.values) return [];
    return data.values.map(row => ({ id:row[0], employeeId:row[1], employeeName:row[2], month:row[3], year:row[4], outputQuality:Number(row[5]), attendance:Number(row[6]), teamwork:Number(row[7]), comment:row[8]||"", timestamp:row[9] }));
  } catch { return DEMO_REVIEWS; }
}

async function submitReview(review) {
  try {
    await fetch(GOOGLE_SHEETS_CONFIG.APPS_SCRIPT_URL, { method:"POST", mode:"no-cors", body:JSON.stringify({ action:"append", values:[review.id,review.employeeId,review.employeeName,review.month,review.year,review.outputQuality,review.attendance,review.teamwork,review.comment,review.timestamp] }), headers:{"Content-Type":"application/json"} });
  } catch {}
}

const GROQ_API_KEY = process.env.REACT_APP_GROQ_API_KEY;
async function callAI(sys, msg, max=600) {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", { method:"POST", headers:{"Content-Type":"application/json","Authorization":`Bearer ${GROQ_API_KEY}`}, body:JSON.stringify({ model:"llama-3.3-70b-versatile", max_tokens:max, messages:[{role:"system",content:sys},{role:"user",content:msg}] }) });
  const d = await res.json();
  return d.choices?.[0]?.message?.content || "Unable to generate response.";
}
const analyzePerformanceTrend = (name, revs) => revs.length ? callAI("You are an HR analyst. Give a concise 2-3 sentence narrative about this employee's performance trend. Be specific and constructive. No bullet points.", `Employee: ${name}\n\n${revs.map(r=>`${r.month} ${r.year}: OQ ${r.outputQuality}/5, Att ${r.attendance}/5, TW ${r.teamwork}/5. "${r.comment}"`).join("\n")}\n\nSummarize trend.`) : Promise.resolve("No review data yet.");
const improveComment = (draft, s) => callAI("You are an HR writing coach. Improve this feedback to be specific and actionable. Return ONLY the improved text.", `Scores: OQ ${s.outputQuality}/5, Att ${s.attendance}/5, TW ${s.teamwork}/5\nOriginal: "${draft}"\n\nImprove it.`, 300);
const checkConsistency = (comment, s) => callAI("You are an HR quality checker. Does this comment match the scores? Start with ✓ or ⚠. Be brief (1-2 sentences).", `Avg: ${((s.outputQuality+s.attendance+s.teamwork)/3).toFixed(1)}/5. OQ ${s.outputQuality}, Att ${s.attendance}, TW ${s.teamwork}\nComment: "${comment}"`, 150);
const answerHR = (q, allRevs, mon, yr) => callAI("You are an HR assistant. Answer team performance questions directly.", `Period: ${mon} ${yr}\n\nTeam:\n${EMPLOYEES.map(e=>{ const revs=allRevs.filter(r=>r.employeeId===e.id); const tm=revs.find(r=>r.month===mon&&r.year===yr); const r3=revs.slice(-3); const avg=r3.length?(r3.reduce((s,r)=>s+(r.outputQuality+r.attendance+r.teamwork)/3,0)/r3.length).toFixed(1):"N/A"; return `${e.name} (${e.dept}): ${tm?`Reviewed ${mon} ${yr}, avg ${((tm.outputQuality+tm.attendance+tm.teamwork)/3).toFixed(1)}`:`NOT reviewed ${mon} ${yr}`}. 3mo avg: ${avg}`; }).join("\n")}\n\nQuestion: ${q}`, 400);

const sc = v => v>=4?"#16a34a":v>=3?"#d97706":"#dc2626";
const sb = v => v>=4?"#f0fdf4":v>=3?"#fffbeb":"#fef2f2";

function Av({ name, size=36, bg="#1e40af" }) {
  const i = name.split(" ").map(n=>n[0]).join("").slice(0,2).toUpperCase();
  return <div style={{width:size,height:size,borderRadius:"50%",background:bg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:size*0.35,fontWeight:700,color:"#fff",flexShrink:0}}>{i}</div>;
}

function Badge({ label, type="neutral" }) {
  const s = {success:{bg:"#f0fdf4",c:"#16a34a",b:"#bbf7d0"},warning:{bg:"#fffbeb",c:"#d97706",b:"#fde68a"},blue:{bg:"#eff6ff",c:"#1d4ed8",b:"#bfdbfe"},neutral:{bg:"#f8fafc",c:"#64748b",b:"#e2e8f0"}}[type];
  return <span style={{padding:"3px 10px",borderRadius:20,fontSize:11,fontWeight:600,background:s.bg,color:s.c,border:`1px solid ${s.b}`}}>{label}</span>;
}

function Card({ children, style={} }) {
  return <div style={{background:"#fff",border:"1px solid #e2e8f0",borderRadius:12,padding:24,boxShadow:"0 1px 3px rgba(0,0,0,0.06)",...style}}>{children}</div>;
}

function ScorePicker({ value, onChange }) {
  return (
    <div style={{display:"flex",gap:8}}>
      {[1,2,3,4,5].map(n=>(
        <button key={n} onClick={()=>onChange(n)} style={{width:40,height:40,borderRadius:8,border:`2px solid ${n<=value?"#1e40af":"#e2e8f0"}`,background:n<=value?"#1e40af":"#fff",color:n<=value?"#fff":"#94a3b8",fontWeight:700,fontSize:14,cursor:"pointer",transition:"all 0.15s"}}>{n}</button>
      ))}
    </div>
  );
}

function ScoreBar({ value, label }) {
  return (
    <div style={{marginBottom:10}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
        <span style={{fontSize:12,color:"#64748b"}}>{label}</span>
        <span style={{fontSize:12,fontWeight:700,color:sc(value)}}>{value}/5</span>
      </div>
      <div style={{height:6,background:"#f1f5f9",borderRadius:3}}>
        <div style={{width:`${(value/5)*100}%`,height:"100%",background:sc(value),borderRadius:3,transition:"width 0.3s"}}/>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [view, setView] = useState("dashboard");
  useEffect(()=>{ fetchReviews().then(setReviews); },[]);
  const addReview = r => { setReviews(p=>[...p,r]); submitReview(r); };
  if (!user) return <Login onLogin={setUser}/>;
  if (user.role==="manager") return <ManagerApp user={user} reviews={reviews} onLogout={()=>setUser(null)} onAddReview={addReview} view={view} setView={setView}/>;
  return <EmployeeApp user={user} reviews={reviews.filter(r=>r.employeeId===user.id)} onLogout={()=>setUser(null)}/>;
}

function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const handleLogin = () => {
    const found = USERS.find(u=>u.email.toLowerCase()===username.toLowerCase()&&u.password===password);
    if (found) onLogin(found); else setError("Invalid credentials. Please try again.");
  };
  return (
    <div style={{minHeight:"100vh",background:"#f8fafc",display:"flex",fontFamily:"'Plus Jakarta Sans',sans-serif"}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');*{box-sizing:border-box;margin:0;padding:0;}input,button,textarea,select{font-family:inherit;}input:focus{outline:none;border-color:#3b82f6!important;box-shadow:0 0 0 3px rgba(59,130,246,0.1);}@keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}::-webkit-scrollbar{width:5px}::-webkit-scrollbar-thumb{background:#cbd5e1;border-radius:3px}`}</style>
      {/* Left */}
      <div style={{width:"45%",background:"linear-gradient(135deg,#1e3a8a 0%,#1e40af 50%,#2563eb 100%)",display:"flex",flexDirection:"column",justifyContent:"center",padding:"60px 56px",color:"#fff"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:48}}>
          <div style={{width:36,height:36,background:"rgba(255,255,255,0.15)",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>◈</div>
          <span style={{fontSize:16,fontWeight:700,letterSpacing:1}}>CRYSTAL GROUP</span>
        </div>
        <h1 style={{fontSize:38,fontWeight:800,lineHeight:1.2,marginBottom:16}}>Performance<br/>Management<br/>Platform</h1>
        <p style={{fontSize:15,color:"rgba(255,255,255,0.7)",lineHeight:1.7,marginBottom:40}}>A smart tool for managers and employees to track, review, and improve monthly performance with AI-powered insights.</p>
        {["Monthly check-ins with structured scoring","AI-powered feedback improvement","Real-time team performance overview"].map((f,i)=>(
          <div key={i} style={{display:"flex",alignItems:"center",gap:12,marginBottom:14}}>
            <div style={{width:22,height:22,borderRadius:"50%",background:"rgba(255,255,255,0.15)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11}}>✓</div>
            <span style={{fontSize:14,color:"rgba(255,255,255,0.85)"}}>{f}</span>
          </div>
        ))}
      </div>
      {/* Right */}
      <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",padding:40}}>
        <div style={{width:"100%",maxWidth:400,animation:"fadeIn 0.4s ease"}}>
          <h2 style={{fontSize:26,fontWeight:800,color:"#0f172a",marginBottom:6}}>Welcome back</h2>
          <p style={{fontSize:14,color:"#64748b",marginBottom:32}}>Sign in to access your dashboard</p>
          <div style={{marginBottom:16}}>
            <label style={{display:"block",fontSize:13,fontWeight:600,color:"#374151",marginBottom:6}}>Email</label>
            <input value={username} onChange={e=>setUsername(e.target.value)} onKeyDown={e=>e.key==="Enter"&&handleLogin()} placeholder="user@email.com" style={{width:"100%",padding:"11px 14px",border:"1.5px solid #e2e8f0",borderRadius:8,fontSize:14,color:"#0f172a",background:"#fff",transition:"all 0.2s"}}/>
          </div>
          <div style={{marginBottom:24}}>
            <label style={{display:"block",fontSize:13,fontWeight:600,color:"#374151",marginBottom:6}}>Password</label>
            <input type="password" value={password} onChange={e=>setPassword(e.target.value)} onKeyDown={e=>e.key==="Enter"&&handleLogin()} placeholder="Enter your password" style={{width:"100%",padding:"11px 14px",border:"1.5px solid #e2e8f0",borderRadius:8,fontSize:14,color:"#0f172a",background:"#fff",transition:"all 0.2s"}}/>
          </div>
          {error&&<div style={{padding:"10px 14px",background:"#fef2f2",border:"1px solid #fecaca",borderRadius:8,color:"#dc2626",fontSize:13,marginBottom:16}}>{error}</div>}
          <button onClick={handleLogin} style={{width:"100%",padding:"13px",background:"#1e40af",border:"none",borderRadius:8,color:"#fff",fontSize:14,fontWeight:700,cursor:"pointer"}}>Sign In →</button>
          <div style={{marginTop:28,background:"#f8fafc",border:"1px solid #e2e8f0",borderRadius:10,padding:16}}>
            <p style={{fontSize:12,fontWeight:600,color:"#64748b",marginBottom:10}}>DEMO ACCOUNTS</p>
            <div style={{display:"flex",flexDirection:"column",gap:6}}>
              {USERS.map(u=>(
                <button key={u.id} onClick={()=>{setUsername(u.email);setPassword(u.password);}} style={{padding:"8px 12px",background:"#fff",border:"1px solid #e2e8f0",borderRadius:6,cursor:"pointer",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <span style={{fontSize:13,color:"#374151",fontWeight:500}}>{u.name}</span>
                  <Badge label={u.role==="manager"?"Manager":"Employee"} type={u.role==="manager"?"blue":"neutral"}/>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ManagerApp({ user, reviews, onLogout, onAddReview, view, setView }) {
  const [selEmp, setSelEmp] = useState(EMPLOYEES[0]);
  const [scores, setScores] = useState({outputQuality:3,attendance:3,teamwork:3});
  const [comment, setComment] = useState("");
  const [selMonth, setSelMonth] = useState(MONTHS[new Date().getMonth()]);
  const [selYear, setSelYear] = useState(String(new Date().getFullYear()));
  const [aiCom, setAiCom] = useState("");
  const [aiCon, setAiCon] = useState("");
  const [aiTrend, setAiTrend] = useState("");
  const [aiLoad, setAiLoad] = useState({});
  const [hrQ, setHrQ] = useState("");
  const [hrA, setHrA] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [toast, setToast] = useState(null);
  const al = (k,v) => setAiLoad(p=>({...p,[k]:v}));
  const empRevs = reviews.filter(r=>r.employeeId===selEmp.id).sort((a,b)=>new Date(`${a.year}-${MONTHS.indexOf(a.month)+1}-01`)-new Date(`${b.year}-${MONTHS.indexOf(b.month)+1}-01`));
  const notRev = EMPLOYEES.filter(e=>!reviews.some(r=>r.employeeId===e.id&&r.month===selMonth&&r.year===selYear));
  const showToast = (msg,type="success")=>{setToast({msg,type});setTimeout(()=>setToast(null),3000);};
  const handleSubmit = ()=>{
    const review={id:`r${Date.now()}`,employeeId:selEmp.id,employeeName:selEmp.name,month:selMonth,year:selYear,...scores,comment:aiCom||comment,timestamp:new Date().toISOString()};
    onAddReview(review); setComment(""); setAiCom(""); setAiCon(""); setSubmitted(true);
    showToast(`Review for ${selEmp.name} submitted`);
    setTimeout(()=>setSubmitted(false),3000);
  };
  return (
    <div style={{minHeight:"100vh",background:"#f8fafc",fontFamily:"'Plus Jakarta Sans',sans-serif"}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');*{box-sizing:border-box;margin:0;padding:0;}button{font-family:inherit;cursor:pointer;}input,textarea,select{font-family:inherit;outline:none;}input:focus,textarea:focus{border-color:#3b82f6!important;box-shadow:0 0 0 3px rgba(59,130,246,0.1);}@keyframes slideIn{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}@keyframes bounce{0%,80%,100%{transform:scale(0)}40%{transform:scale(1)}}::-webkit-scrollbar{width:5px}::-webkit-scrollbar-thumb{background:#cbd5e1;border-radius:3px}`}</style>
      {toast&&<div style={{position:"fixed",top:20,right:20,zIndex:9999,padding:"14px 20px",background:toast.type==="success"?"#f0fdf4":"#fef2f2",border:`1px solid ${toast.type==="success"?"#bbf7d0":"#fecaca"}`,borderRadius:10,color:toast.type==="success"?"#16a34a":"#dc2626",fontSize:14,fontWeight:600,boxShadow:"0 4px 12px rgba(0,0,0,0.1)",animation:"slideIn 0.3s ease"}}>{toast.type==="success"?"✓":"✕"} {toast.msg}</div>}
      {/* Navbar */}
      <div style={{background:"#fff",borderBottom:"1px solid #e2e8f0",padding:"0 32px",height:60,display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:100}}>
        <div style={{display:"flex",alignItems:"center",gap:24}}>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <div style={{width:30,height:30,background:"#1e40af",borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:14}}>◈</div>
            <span style={{fontSize:15,fontWeight:800,color:"#0f172a"}}>Crystal People</span>
          </div>
          <div style={{width:1,height:20,background:"#e2e8f0"}}/>
          <nav style={{display:"flex",gap:4}}>
            {[{id:"dashboard",label:"Overview",icon:"⊞"},{id:"review",label:"Reviews",icon:"✎"},{id:"hr-assistant",label:"HR Assistant",icon:"✦"}].map(item=>(
              <button key={item.id} onClick={()=>setView(item.id)} style={{padding:"6px 14px",borderRadius:7,border:"none",background:view===item.id?"#eff6ff":"transparent",color:view===item.id?"#1d4ed8":"#64748b",fontSize:13,fontWeight:600,display:"flex",alignItems:"center",gap:6}}>
                <span>{item.icon}</span>{item.label}
              </button>
            ))}
          </nav>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{textAlign:"right"}}><div style={{fontSize:13,fontWeight:600,color:"#0f172a"}}>{user.name}</div><div style={{fontSize:11,color:"#64748b"}}>Manager</div></div>
          <Av name={user.name} size={34} bg="#1e40af"/>
          <button onClick={onLogout} style={{padding:"6px 14px",background:"#f8fafc",border:"1px solid #e2e8f0",borderRadius:7,color:"#64748b",fontSize:12,fontWeight:600}}>Sign Out</button>
        </div>
      </div>

      <div style={{padding:"28px 32px",maxWidth:1280,margin:"0 auto"}}>
        {/* OVERVIEW */}
        {view==="dashboard"&&(
          <div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:28}}>
              <div><h1 style={{fontSize:24,fontWeight:800,color:"#0f172a",marginBottom:4}}>Team Overview</h1><p style={{fontSize:14,color:"#64748b"}}>Monthly performance snapshot for your team</p></div>
              <div style={{display:"flex",gap:8}}>
                <select value={selMonth} onChange={e=>setSelMonth(e.target.value)} style={{padding:"8px 12px",border:"1px solid #e2e8f0",borderRadius:8,fontSize:13,color:"#374151",background:"#fff"}}>{MONTHS.map(m=><option key={m}>{m}</option>)}</select>
                <select value={selYear} onChange={e=>setSelYear(e.target.value)} style={{padding:"8px 12px",border:"1px solid #e2e8f0",borderRadius:8,fontSize:13,color:"#374151",background:"#fff"}}>{["2024","2025","2026"].map(y=><option key={y}>{y}</option>)}</select>
              </div>
            </div>
            {/* Stats */}
            <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,marginBottom:24}}>
              {[
                {label:"Total Employees",value:EMPLOYEES.length,icon:"👥",c:"#1e40af"},
                {label:"Reviewed This Month",value:EMPLOYEES.filter(e=>reviews.some(r=>r.employeeId===e.id&&r.month===selMonth&&r.year===selYear)).length,icon:"✓",c:"#16a34a"},
                {label:"Pending Reviews",value:notRev.length,icon:"⏳",c:"#d97706"},
                {label:"Avg Team Score",value:(()=>{const r=reviews.filter(r=>r.month===selMonth&&r.year===selYear);return r.length?(r.reduce((s,r)=>s+(r.outputQuality+r.attendance+r.teamwork)/3,0)/r.length).toFixed(1):"—";})(),icon:"★",c:"#7c3aed"},
              ].map(({label,value,icon,c})=>(
                <Card key={label} style={{padding:20}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                    <div><p style={{fontSize:12,color:"#64748b",fontWeight:600,marginBottom:6}}>{label}</p><p style={{fontSize:28,fontWeight:800,color:"#0f172a"}}>{value}</p></div>
                    <div style={{width:40,height:40,borderRadius:10,background:c+"18",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>{icon}</div>
                  </div>
                </Card>
              ))}
            </div>
            {notRev.length>0&&<div style={{padding:"14px 18px",background:"#fffbeb",border:"1px solid #fde68a",borderRadius:10,marginBottom:20,display:"flex",alignItems:"center",gap:10}}><span>⚠️</span><span style={{fontSize:13,color:"#92400e",fontWeight:500}}><strong>{notRev.map(e=>e.name).join(", ")}</strong> {notRev.length===1?"has":"have"} not been reviewed for {selMonth} {selYear}</span><button onClick={()=>setView("review")} style={{marginLeft:"auto",padding:"6px 14px",background:"#d97706",border:"none",borderRadius:6,color:"#fff",fontSize:12,fontWeight:700}}>Review Now →</button></div>}
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))",gap:16}}>
              {EMPLOYEES.map(emp=>{
                const er=reviews.filter(r=>r.employeeId===emp.id);
                const tm=er.find(r=>r.month===selMonth&&r.year===selYear);
                const avg=tm?((tm.outputQuality+tm.attendance+tm.teamwork)/3).toFixed(1):null;
                return(
                  <div key={emp.id} onClick={()=>{setSelEmp(emp);setView("review");}} style={{background:"#fff",border:"1px solid #e2e8f0",borderRadius:12,padding:20,cursor:"pointer",transition:"all 0.2s"}}
                    onMouseEnter={e=>{e.currentTarget.style.borderColor="#3b82f6";e.currentTarget.style.boxShadow="0 4px 12px rgba(59,130,246,0.1)";}}
                    onMouseLeave={e=>{e.currentTarget.style.borderColor="#e2e8f0";e.currentTarget.style.boxShadow="none";}}>
                    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
                      <div style={{display:"flex",alignItems:"center",gap:10}}>
                        <Av name={emp.name} size={36} bg={tm?"#1e40af":"#94a3b8"}/>
                        <div><p style={{fontSize:13,fontWeight:700,color:"#0f172a"}}>{emp.name}</p><p style={{fontSize:11,color:"#64748b"}}>{emp.dept}</p></div>
                      </div>
                      <Badge label={tm?"Reviewed":"Pending"} type={tm?"success":"warning"}/>
                    </div>
                    {tm?(
                      <div>
                        <div style={{display:"flex",alignItems:"baseline",gap:6,marginBottom:12}}><span style={{fontSize:32,fontWeight:800,color:sc(Number(avg))}}>{avg}</span><span style={{fontSize:12,color:"#94a3b8"}}>/5 overall</span></div>
                        <div style={{display:"flex",gap:6}}>
                          {[["OQ",tm.outputQuality],["ATT",tm.attendance],["TW",tm.teamwork]].map(([k,v])=>(
                            <div key={k} style={{flex:1,textAlign:"center",padding:"6px 4px",background:sb(v),borderRadius:6}}>
                              <div style={{fontSize:10,color:"#64748b",marginBottom:2}}>{k}</div>
                              <div style={{fontSize:14,fontWeight:700,color:sc(v)}}>{v}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ):(
                      <div style={{padding:"14px 0",textAlign:"center"}}>
                        <p style={{fontSize:12,color:"#94a3b8"}}>No review for {selMonth} {selYear}</p>
                        <p style={{fontSize:12,color:"#3b82f6",fontWeight:600,marginTop:4}}>Click to review →</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* REVIEW */}
        {view==="review"&&(
          <div style={{display:"grid",gridTemplateColumns:"280px 1fr",gap:24}}>
            <div>
              <h2 style={{fontSize:13,fontWeight:700,color:"#64748b",marginBottom:12,letterSpacing:0.5}}>SELECT EMPLOYEE</h2>
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {EMPLOYEES.map(emp=>{
                  const rev=reviews.some(r=>r.employeeId===emp.id&&r.month===selMonth&&r.year===selYear);
                  const sel=selEmp.id===emp.id;
                  return(
                    <button key={emp.id} onClick={()=>{setSelEmp(emp);setAiCom("");setAiCon("");setAiTrend("");setComment("");}} style={{padding:"12px 14px",background:sel?"#eff6ff":"#fff",border:`1.5px solid ${sel?"#3b82f6":"#e2e8f0"}`,borderRadius:10,textAlign:"left",display:"flex",alignItems:"center",gap:10,transition:"all 0.15s"}}>
                      <Av name={emp.name} size={32} bg={sel?"#1e40af":"#94a3b8"}/>
                      <div style={{flex:1}}><p style={{fontSize:13,fontWeight:600,color:sel?"#1e40af":"#374151"}}>{emp.name}</p><p style={{fontSize:11,color:"#94a3b8"}}>{emp.dept}</p></div>
                      {rev&&<span style={{fontSize:14,color:"#16a34a"}}>✓</span>}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20}}>
                <div><h1 style={{fontSize:22,fontWeight:800,color:"#0f172a"}}>{selEmp.name}</h1><p style={{fontSize:13,color:"#64748b"}}>{selEmp.dept} · Performance Review</p></div>
                <div style={{display:"flex",gap:8}}>
                  <select value={selMonth} onChange={e=>setSelMonth(e.target.value)} style={{padding:"8px 12px",border:"1px solid #e2e8f0",borderRadius:8,fontSize:13,color:"#374151",background:"#fff"}}>{MONTHS.map(m=><option key={m}>{m}</option>)}</select>
                  <select value={selYear} onChange={e=>setSelYear(e.target.value)} style={{padding:"8px 12px",border:"1px solid #e2e8f0",borderRadius:8,fontSize:13,color:"#374151",background:"#fff"}}>{["2024","2025","2026"].map(y=><option key={y}>{y}</option>)}</select>
                </div>
              </div>
              <Card style={{marginBottom:16}}>
                <h3 style={{fontSize:14,fontWeight:700,color:"#374151",marginBottom:20}}>Dimension Scores</h3>
                {[["Output Quality","outputQuality","Quality and completeness of work"],["Attendance","attendance","Punctuality and presence"],["Teamwork","teamwork","Collaboration and communication"]].map(([label,key,desc])=>(
                  <div key={key} style={{display:"flex",alignItems:"center",justifyContent:"space-between",paddingBottom:18,marginBottom:18,borderBottom:"1px solid #f1f5f9"}}>
                    <div><p style={{fontSize:14,fontWeight:600,color:"#374151",marginBottom:2}}>{label}</p><p style={{fontSize:12,color:"#94a3b8"}}>{desc}</p></div>
                    <div style={{display:"flex",alignItems:"center",gap:12}}>
                      <ScorePicker value={scores[key]} onChange={v=>setScores(p=>({...p,[key]:v}))}/>
                      <span style={{padding:"3px 12px",borderRadius:20,fontSize:13,fontWeight:700,background:sb(scores[key]),color:sc(scores[key]),border:`1px solid ${sc(scores[key])}22`}}>{scores[key]}/5</span>
                    </div>
                  </div>
                ))}
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",paddingTop:4}}>
                  <span style={{fontSize:14,fontWeight:600,color:"#374151"}}>Overall Average</span>
                  <span style={{fontSize:24,fontWeight:800,color:sc((scores.outputQuality+scores.attendance+scores.teamwork)/3)}}>{((scores.outputQuality+scores.attendance+scores.teamwork)/3).toFixed(1)}/5</span>
                </div>
              </Card>
              <Card style={{marginBottom:16}}>
                <h3 style={{fontSize:14,fontWeight:700,color:"#374151",marginBottom:12}}>Written Feedback</h3>
                <textarea value={comment} onChange={e=>setComment(e.target.value)} placeholder="Write specific, constructive feedback for this review period..." style={{width:"100%",minHeight:100,padding:"12px 14px",border:"1.5px solid #e2e8f0",borderRadius:8,fontSize:13,lineHeight:1.7,resize:"vertical",color:"#374151",background:"#fff"}}/>
                <div style={{marginTop:10,display:"flex",gap:8}}>
                  <button onClick={async()=>{if(!comment.trim())return;al("imp",true);setAiCom(await improveComment(comment,scores));al("imp",false);}} disabled={!comment||aiLoad.imp} style={{padding:"8px 14px",background:comment?"#eff6ff":"#f8fafc",border:`1px solid ${comment?"#bfdbfe":"#e2e8f0"}`,borderRadius:7,color:comment?"#1d4ed8":"#94a3b8",fontSize:12,fontWeight:600}}>
                    {aiLoad.imp?"Improving...":"✦ Improve with AI"}
                  </button>
                  <button onClick={async()=>{if(!comment.trim())return;al("chk",true);setAiCon(await checkConsistency(comment,scores));al("chk",false);}} disabled={!comment||aiLoad.chk} style={{padding:"8px 14px",background:comment?"#eff6ff":"#f8fafc",border:`1px solid ${comment?"#bfdbfe":"#e2e8f0"}`,borderRadius:7,color:comment?"#1d4ed8":"#94a3b8",fontSize:12,fontWeight:600}}>
                    {aiLoad.chk?"Checking...":"✦ Check Alignment"}
                  </button>
                </div>
                {aiCon&&<div style={{background:"#eff6ff",border:"1px solid #bfdbfe",borderRadius:8,padding:14,marginTop:12}}><p style={{fontSize:11,fontWeight:700,color:"#1d4ed8",letterSpacing:1,marginBottom:6}}>✦ ALIGNMENT CHECK</p><p style={{fontSize:13,color:"#1e40af",lineHeight:1.7}}>{aiCon}</p></div>}
                {aiCom&&(<div style={{marginTop:12}}><div style={{background:"#eff6ff",border:"1px solid #bfdbfe",borderRadius:8,padding:14}}><p style={{fontSize:11,fontWeight:700,color:"#1d4ed8",letterSpacing:1,marginBottom:6}}>✦ AI-IMPROVED FEEDBACK</p><p style={{fontSize:13,color:"#1e40af",lineHeight:1.7}}>{aiCom}</p></div><button onClick={()=>{setComment(aiCom);setAiCom("");}} style={{marginTop:8,padding:"7px 14px",background:"#f0fdf4",border:"1px solid #bbf7d0",borderRadius:7,color:"#16a34a",fontSize:12,fontWeight:600}}>Use This Comment ✓</button></div>)}
              </Card>
              <Card style={{marginBottom:20}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div><h3 style={{fontSize:14,fontWeight:700,color:"#374151"}}>AI Performance Analysis</h3><p style={{fontSize:12,color:"#94a3b8",marginTop:2}}>{empRevs.length} review{empRevs.length!==1?"s":""} on record</p></div>
                  <button onClick={async()=>{al("tr",true);setAiTrend(await analyzePerformanceTrend(selEmp.name,empRevs));al("tr",false);}} disabled={aiLoad.tr} style={{padding:"8px 16px",background:"#1e40af",border:"none",borderRadius:7,color:"#fff",fontSize:12,fontWeight:600}}>
                    {aiLoad.tr?"Analyzing...":"Analyze →"}
                  </button>
                </div>
                {aiTrend&&<div style={{background:"#eff6ff",border:"1px solid #bfdbfe",borderRadius:8,padding:14,marginTop:12}}><p style={{fontSize:11,fontWeight:700,color:"#1d4ed8",letterSpacing:1,marginBottom:6}}>✦ PERFORMANCE TREND</p><p style={{fontSize:13,color:"#1e40af",lineHeight:1.7}}>{aiTrend}</p></div>}
              </Card>
              {submitted?<div style={{padding:"16px",background:"#f0fdf4",border:"1px solid #bbf7d0",borderRadius:10,textAlign:"center",color:"#16a34a",fontSize:14,fontWeight:600}}>✓ Review submitted successfully</div>:
              <button onClick={handleSubmit} style={{width:"100%",padding:"14px",background:"#1e40af",border:"none",borderRadius:10,color:"#fff",fontSize:14,fontWeight:700}}>Submit Review</button>}
            </div>
          </div>
        )}

        {/* HR ASSISTANT */}
        {view==="hr-assistant"&&(
          <div style={{maxWidth:720}}>
            <div style={{marginBottom:28}}><h1 style={{fontSize:24,fontWeight:800,color:"#0f172a",marginBottom:4}}>HR Assistant</h1><p style={{fontSize:14,color:"#64748b"}}>Ask questions about your team in plain English</p></div>
            <div style={{display:"flex",gap:8,marginBottom:14,flexWrap:"wrap"}}>
              {["Who hasn't been reviewed this month?","Who are the top performers?","Flag anyone with declining scores"].map(q=>(
                <button key={q} onClick={()=>setHrQ(q)} style={{padding:"7px 14px",background:"#eff6ff",border:"1px solid #bfdbfe",borderRadius:20,color:"#1d4ed8",fontSize:12,fontWeight:600}}>{q}</button>
              ))}
            </div>
            <div style={{display:"flex",gap:10,marginBottom:16}}>
              <input value={hrQ} onChange={e=>setHrQ(e.target.value)} onKeyDown={e=>e.key==="Enter"&&(async()=>{if(!hrQ.trim())return;al("hr",true);setHrA(await answerHR(hrQ,reviews,selMonth,selYear));al("hr",false);})()} placeholder="e.g. Who scored below 3 in teamwork this month?" style={{flex:1,padding:"12px 16px",border:"1.5px solid #e2e8f0",borderRadius:10,fontSize:14,color:"#374151",background:"#fff"}}/>
              <button onClick={async()=>{if(!hrQ.trim())return;al("hr",true);setHrA(await answerHR(hrQ,reviews,selMonth,selYear));al("hr",false);}} disabled={!hrQ||aiLoad.hr} style={{padding:"12px 24px",background:"#1e40af",border:"none",borderRadius:10,color:"#fff",fontSize:13,fontWeight:700,opacity:hrQ?1:0.5}}>
                {aiLoad.hr?"...":"Ask →"}
              </button>
            </div>
            {hrA&&<Card style={{marginBottom:24}}><p style={{fontSize:11,fontWeight:700,color:"#1d4ed8",letterSpacing:1,marginBottom:10}}>✦ HR ASSISTANT RESPONSE</p><p style={{fontSize:14,color:"#374151",lineHeight:1.8}}>{hrA}</p></Card>}
            <Card>
              <h3 style={{fontSize:14,fontWeight:700,color:"#374151",marginBottom:16}}>Team Snapshot — {selMonth} {selYear}</h3>
              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                {EMPLOYEES.map(emp=>{
                  const er=reviews.filter(r=>r.employeeId===emp.id);
                  const tm=er.find(r=>r.month===selMonth&&r.year===selYear);
                  const r3=er.slice(-3);
                  const a3=r3.length?(r3.reduce((s,r)=>s+(r.outputQuality+r.attendance+r.teamwork)/3,0)/r3.length).toFixed(1):null;
                  return(
                    <div key={emp.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 14px",background:"#f8fafc",borderRadius:8,border:"1px solid #f1f5f9"}}>
                      <div style={{display:"flex",alignItems:"center",gap:10}}><Av name={emp.name} size={32} bg={tm?"#1e40af":"#94a3b8"}/><div><p style={{fontSize:13,fontWeight:600,color:"#374151"}}>{emp.name}</p><p style={{fontSize:11,color:"#94a3b8"}}>{emp.dept}</p></div></div>
                      <div style={{display:"flex",alignItems:"center",gap:14}}>
                        {a3&&<div style={{textAlign:"right"}}><p style={{fontSize:10,color:"#94a3b8"}}>3-MO AVG</p><p style={{fontSize:16,fontWeight:800,color:sc(Number(a3))}}>{a3}</p></div>}
                        <Badge label={tm?"Reviewed ✓":"Pending"} type={tm?"success":"warning"}/>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

function EmployeeApp({ user, reviews, onLogout }) {
  const [aiTrend, setAiTrend] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const sorted = [...reviews].sort((a,b)=>new Date(`${b.year}-${MONTHS.indexOf(b.month)+1}-01`)-new Date(`${a.year}-${MONTHS.indexOf(a.month)+1}-01`));
  const latest = sorted[0];
  const avgAll = reviews.length?(reviews.reduce((s,r)=>s+(r.outputQuality+r.attendance+r.teamwork)/3,0)/reviews.length).toFixed(1):null;
  return (
    <div style={{minHeight:"100vh",background:"#f8fafc",fontFamily:"'Plus Jakarta Sans',sans-serif"}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');*{box-sizing:border-box;margin:0;padding:0;}button{font-family:inherit;cursor:pointer;}::-webkit-scrollbar{width:5px}::-webkit-scrollbar-thumb{background:#cbd5e1;border-radius:3px}`}</style>
      <div style={{background:"#fff",borderBottom:"1px solid #e2e8f0",padding:"0 32px",height:60,display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:100}}>
        <div style={{display:"flex",alignItems:"center",gap:8}}><div style={{width:30,height:30,background:"#1e40af",borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:14}}>◈</div><span style={{fontSize:15,fontWeight:800,color:"#0f172a"}}>Crystal People</span></div>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{textAlign:"right"}}><div style={{fontSize:13,fontWeight:600,color:"#0f172a"}}>{user.name}</div><div style={{fontSize:11,color:"#64748b"}}>{user.dept}</div></div>
          <Av name={user.name} size={34} bg="#1e40af"/>
          <button onClick={onLogout} style={{padding:"6px 14px",background:"#f8fafc",border:"1px solid #e2e8f0",borderRadius:7,color:"#64748b",fontSize:12,fontWeight:600}}>Sign Out</button>
        </div>
      </div>
      <div style={{padding:"28px 32px",maxWidth:900,margin:"0 auto"}}>
        <div style={{background:"linear-gradient(135deg,#1e3a8a,#2563eb)",borderRadius:16,padding:"28px 32px",marginBottom:24,color:"#fff"}}>
          <p style={{fontSize:12,fontWeight:600,color:"rgba(255,255,255,0.6)",letterSpacing:1,marginBottom:8}}>MY PERFORMANCE</p>
          <h1 style={{fontSize:28,fontWeight:800,marginBottom:4}}>{user.name}</h1>
          <p style={{fontSize:14,color:"rgba(255,255,255,0.7)"}}>{user.dept} · {reviews.length} review{reviews.length!==1?"s":""} on record</p>
        </div>
        {latest&&(
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:24}}>
            {[{label:"LATEST AVG",value:((latest.outputQuality+latest.attendance+latest.teamwork)/3).toFixed(1),sub:`${latest.month} ${latest.year}`},{label:"ALL-TIME AVG",value:avgAll,sub:`${reviews.length} reviews`},{label:"OUTPUT QUALITY",value:latest.outputQuality,sub:"latest"},{label:"TEAMWORK",value:latest.teamwork,sub:"latest"}].map(({label,value,sub})=>(
              <Card key={label} style={{textAlign:"center",padding:18}}>
                <p style={{fontSize:10,fontWeight:700,color:"#94a3b8",letterSpacing:1,marginBottom:8}}>{label}</p>
                <p style={{fontSize:30,fontWeight:800,color:sc(Number(value))}}>{value}</p>
                <p style={{fontSize:11,color:"#94a3b8",marginTop:4}}>{sub}</p>
              </Card>
            ))}
          </div>
        )}
        <Card style={{marginBottom:24}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div><h3 style={{fontSize:15,fontWeight:700,color:"#374151"}}>✦ AI Performance Narrative</h3><p style={{fontSize:12,color:"#94a3b8",marginTop:2}}>AI-generated analysis of your performance trends</p></div>
            <button onClick={async()=>{setAiLoading(true);setAiTrend(await analyzePerformanceTrend(user.name,[...reviews].sort((a,b)=>new Date(`${a.year}-${MONTHS.indexOf(a.month)+1}-01`)-new Date(`${b.year}-${MONTHS.indexOf(b.month)+1}-01`))));setAiLoading(false);}} disabled={aiLoading} style={{padding:"8px 18px",background:"#1e40af",border:"none",borderRadius:8,color:"#fff",fontSize:13,fontWeight:600}}>
              {aiLoading?"Analyzing...":"Generate →"}
            </button>
          </div>
          {aiTrend&&<div style={{marginTop:14,padding:"14px 16px",background:"#eff6ff",border:"1px solid #bfdbfe",borderRadius:8}}><p style={{fontSize:13,color:"#1e40af",lineHeight:1.8}}>{aiTrend}</p></div>}
          {!aiTrend&&<p style={{fontSize:13,color:"#94a3b8",marginTop:10}}>Click Generate to get an AI-powered summary of your performance trajectory.</p>}
        </Card>
        <h2 style={{fontSize:16,fontWeight:700,color:"#374151",marginBottom:16}}>Review Timeline</h2>
        {sorted.length===0&&<Card style={{textAlign:"center",padding:40,color:"#94a3b8"}}>No reviews yet. Your manager hasn't submitted any reviews.</Card>}
        <div style={{display:"flex",flexDirection:"column",gap:16}}>
          {sorted.map((r,i)=>{
            const avg=((r.outputQuality+r.attendance+r.teamwork)/3).toFixed(1);
            return(
              <Card key={r.id} style={{borderLeft:`4px solid ${sc(Number(avg))}`,padding:24}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:16}}>
                  <div><div style={{display:"flex",alignItems:"center",gap:10,marginBottom:4}}><h3 style={{fontSize:16,fontWeight:700,color:"#0f172a"}}>{r.month} {r.year}</h3>{i===0&&<Badge label="Most Recent" type="blue"/>}</div><p style={{fontSize:12,color:"#94a3b8"}}>Performance Review</p></div>
                  <div style={{textAlign:"right"}}><p style={{fontSize:32,fontWeight:800,color:sc(Number(avg))}}>{avg}</p><p style={{fontSize:11,color:"#94a3b8"}}>overall score</p></div>
                </div>
                <div style={{marginBottom:r.comment?16:0}}>
                  <ScoreBar value={r.outputQuality} label="Output Quality"/>
                  <ScoreBar value={r.attendance} label="Attendance"/>
                  <ScoreBar value={r.teamwork} label="Teamwork"/>
                </div>
                {r.comment&&<div style={{padding:"12px 16px",background:"#f8fafc",border:"1px solid #e2e8f0",borderRadius:8}}><p style={{fontSize:11,fontWeight:700,color:"#94a3b8",marginBottom:6}}>MANAGER FEEDBACK</p><p style={{fontSize:13,color:"#374151",lineHeight:1.7,fontStyle:"italic"}}>"{r.comment}"</p></div>}
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}