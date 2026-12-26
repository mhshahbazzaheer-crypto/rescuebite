import React, { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { MapPin, Search, ShoppingBag, Store, ShieldCheck, Plus, LogIn, Leaf } from 'lucide-react';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = url && key ? createClient(url, key) : null;

const demo = [
  {id:'d1', title:'Bakery Surprise Box', business_name:'Demo Bakery · Saddar', area:'Saddar, Rawalpindi', city:'Rawalpindi', price:350, original_price:700, quantity:5, pickup_start:'6:00 PM', pickup_end:'8:00 PM', category:'Bakery', description:'A mixed box of same-day bakery items. Contents vary by availability.'},
  {id:'d2', title:'Cafe Snack Bundle', business_name:'Demo Cafe · F-10', area:'F-10, Islamabad', city:'Islamabad', price:450, original_price:900, quantity:3, pickup_start:'7:00 PM', pickup_end:'9:00 PM', category:'Cafe', description:'A selection of safely stored cafe snacks available for collection.'},
  {id:'d3', title:'Fresh Bread Bundle', business_name:'Demo Bakers · Bahria Town', area:'Bahria Town, Rawalpindi', city:'Rawalpindi', price:250, original_price:500, quantity:8, pickup_start:'5:30 PM', pickup_end:'7:30 PM', category:'Bakery', description:'Assorted bread and rolls from today. Ask the merchant about allergens.'}
];

export default function App() {
  const [listings,setListings] = useState(demo);
  const [city,setCity] = useState('All areas');
  const [search,setSearch] = useState('');
  const [tab,setTab] = useState('discover');
  const [selected,setSelected] = useState(null);
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [user,setUser] = useState(null);
  const [message,setMessage] = useState('');
  const [orders,setOrders] = useState([]);
  const [showAdd,setShowAdd] = useState(false);
  const [form,setForm] = useState({title:'',business_name:'',area:'',city:'Rawalpindi',price:'',original_price:'',quantity:'1',pickup_start:'6:00 PM',pickup_end:'8:00 PM',category:'Bakery',description:''});

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({data})=>setUser(data.session?.user ?? null));
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_e,session)=>setUser(session?.user ?? null));
    supabase.from('listings').select('*').eq('is_active',true).order('created_at',{ascending:false})
      .then(({data,error})=>{ if (!error && data) setListings(data); });
    return ()=>subscription.unsubscribe();
  },[]);

  const filtered = useMemo(()=>listings.filter(x =>
    (city==='All areas' || x.city===city) &&
    `${x.title} ${x.business_name} ${x.area} ${x.category}`.toLowerCase().includes(search.toLowerCase())
  ),[listings,city,search]);

  async function auth(mode) {
    setMessage('');
    if (!supabase) { setMessage('Connect your free Supabase project first. See SETUP.md.'); return; }
    const result = mode==='signup'
      ? await supabase.auth.signUp({email,password})
      : await supabase.auth.signInWithPassword({email,password});
    setMessage(result.error?.message || (mode==='signup'?'Account created. Check your email if confirmation is enabled.':'Signed in.'));
  }
  async function reserve(item) {
    if (!user) { setMessage('Please sign in before reserving.'); setTab('account'); return; }
    if (!supabase) { setMessage('Demo mode: connect Supabase to save real reservations.'); return; }
    const {error} = await supabase.from('orders').insert({listing_id:item.id, customer_id:user.id, quantity:1, status:'reserved'});
    setMessage(error?.message || 'Reservation submitted. Contact the merchant to confirm collection details.');
    if (!error) setOrders(v=>[{...item,order_status:'reserved'},...v]);
  }
  async function addListing(e) {
    e.preventDefault();
    if (!supabase || !user) { setMessage('Sign in and connect Supabase to publish listings.'); return; }
    const payload={...form, price:Number(form.price), original_price:Number(form.original_price), quantity:Number(form.quantity), merchant_id:user.id, is_active:true};
    const {data,error}=await supabase.from('listings').insert(payload).select().single();
    if (error) setMessage(error.message);
    else {setListings(v=>[data,...v]);setShowAdd(false);setMessage('Listing submitted.');}
  }

  return <div className="app">
    <header className="topbar">
      <a className="brand" href="#" onClick={()=>setTab('discover')}><span className="brandmark"><Leaf size={22}/></span><span>rescue<span className="brandlight">bite</span><small>GOOD FOOD. LESS WASTE.</small></span></a>
      <nav><button className={tab==='discover'?'nav active':'nav'} onClick={()=>setTab('discover')}>Discover</button><button className={tab==='merchant'?'nav active':'nav'} onClick={()=>setTab('merchant')}>For businesses</button><button className={tab==='account'?'nav active':'nav'} onClick={()=>setTab('account')}>{user?'My account':'Sign in'}</button></nav>
    </header>
    <main>
      <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><MapPin size={14}/> RAWALPINDI · ISLAMABAD</div><h1>Good food deserves<br/><em>a second chance.</em></h1><p>Discover delicious surplus food from local bakeries, cafes and restaurants — at a fraction of the original price.</p><button className="primary" onClick={()=>document.getElementById('offers')?.scrollIntoView({behavior:'smooth'})}>Explore food deals <span>→</span></button><div className="hero-note"><ShieldCheck size={16}/> Local collection · Reduced food waste</div></div>
        <div className="hero-art"><div className="art-circle"></div><div className="food-card"><div className="food-emoji">🥐</div><b>Surprise food box</b><span>Today's good finds</span><strong>Up to 50% off</strong></div><div className="floating leaf1">🌿</div><div className="floating leaf2">🍞</div></div>
      </section>
      <section className="stats"><div><b>01</b><span>Discover local deals</span></div><div><b>02</b><span>Reserve your food</span></div><div><b>03</b><span>Collect and enjoy</span></div></section>

      {tab==='discover' && <section id="offers" className="section"><div className="section-head"><div><div className="eyebrow">FRESH OPPORTUNITIES</div><h2>Rescue something delicious</h2><p>Limited quantities from participating local businesses.</p></div><div className="filters"><label className="search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search food or area"/></label><select value={city} onChange={e=>setCity(e.target.value)}><option>All areas</option><option>Rawalpindi</option><option>Islamabad</option></select></div></div>
        {!supabase && <div className="demo-banner">Preview mode: sample listings are shown. Connect Supabase to enable real accounts, listings and reservations.</div>}
        <div className="cards">{filtered.map((x,i)=><article className="deal" key={x.id}><div className={`deal-image img${i%3}`}><span className="tag">SURPLUS DEAL</span><span className="food-icon">{['🥐','🥪','🍞','🍰'][i%4]}</span></div><div className="deal-body"><div className="deal-area"><MapPin size={13}/>{x.area}</div><h3>{x.title}</h3><p>{x.business_name}</p><div className="price-row"><strong>Rs. {x.price}</strong><del>Rs. {x.original_price}</del><span>{Math.max(0,Math.round((1-x.price/x.original_price)*100))}% OFF</span></div><div className="deal-foot"><small>{x.quantity} available · Pickup {x.pickup_start}–{x.pickup_end}</small><button onClick={()=>setSelected(x)}>View deal</button></div></div></article>)}</div>
        {filtered.length===0 && <div className="empty">No listings found. Try another search or area.</div>}
      </section>}

      {tab==='merchant' && <section className="section panel"><div className="eyebrow">FOR LOCAL BUSINESSES</div><h2>Turn surplus into an opportunity.</h2><p>List safe, unsold food for local customers to reserve and collect. Start by creating an account, then publish a listing.</p><div className="benefits"><span>✓ Recover some food costs</span><span>✓ Reach nearby customers</span><span>✓ Reduce avoidable food waste</span></div>{user?<><button className="primary" onClick={()=>setShowAdd(!showAdd)}><Plus size={17}/> Add a food listing</button>{showAdd&&<form className="listing-form" onSubmit={addListing}>{Object.keys(form).map(k=><label>{k.replaceAll('_',' ')}{k==='city'?<select value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}><option>Rawalpindi</option><option>Islamabad</option></select>:<input required value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/>}</label>)}<button className="primary">Publish listing</button></form>}</>:<p className="hint">Sign in or create an account to access listing tools. Merchant approval and role controls should be enabled before public launch.</p>}</section>}

      {tab==='account' && <section className="section panel account"><div className="eyebrow">YOUR RESCUEBITE ACCOUNT</div><h2>{user?'Welcome back':'Join the food-saving community'}</h2>{user?<><p>Signed in as {user.email}</p><button className="secondary" onClick={()=>supabase?.auth.signOut()}>Sign out</button></>:<><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 6 characters"/></label><div className="auth-actions"><button className="primary" onClick={()=>auth('signin')}><LogIn size={16}/> Sign in</button><button className="secondary" onClick={()=>auth('signup')}>Create account</button></div></>}</section>}
      {message && <div className="toast" role="status">{message}<button onClick={()=>setMessage('')}>×</button></div>}
    </main>
    <footer><div className="brand"><span className="brandmark"><Leaf size={20}/></span><span>rescue<span className="brandlight">bite</span><small>GOOD FOOD. LESS WASTE.</small></span></div><p>Starting local. Saving food together.</p><small>Only Rawalpindi and Islamabad listings are supported in this first version.</small></footer>
    {selected&&<div className="modal-backdrop" onClick={()=>setSelected(null)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setSelected(null)}>×</button><div className="eyebrow">{selected.area}</div><h2>{selected.title}</h2><p>{selected.description}</p><div className="modal-price">Rs. {selected.price} <del>Rs. {selected.original_price}</del></div><p>Pickup: {selected.pickup_start}–{selected.pickup_end}<br/>Available: {selected.quantity}</p><p className="safety">Please confirm ingredients, allergens, preparation time and safe storage directly with the merchant before collection.</p><button className="primary full" onClick={()=>reserve(selected)}>Reserve this deal</button></div></div>}
  </div>;
}