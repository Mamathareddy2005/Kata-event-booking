import { useEffect, useMemo, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Booking, Event, User } from './types';
import { authApi, bookingApi, eventApi } from './lib/api';
import { GoogleLogin } from '@react-oauth/google';

const CITIES = [['Mumbai','मुंबई'],['Delhi','दिल्ली'],['Bengaluru','बेंगलुरु'],['Hyderabad','हैदराबाद'],['Pune','पुणे'],['Chennai','चेन्नई']];
const CATS = ['music','comedy','sports','theatre','conference'];
const MOODS = [
 {id:'mehfil',tag:'LATE NIGHT MEHFIL',title:'Sitar, Jazz & Starlight',desc:'Soulful acoustic & classical nights to unwind after work.',cats:['music'],maxP:3000},
 {id:'drip',tag:'DESI DRIP & INDIE',title:'Loud, Local & Electric',desc:'Homegrown indie bands, hip-hop & stage spectacles.',cats:['music','theatre'],maxP:1500},
 {id:'vasool',tag:'FULL PAISA VASOOL',title:'Big Laughs Under ₹800',desc:'Stand-up comedy & open mics that cure weekday stress.',cats:['comedy'],maxP:800},
 {id:'stadium',tag:'MAIN CHARACTER ENERGY',title:'Roaring Crowds & Derbies',desc:'High-voltage stadium clashes & flagship summits.',cats:['sports','conference'],maxP:3000}
];

const inr=(n:number)=>'₹'+Number(n).toLocaleString('en-IN');
const dateLabel=(v:string)=>new Date(v).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
const isStarted=(e:Event)=>new Date(e.dateTime).getTime()<=Date.now();
const loginSchema=z.object({email:z.string().email('Enter a valid email'),password:z.string().min(8,'Password must be at least 8 characters')});
const registerSchema=loginSchema.extend({name:z.string().min(2,'Enter your name')});
type AuthValues=z.infer<typeof registerSchema>;

function Toast({message,onClose}:{message:string;onClose:()=>void}){
 useEffect(()=>{if(!message)return;const t=setTimeout(onClose,3000);return()=>clearTimeout(t)},[message,onClose]);
 return message?<div className="toast">{message}</div>:null;
}

function Flower(){
  return <svg viewBox="0 0 100 100" style={{width:34,height:34,animation:'spin 22s linear infinite'}} aria-hidden="true">
    {Array.from({length:12},(_,i)=><ellipse key={i} cx="50" cy="17" rx="8" ry="20" fill="#18B4E9" stroke="#2A2118" strokeWidth="2" transform={`rotate(${i*30} 50 50)`}/>)}
    <circle cx="50" cy="50" r="14" fill="#FFC21A" stroke="#2A2118" strokeWidth="2"/>
  </svg>
}

function Header({user,logout,city,onChangeCity,bookingsCount,onAuth}:{user:User|null;logout:()=>void;city:string;onChangeCity:()=>void;bookingsCount:number;onAuth:()=>void}){
 return <>
   <div id="protoBanner"><span>✨ KATA — EXPLORE (कट) · Interactive Indian Maximalist Ticket System</span></div>
   <nav>
    <a href="#top" className="logo"><Flower/>Kata<em>—</em>Explore <span className="dev-tag rz">कट</span></a>
    <a href="#drops" className="nav-link hide">Latest</a><a href="#moods" className="nav-link hide">Moods</a><a href="#shows" className="nav-link hide">All shows</a><a href="#account" className="nav-link hide">My account</a>
    <button className="pill" onClick={onChangeCity}>📍 {city.toUpperCase()}</button>
    {user?<><span className={`pill ${user.role==='admin'?'role-admin':''}`}>{user.role.toUpperCase()}: {user.name}</span><button className="pill" onClick={logout}>LOG OUT</button></>:<button className="pill" onClick={onAuth}>SIGN IN</button>}
    <a href="#account" className="acc" aria-label="Account"><span>{user?.name?.[0]?.toUpperCase()||'?'}</span><b>{bookingsCount}</b></a>
   </nav>
 </>;
}

function Poster({event,onBook}:{event:Event;onBook:(e:Event)=>void}){
 const sold=event.seatsAvailable<=0, past=isStarted(event), state=past?'STARTED':sold?'SOLD OUT':event.seatsAvailable<=10?'FEW LEFT':'';
 const theme=/^(green|cyan|blue|coral|maroon|yellow|teal|red)$/.test(event.theme)?event.theme:'cyan';
 return <article className={`poster th-${theme}`} role="button" tabIndex={0} aria-disabled={sold||past} onClick={()=>!sold&&!past&&onBook(event)} onKeyDown={e=>{if((e.key==='Enter'||e.key===' ')&&!sold&&!past)onBook(event)}}>
  <div className="jharokha-frame"/><div className="art-svg"><svg viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="4"><circle cx="100" cy="100" r="66" strokeDasharray="8 6"/><path d="M100 24 L118 76 L174 76 L128 110 L146 166 L100 132 L54 166 L72 110 L26 76 L82 76Z"/></svg></div>
  <span className="dv">{event.devanagariWord||'शो'}</span>{state&&<span className="rubber">{state}</span>}
  <div className="top"><span>{event.city}</span><span>{dateLabel(event.dateTime)}</span></div>
  <div style={{marginTop:'auto',marginBottom:10}}><div className="tt">{event.name}</div><div className="venue-sub">📍 {event.venue}</div></div>
  <div className="bot"><span className="pr">{inr(event.price)}</span><span className="book-cta">{past?'ENDED':sold?'FULL':'BOOK ›'}</span></div>
 </article>;
}

function Ticket({booking,onCancel,busy}:{booking:Booking;onCancel:(id:string)=>void;busy:boolean}){
 const e=booking.event;
 return <div>
   <div className={`tkw ${booking.status==='cancelled'?'static':''}`}>
     <div className="tkmain notch">
       <div className="tkhead"><span>KATA — EXPLORE · कट</span><span>{booking.bookingRef}</span></div>
       <div className="tkbody"><h4>{e?.name||'Event details unavailable'}</h4><p>📍 {e?.venue||'Venue'}{e?.city?`, ${e.city}`:''}</p><p>🗓 {e?dateLabel(e.dateTime):new Date(booking.createdAt).toLocaleDateString('en-IN')}</p><p style={{fontWeight:800,color:'var(--vermilion)'}}>{booking.tickets} ADMIT · {inr(booking.total)}</p></div>
       <div className={`stp ${booking.status==='cancelled'?'x':''}`}>{booking.status==='cancelled'?'CANCELLED':'CONFIRMED'}</div>
     </div>
     <div className="stub notch"><span className="v">{booking.bookingRef}</span><div className="bar"/><span>ADMIT {booking.tickets}</span></div>
   </div>
   {booking.status==='confirmed'&&e&&!isStarted(e)&&<div style={{textAlign:'right'}}><button className="punch" disabled={busy} onClick={()=>onCancel(booking.id)} style={{marginTop:10,background:'var(--vermilion)',fontSize:14}}>CANCEL PASS</button></div>}
 </div>;
}

function AuthPanel({onSuccess}:{onSuccess:()=>void}){
 const [mode,setMode]=useState<'login'|'register'>('login');
 const [error,setError]=useState('');
 
 const form=useForm<AuthValues>({
  resolver:zodResolver(mode==='login'?loginSchema:registerSchema),
  defaultValues:{name:'',email:'',password:''}
 });

 const mutation=useMutation({
   mutationFn:(v:AuthValues)=>mode==='login'?authApi.login({email:v.email,password:v.password}):authApi.register({name:v.name,email:v.email,password:v.password}),
   onSuccess:data=>{
     localStorage.setItem('kata_token',data.token);
     localStorage.setItem('kata_user',JSON.stringify(data.user));
     onSuccess();
   },
   onError:e=>setError((e as Error).message)
 });

 // GOOGLE LOGIN HANDLER
 const handleGoogleSuccess = async (credentialResponse: any) => {
   try {
     // 1. Send the token to your backend
     const res = await fetch('http://localhost:3000/api/auth/google', {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify({ credential: credentialResponse.credential }),
     });
     
     const data = await res.json();
     
     // 2. Save the app's token and user info
     if (res.ok) {
       localStorage.setItem('kata_token', data.token);
       localStorage.setItem('kata_user', JSON.stringify(data.user));
       onSuccess(); // Close modal and reload app state
     } else {
       setError(data.message || 'Google login failed');
     }
   } catch (err) {
     setError('Network error during Google login');
   }
 };

 return (
   <form className="auth-panel" onSubmit={form.handleSubmit(v=>{setError('');mutation.mutate(v)})}>
     <h2 className="h2">{mode==='login'?'Welcome back':'Join the party'}</h2>
     <p>Sign in to book tickets and see your ticket history.</p>
     
     {/* Google Login Button (Optional) */}
     <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
       <GoogleLogin
         onSuccess={handleGoogleSuccess}
         onError={() => setError('Google Login Failed')}
         shape="pill"
         theme="filled_black"
       />
     </div>

     <div style={{ textAlign: 'center', margin: '10px 0', fontSize: '14px', opacity: 0.6 }}>
       — OR USE EMAIL —
     </div>

     {mode==='register' && (
       <>
         <label>YOUR NAME<input {...form.register('name')} placeholder="FULL NAME"/></label>
         {form.formState.errors.name && <small className="form-error">{form.formState.errors.name.message}</small>}
       </>
     )}
     
     <label>EMAIL<input type="email" {...form.register('email')} placeholder="YOU@EXAMPLE.COM"/></label>
     {form.formState.errors.email && <small className="form-error">{form.formState.errors.email.message}</small>}
     
     <label>PASSWORD<input type="password" {...form.register('password')} placeholder="AT LEAST 8 CHARACTERS"/></label>
     {form.formState.errors.password && <small className="form-error">{form.formState.errors.password.message}</small>}
     
     {error && <p className="form-error">{error}</p>}
     
     <button className={`punch ${mutation.isPending?'busy':''}`} disabled={mutation.isPending}>
       {mode==='login'?'SIGN IN':'CREATE ACCOUNT'}
     </button>
     
     <button type="button" className="tab" style={{marginLeft:12,color:'var(--ink)',borderColor:'var(--ink)'}} onClick={()=>{setMode(mode==='login'?'register':'login');setError('');form.reset()}}>
       {mode==='login'?'CREATE AN ACCOUNT':'I ALREADY HAVE AN ACCOUNT'}
     </button>
   </form>
 );
}

function Home({user,onAuth,city,setCity}:{user:User|null;onAuth:()=>void;city:string;setCity:(s:string)=>void}){
 const qc=useQueryClient();const [query,setQuery]=useState('');const [category,setCategory]=useState('');const [minPrice,setMinPrice]=useState(0);const [mood,setMood]=useState('');const [allCities,setAllCities]=useState(false);const [selected,setSelected]=useState<Event|null>(null);const [qty,setQty]=useState(1);const [toast,setToast]=useState('');
 const [printingBooking, setPrintingBooking] = useState<Booking | null>(null);
 
 const {data:rawEvents,isLoading,isError,error}=useQuery({queryKey:['events',query,category,minPrice],queryFn:()=>query||category||minPrice?eventApi.search({q:query||undefined,category:category||undefined,minPrice:minPrice||undefined}):eventApi.list()});
 const bookingsQuery=useQuery({queryKey:['bookings'],queryFn:bookingApi.mine,enabled:!!user});
 
 const bookingMutation=useMutation({
   mutationFn:({id,tickets}:{id:string;tickets:number})=>eventApi.book(id,tickets),
   onSuccess:(data)=>{
     qc.invalidateQueries({queryKey:['events']});
     qc.invalidateQueries({queryKey:['bookings']});
     setPrintingBooking(data);
   },
   onError:e=>setToast((e as Error).message)
 });
 
 const cancelMutation=useMutation({mutationFn:bookingApi.cancel,onSuccess:()=>{qc.invalidateQueries({queryKey:['bookings']});qc.invalidateQueries({queryKey:['events']});setToast('Booking cancelled.')}})
 
 // Safe unwrapping
 const safeEvents: Event[] = Array.isArray(rawEvents) ? rawEvents : (rawEvents as any)?.data || (rawEvents as any)?.events || [];
 const safeBookings: Booking[] = Array.isArray(bookingsQuery.data) ? bookingsQuery.data : (bookingsQuery.data as any)?.data || (bookingsQuery.data as any)?.bookings || [];

 const visible = safeEvents;
 const featured=safeEvents.filter((e: Event)=>!isStarted(e)&&e.seatsAvailable>0).slice(0,3);
 
 const [gate,setGate]=useState(false);
 const chooseCity=(c:string)=>{setCity(c);sessionStorage.setItem('kata_city',c);setGate(false)};
 const book=(e:Event)=>{if(!user){onAuth();setToast('Please sign in before booking.');return}setQty(1);setSelected(e)};
 
 const myBookings = safeBookings;

 return <>
   <Header user={user} logout={()=>{localStorage.removeItem('kata_token');localStorage.removeItem('kata_user');window.location.reload()}} city={city} onChangeCity={()=>setGate(true)} bookingsCount={myBookings.filter((b: Booking)=>b.status==='confirmed').length} onAuth={onAuth}/>
   
   {gate&&<div id="gate" role="dialog" aria-modal="true" aria-label="Pick your city"><div className="gate-in"><p className="gq">U live only once — oops, exactly! So where tonight?</p><h1 className="an gh">Pick your city</h1><div className="cities">{CITIES.map(([c,h],i)=><button key={c} className="city notch" style={{background:['#F3EBDD','#7DBB87','#F0A3A8','#FFC21A','#18B4E9','#DDDAD2'][i]}} onClick={()=>chooseCity(c)}><span className="dvn">{h}</span><span className="cn">{c}</span><small>{safeEvents.filter((e: Event)=>e.city===c&&!isStarted(e)).length} LIVE SHOWS</small></button>)}</div><p className="gfine">Events, prices and seats are shown for the city you choose. Switch anytime from the top bar.</p></div></div>}
   
   <header className="sec hero" id="top">
     <div className="mand" style={{top:-120,left:-120}}><Mandala/></div><div className="mand rev-spin" style={{top:-120,right:-120}}><Mandala/></div>
     <div className="in-w"><div className="hero-badges"><button className="cityline" onClick={()=>setGate(true)}>📍 {city.toUpperCase()} · CHANGE CITY</button></div><h1>We live only once —<br/> make it memorable!<span className="caret"/></h1><p>Pamper yourself after a hectic week — concerts, comedy, cricket &amp; mehfils with ₹0 fee.</p><div className="sub"><a href="#shows"><button className="punch" style={{background:'var(--marigold)',color:'var(--ink)'}}>FIND YOUR SHOW</button></a><a href="#moods"><button className="punch" style={{background:'var(--peacock)',color:'var(--ink)'}}>PICK A MOOD ✨</button></a></div></div>
   </header>
   
   <div className="tick"><div className="tick-inner">{[...featured,...featured,...featured].map((e, i)=><span className="tick-item" key={`${e.id}-${i}`}>★ TODAY’S SPECIALS — GRAB FAST <button className="tick-chip" onClick={()=>book(e)}>{e.city}: {e.name} ({inr(e.price)})</button></span>)}</div></div>
   
   <section className="sec drops" id="drops"><div className="in-w"><div style={{display:'flex',justifyContent:'space-between',flexWrap:'wrap',gap:12}}><h2 className="h2" style={{color:'var(--marigold)'}}>Fresh on the bill</h2><span style={{color:'var(--peacock)',fontWeight:800}}>★ GRAB YOUR SPOT BEFORE IT'S TOO LATE ★</span></div><div className="grid">{featured.map((e: Event)=><Poster key={e.id} event={e} onBook={book}/>)}</div></div></section>
   
   <div className="truck-border"/>
   
   <section className="sec band-y" id="breakBand"><div className="in-w"><div className="snapq">You definitely need a <button className="brk" onClick={e=>e.currentTarget.classList.toggle('snapped')}><span>bre</span><span>ak*</span></button></div><div className="after">…so give yourself a little love &amp; grab a front-row seat.</div></div></section>
   
   <div className="patchwork-strip"/>
   
   <section className="sec moods-sec" id="moods"><div className="in-w"><h2 className="h2" style={{color:'var(--marigold)'}}>What’s your desi drip tonight?</h2><p style={{fontSize:19,fontWeight:700}}>Tap a mood card to filter the bill below — or mix &amp; match your vibe.</p><div className="mood-grid">{MOODS.map(m=><button key={m.id} className="mood-card" aria-pressed={mood===m.id} onClick={()=>setMood(mood===m.id?'':m.id)}><span className="m-tag">{m.tag}</span><span className="m-title">{m.title}</span><span className="m-desc">{m.desc}</span></button>)}</div></div></section>
   
   <div className="truck-border"/>
   
   <section className="sec shows" id="shows"><div className="in-w"><div style={{display:'flex',justifyContent:'space-between',alignItems:'end',flexWrap:'wrap'}}><div><h2 className="h2">Every show, one scroll</h2><p style={{fontSize:19,fontWeight:700}}>The price printed on the poster is the price you pay. ₹0 convenience fee.</p></div><label style={{background:'var(--marigold)',padding:8,border:'2px solid var(--ink)'}}><input type="checkbox" checked={allCities} onChange={e=>setAllCities(e.target.checked)}/> SHOW ALL CITIES</label></div>
   
   <div className="fbar"><label>Search<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="JAZZ, DELHI, JZZ-01"/></label><label>Category<select value={category} onChange={e=>setCategory(e.target.value)}><option value="">ALL CATEGORIES</option>{CATS.map(c=><option key={c} value={c}>{c.toUpperCase()}</option>)}</select></label><label>Min <b>{inr(minPrice)}</b><input type="range" min="0" max="3000" step="100" value={minPrice} onChange={e=>setMinPrice(+e.target.value)}/></label><button className="punch" onClick={()=>{setQuery('');setCategory('');setMinPrice(0);setMood('')}}>RESET</button></div>
   
   <p style={{fontWeight:800,color:'var(--vermilion)'}}>{visible.length} SHOWS ON THE BILL</p>{isLoading?<div className="loading-state">FETCHING THE BILL…</div>:isError?<div className="error-state">Could not load events: {(error as Error).message}. Check that the API is running.</div>:visible.length?<div className="grid">{visible.map((e: Event)=><Poster key={e.id} event={e} onBook={book}/>)}</div>:<div className="loading-state">NO SHOWS MATCH THIS FILTER. TRY RESET.</div>}
   </div></section>
   
   <div className="patchwork-strip"/>
   
   <section className="sec account" id="account"><div className="in-w"><h2 className="h2" style={{color:'var(--marigold)'}}>Your account &amp; ticket history</h2>{user?<><span style={{background:'var(--peacock)',padding:'4px 14px',border:'3px solid var(--ink)',fontWeight:800}}>LOGGED IN AS {user.name} ({user.role})</span><div className="stats"><div className="stat"><b>{myBookings.reduce((n,b)=>n+b.tickets,0)}</b><span>TICKETS BOOKED</span></div><div className="stat"><b>{inr(myBookings.filter(b=>b.status==='confirmed').reduce((n,b)=>n+b.total,0))}</b><span>ACTIVE SPEND</span></div><div className="stat"><b>{myBookings.filter(b=>b.status==='confirmed'&&b.event&&isStarted(b.event)).length}</b><span>ATTENDED</span></div><div className="stat"><b>{myBookings.filter(b=>b.status==='confirmed'&&b.event&&!isStarted(b.event)).length}</b><span>UPCOMING</span></div></div><div className="tkl">{bookingsQuery.isLoading?<div className="skeleton-row"/>:myBookings.length?myBookings.map(b=><Ticket key={b.id} booking={b} onCancel={id=>cancelMutation.mutate(id)} busy={cancelMutation.isPending}/>):<p className="rz" style={{fontSize:28}}>Nothing here yet — your next memory starts at <a href="#shows" style={{color:'var(--marigold)'}}>All shows</a>.</p>}</div>{bookingsQuery.isError&&<p className="form-error">{(bookingsQuery.error as Error).message}</p>}</>:<div><p>Sign in to see your ticket history and manage bookings.</p><button className="punch" onClick={onAuth}>SIGN IN / REGISTER</button></div>}</div></section>
   
   <div className="truck-border"/><footer style={{background:'var(--ink)',color:'var(--paper)',textAlign:'center',padding:'64px 20px 36px'}}><div className="in-w"><div className="rz" style={{fontSize:48}}>Kata<em style={{color:'var(--marigold)'}}>—</em>Explore <span style={{color:'var(--rani)'}}>कट</span></div><p style={{fontWeight:800,fontSize:20,color:'var(--marigold)'}}>U live only once. Make it memorable.</p><small style={{display:'block',fontSize:13,textTransform:'none',opacity:.78}}>T&amp;C: ₹0 convenience fees added at checkout. Cancel any time before the show starts and seats return straight to the pool.</small></div></footer>
   
   {selected&&<div className="page on" role="dialog" aria-modal="true">
     <button className="close" onClick={()=>{setSelected(null); setPrintingBooking(null);}}>✕</button>
     
     {printingBooking ? (
       <div style={{ padding: '40px 20px', textAlign: 'center' }}>
         <div className="printer">
           <div className="slotbar"><span className="led"/></div>
           <div className="feed">
             <div className="tkw done">
               <div className="tkmain notch">
                 <div className="tkhead" style={{background:'var(--rani)',color:'#fff'}}>
                   <span>KATA — EXPLORE</span>
                   <span>{printingBooking.bookingRef}</span>
                 </div>
                 <div className="tkbody">
                   <h4>{selected.name}</h4>
                   <p>📍 {selected.venue}, {selected.city}</p>
                   <p>🗓 {dateLabel(selected.dateTime)}</p>
                   <p style={{fontWeight:800,color:'var(--vermilion)'}}>{printingBooking.tickets} ADMIT · {inr(printingBooking.total)}</p>
                 </div>
                 <div className="stp">CONFIRMED</div>
               </div>
               <div className="stub notch">
                 <span className="v">{printingBooking.bookingRef}</span>
                 <div className="bar"/>
                 <span>ADMIT {printingBooking.tickets}</span>
               </div>
             </div>
           </div>
         </div>
         <h2 className="rz" style={{marginTop: 20, fontSize: 32}}>Ticket Printed!</h2>
         <p style={{fontWeight: 700}}>Your pass is confirmed. Enjoy the show.</p>
         <button className="punch" onClick={() => { setSelected(null); setPrintingBooking(null); }} style={{marginTop: 20}}>DONE</button>
       </div>
     ) : (
       <div className="pg-h">
         <Poster event={selected} onBook={()=>{}}/>
         <div>
           <span className="rubber">THE COUNTER</span>
           <h2>{selected.name}</h2>
           <p>📍 {selected.venue}, {selected.city}</p>
           <p>🗓 {dateLabel(selected.dateTime)}</p>
           <p>AVAILABLE: {selected.seatsAvailable}</p>
           
           <div className="counter">
             <button disabled={qty<=1} onClick={()=>setQty(q=>Math.max(1,q-1))}>−</button>
             <b style={{fontSize:30}}>{qty}</b>
             <button disabled={qty>=Math.min(10,selected.seatsAvailable)} onClick={()=>setQty(q=>Math.min(10,selected.seatsAvailable,q+1))}>+</button>
           </div>
           
           <div className="sum">
             <div><span>{qty} × TICKET</span><b>{inr(selected.price*qty)}</b></div>
             <div><span>CONVENIENCE FEE</span><b>₹0</b></div>
             <div className="tot"><span>TOTAL</span><b>{inr(selected.price*qty)}</b></div>
           </div>
           
           <p className="err">{bookingMutation.isError?(bookingMutation.error as Error).message:''}</p>
           <button 
             className={`confirm ${bookingMutation.isPending?'busy':''}`} 
             disabled={bookingMutation.isPending||qty>selected.seatsAvailable} 
             onClick={()=>bookingMutation.mutate({id:selected.id,tickets:qty})}
           >
             {bookingMutation.isPending ? 'PROCESSING...' : 'CONFIRM BOOKING'}
           </button>
         </div>
       </div>
     )}
   </div>}
   <Toast message={toast} onClose={()=>setToast('')}/>
 </>;
}

function Mandala(){
  return <svg viewBox="0 0 200 200" fill="none">
    <circle cx="100" cy="100" r="92" stroke="#FFC21A" strokeWidth="3" strokeDasharray="8 6"/><circle cx="100" cy="100" r="76" stroke="#18B4E9" strokeWidth="2.5"/><circle cx="100" cy="100" r="56" stroke="#FFC21A" strokeWidth="2" strokeDasharray="4 4"/>
    {Array.from({length:12},(_,i)=><ellipse key={i} cx="100" cy="34" rx="10" ry="26" stroke="#FFC21A" strokeWidth="2" transform={`rotate(${i*30} 100 100)`}/>)}
    <circle cx="100" cy="100" r="22" fill="#E8267B" stroke="#2A2118" strokeWidth="3"/><circle cx="100" cy="100" r="10" fill="#FFC21A"/>
  </svg>
}

export default function App(){
 const [user,setUser]=useState<User|null>(()=>{try{return JSON.parse(localStorage.getItem('kata_user')||'null')}catch{return null}});
 const [auth,setAuth]=useState(false);const [city,setCity]=useState(sessionStorage.getItem('kata_city')||'Mumbai');
 
 const handleCity=(v:string)=>{setCity(v);sessionStorage.setItem('kata_city',v)};
 const handleAuth=()=>setAuth(true);
 
 return <Routes>
   <Route path="*" element={
     <>
       <Home user={user} onAuth={handleAuth} city={city} setCity={handleCity}/>
       {auth&&<div className="page on" role="dialog" aria-modal="true"><button className="close" onClick={()=>setAuth(false)}>✕</button><AuthPanel onSuccess={()=>{setUser(JSON.parse(localStorage.getItem('kata_user')||'null'));setAuth(false)}}/></div>}
     </>
   }/>
 </Routes>;
}