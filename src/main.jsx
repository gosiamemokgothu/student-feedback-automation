import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {validate} from './validate';
import './style.css';

const url = import.meta.env.VITE_WEBHOOK_URL;
const moods = ['Poor','Fair','Okay','Good','Excellent'];

function Face({score}) {
  return <svg viewBox="0 0 32 32" width="30" aria-hidden="true" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round">
    <circle cx="16" cy="16" r="14" fill="var(--tint)"/>
    {score===5 ? <path d="M8 13q2-4 5 0m6 0q2-4 5 0"/> : <path d="M11 12v1m10-1v1"/>}
    <path d={['M9 23Q16 13 23 23','M11 21Q16 17 21 21','M11 20H21','M10 19Q16 26 22 19','M9 18H23Q16 31 9 18Z'][score-1]}/>
  </svg>
}

function App(){
  const [errors,setErrors]=useState({});
  const [status,setStatus]=useState('');
  const [count,setCount]=useState(0);
  const busy=status==='sending';
  function field(name,label,placeholder,max,autoComplete){
    const Tag=name==='feedback'?'textarea':'input';
    return <label>{label}{Tag==='textarea' && <small>{count} / {max}</small>}
      <Tag name={name} placeholder={placeholder} required maxLength={max}
        type={name==='email'?'email':undefined} autoComplete={autoComplete}
        aria-invalid={!!errors[name]} aria-describedby={name+'Error'}/>
      <em id={name+'Error'}>{errors[name]}</em></label>
  }
  async function submit(e){
    e.preventDefault();
    if(busy) return;
    const form=e.currentTarget;
    const {data,errors,valid}=validate(Object.fromEntries(new FormData(form)));
    setErrors(errors);
    setStatus('');
    if(!valid){
      form.querySelector('[name="'+Object.keys(errors)[0]+'"]').focus();
      return;
    }
    if(!url) return setStatus('Setup needed. Add VITE_WEBHOOK_URL to .env.local and restart Vite.');
    setStatus('sending');
    try{
      const response=await fetch(url,{method:'POST',body:new URLSearchParams(data),signal:AbortSignal.timeout(30000)});
      const result=await response.json();
      if(response.ok && result.ok===true){
        form.reset();
        setCount(0);
        setStatus(result.emailSent===false?'warning':'success');
      } else if(response.status===400) setStatus('Please check the details and submit again.');
      else if(response.status===503) setStatus('We could not save your feedback. Please try again later.');
      else throw new Error();
    }catch{
      setStatus('We could not confirm receipt. Check your email before trying again.');
    }
  }
  const done=['success','warning'].includes(status);
  return <main>
    <header><b><span className="logo">∞</span>Loop</b><span>Student feedback</span></header>
    <section>
      <aside>
        <div className="tag">COURSE REVIEW</div>
        <h1>How was<br/>your course<span>?</span></h1>
        <p>Tell us what worked and what we could do better for the next group of students.</p>
        <svg className="art" viewBox="0 0 340 245" aria-hidden="true">
          <g transform="rotate(-10 130 100)"><path fill="#ffc5da" d="M35 77Q35 30 82 30H177Q224 30 224 77V105Q224 151 177 151H112L58 184L68 149Q35 140 35 105Z"/>
          <path stroke="#302447" strokeWidth="9" strokeLinecap="round" fill="none" d="M96 73v10m46-10v10m-48 21q26 29 52 0"/></g>
          <g transform="rotate(10 230 166)"><path fill="#e0d5ff" d="M154 153Q154 114 193 114H270Q309 114 309 153V172Q309 208 270 208L279 232L234 208H193Q154 208 154 172Z"/>
          {[199,231,263].map(x=><circle key={x} cx={x} cy="162" r="8" fill="#52358b"/>)}</g>
          <path fill="#ffdb74" d="M270 13Q273 46 301 48Q273 52 270 83Q266 52 239 48Q266 46 270 13M93 182Q96 202 113 204Q96 207 93 226Q90 207 73 204Q90 202 93 182"/>
        </svg>
      </aside>
      {done?<article role="status"><Face score={5}/><h2>Thank you!</h2><p>Your feedback has been saved. {status==='warning'?'We couldn’t send your confirmation email. There’s no need to resubmit.':'We’ve sent a confirmation to your email.'}</p><button onClick={()=>setStatus('')}>Review another course</button></article>:
      <form onSubmit={submit} noValidate onInput={e=>{
        const {name,value}=e.target;
        if(name==='feedback') setCount(value.length);
        setErrors(prev=>({...prev,[name]:''}));
        if(!busy) setStatus('');
      }}>
        <h2>Course feedback</h2><p>All fields are required.</p>
        <fieldset disabled={busy}>
          <div className="pair">{field('studentName','Student name','Full name',100,'name')}{field('email','Email address','you@example.com',254,'email')}</div>
          {field('courseName','Course name','e.g. Full-Stack AI Engineering',120)}
          <fieldset aria-describedby="ratingError"><legend>How would you rate your experience?</legend>
          <div className="scores">{moods.map((m,i)=><label key={m}>
            <input type="radio" name="rating" value={i+1} required/>
            <span data-score={i+1}><Face score={i+1}/>{i+1} · {m}</span>
          </label>)}</div><em id="ratingError">{errors.rating}</em></fieldset>
          {field('feedback','Feedback message','What stood out? What would you change?',1500)}
          <button>{busy?'Submitting…':'Submit feedback'} <span aria-hidden="true">→</span></button>
        </fieldset>
        <em role="alert">{busy?'':status}</em>
      </form>}
    </section>
  </main>
}
createRoot(document.getElementById('root')).render(<App/>);
