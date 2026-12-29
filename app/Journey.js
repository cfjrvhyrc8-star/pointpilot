export function Mark(){
 return <span className="flightMark"><svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true"><path d="M3 18 33 3 19 33l-3-13z" fill="currentColor"/><path d="m16 20 12-12-15 10" fill="#11433d"/><path d="m12 23-6 6" stroke="currentColor" strokeWidth="2.5"/></svg>PointPilot</span>;
}
export function Journey(){
 return <svg className="journeyArt" viewBox="0 0 720 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
   <linearGradient id="dawn" x2="0" y2="1"><stop stopColor="#87c9ca"/><stop offset=".65" stopColor="#ffe5ac"/><stop offset="1" stopColor="#fc9e69"/></linearGradient>
   <linearGradient id="water" x2="0" y2="1"><stop stopColor="#98d3be"/><stop offset="1" stopColor="#398b87"/></linearGradient>
  </defs>
  <path fill="url(#dawn)" d="M0 0h720v360H0z"/>
  <circle cx="485" cy="136" r="69" fill="#fff2b9"/>
  <path d="M300 99h155l-39-4-19-7-24 3-9 4zM521 66h149l-53-5-18-5-30 6zM411 129h139l-43-4-22-5-28 6z" fill="#fff9db" opacity=".72"/>
  <path fill="#e39974" d="m0 206 193-103 96 58 54-12 54 27 83-21 44 15 101-51 95 25v108H0z"/>
  <path fill="#698e85" d="m0 150 230-10 60 30 43-8 95 38 67-11 41 4 67-41 41 9 76-47v135H0z"/>
  <path fill="url(#water)" d="M0 207h720v153H0z"/>
  <path fill="#fce6a5" d="M439 208h93l-46 4 21 3-45 4 60 4-79 3 42 4-15 6 34 4-65-1 25-5-30-3 32-4-48-5 51-7z"/>
  <path fill="#35706b" d="m720 143-33 9-16 20-66 4-59 29-54 6 228 13zM0 98l263 65 37 31 108 30-408 14z"/>
  <path fill="#20554e" d="M720 200q-97 1-140 46l-71 18 211-2zM0 201l298 30 57 25 78 19-433 17z"/>
  <path fill="#123c38" d="M720 230q-64 10-96 45-115 14-171 85h267zM0 220q278 18 368 84l104 56H0z"/>
  {[[691,175,1],[657,219,.7],[624,239,.65],[581,254,.68],[546,281,.55],[308,229,.9],[346,269,.55],[382,292,.5]].map(([x,y,s])=><path key={x} transform={`translate(${x} ${y}) scale(${s})`} fill="#123c38" d="M0 0l-12 37 6-2-13 28 9-4-15 27h21v19h8V86h21L10 59l9 4L6 35l6 2z"/>)}
  <g stroke="#d9f3da" opacity=".6">{Array.from({length:15},(_,i)=><path key={i} d={`M${389+i*41%115} ${223+i*6}h${10+i*17%36}`}/>)}</g>
  <path d="M164 192Q310 64 510 84" stroke="#184944" strokeWidth="1.7" strokeDasharray="5 7" fill="none"/>
  <path transform="translate(534 83) rotate(6)" fill="#123c38" d="m-17-3-5-8h5l9 7h9L-7-23h6L12-4q23 4 0 8L-1 23h-6L1 4h-9l-9 7h-5l5-8z"/>
 </svg>;
}
