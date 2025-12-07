
// Simple frontend-only demo. Replace API calls with your backend later.

const sampleEvents = [
  { id: 'e1', title: 'Rangpur Cricket Cup 2025', sport: 'Cricket', starts: '2025-12-20', status: 'upcoming', slots: ['Morning','Afternoon','Evening'] },
  { id: 'e2', title: 'Haragach Football League', sport: 'Football', starts: '2025-11-10', status: 'past', winner: 'Haragach United'},
  { id: 'e3', title: 'Badminton Local Open', sport: 'Badminton', starts: '2025-12-05', status: 'ongoing' }
];

let currentUser = null; // {id, name, phone, role, photo}
let eventPlayers = {}; // { eventId: { playerId: teamId } } - simulated lock table

// ---- DOM refs
const pages = { home: document.getElementById('home'), events: document.getElementById('events'), profile: document.getElementById('profile') };
const eventList = document.getElementById('event-list');
const allEvents = document.getElementById('all-events');
const playerName = document.getElementById('player-name');
const playerInfo = document.getElementById('player-info');
const playerEventsList = document.getElementById('player-events');
const teamRegisterPage = document.getElementById('team-register');
const regEventName = document.getElementById('reg-event-name');
const regTeamName = document.getElementById('reg-team-name');
const regManagerName = document.getElementById('reg-manager-name');
const playerSelectList = document.getElementById('player-select-list');
const teamMsg = document.getElementById('team-msg');
const teamManagerPage = document.getElementById('team-manager');
const managerTeamsDiv = document.getElementById('manager-teams');
pages.admin = document.getElementById('admin');
const adminEventTitle = document.getElementById('admin-event-title');
const adminEventSport = document.getElementById('admin-event-sport');
const adminEventStarts = document.getElementById('admin-event-starts');
const adminEventStatus = document.getElementById('admin-event-status');
const adminCreateEvent = document.getElementById('admin-create-event');
const adminEventMsg = document.getElementById('admin-event-msg');
const adminTeamList = document.getElementById('admin-team-list');
const adminSelectEvent = document.getElementById('admin-select-event');
const adminPlayerPerformance = document.getElementById('admin-player-performance');
const adminSavePerformance = document.getElementById('admin-save-performance');
const adminPerformanceMsg = document.getElementById('admin-performance-msg');
const ratingSelectEvent = document.getElementById('rating-select-event');
const ratingPlayerList = document.getElementById('rating-player-list');
const winnerTeamSelect = document.getElementById('winner-team-select');
const saveRatingsBtn = document.getElementById('save-ratings-btn');
const ratingMsg = document.getElementById('rating-msg');




// Navigation
document.getElementById('btn-home').addEventListener('click', ()=>showPage('home'));
document.getElementById('btn-events').addEventListener('click', ()=>showPage('events'));
document.getElementById('btn-profile').addEventListener('click', ()=>showPage('profile'));
document.getElementById('btn-login').addEventListener('click', openLoginModal);
document.getElementById('btn-manager').addEventListener('click', ()=>showPage('team-manager'));
document.getElementById('btn-admin').addEventListener('click', () => showPage('admin'));


function showPage(name){
  Object.values(pages).forEach(p => p.classList.remove('active'));
  pages[name].classList.add('active');
}

// Render events
function renderEvents(){
  eventList.innerHTML = '';
  allEvents.innerHTML = '';
  sampleEvents.forEach(ev=>{
    const card = document.createElement('div'); card.className='card';
    card.innerHTML = `<h4>${ev.title}</h4><p class="muted">${ev.sport} — starts ${ev.starts}</p><p>Status: ${ev.status || 'upcoming'}</p>`;
    const btn = document.createElement('button'); btn.className='btn'; btn.textContent='View / Register';
    btn.addEventListener('click', ()=>openEvent(ev));
    card.appendChild(btn);
    if(ev.status==='ongoing' || ev.status==='upcoming') eventList.appendChild(card);
    allEvents.appendChild(card.cloneNode(true));
  });
}

function openEvent(ev){
  // Navigate to team registration page
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  teamRegisterPage.classList.add('active');

  regEventName.textContent = ev.title;
  teamMsg.textContent = 'Team registered successfully!';

  regTeamName.value = '';
  regManagerName.value = '';

  // Sample players (replace later with dynamic data)
  const samplePlayers = [
    {id:'p1', name:'Abir'},
    {id:'p2', name:'Hridoy'},
    {id:'p3', name:'Labib'},
    {id:'p4', name:'Sakib'},
    {id:'p5', name:'Mamun'}
  ];

  // Render player checkboxes
  playerSelectList.innerHTML = samplePlayers.map(pl=>{
    // check if already registered
    const disabled = (eventPlayers[ev.id] && eventPlayers[ev.id][pl.id]) ? 'disabled' : '';
    return `
      <label style="display:block; opacity:${disabled ? 0.5 : 1}">
        <input type="checkbox" value="${pl.id}" class="pl-check" ${disabled}> ${pl.name}
      </label>
    `;
  }).join('');

  // submit handler
  document.getElementById('submit-team').onclick = () => {
    const teamName = regTeamName.value.trim();
    const manager = regManagerName.value.trim();
    const selectedCheckboxes = [...document.querySelectorAll('.pl-check:checked')];
    const selected = selectedCheckboxes.map(cb=>cb.value);
    const selectedNames = selectedCheckboxes.map(cb => cb.parentElement.textContent.trim());

    if (!teamName || !manager || selected.length === 0){
      teamMsg.textContent = 'Fill all fields and select players.';
      return;
    }

    eventPlayers[ev.id] = eventPlayers[ev.id] || {};

    // check for conflicts
   for (const pid of selected){
  eventPlayers[ev.id][pid] = { team: teamName, managerId: currentUser.id, playerName: pid }; 
  // playerName can later store real player name
}


    // Save team -> event -> players (store name + id)
    for (let i = 0; i < selected.length; i++){
      eventPlayers[ev.id][selected[i]] = { team: teamName, playerName: selectedNames[i] };
    }

    teamMsg.textContent = 'Team registered successfully!';
    renderProfile();
    renderEvents(); // refresh event list so disabled players show immediately
  };
}



// ---- Profile render
function renderProfile(){
  if(!currentUser){
    playerName.textContent = 'Guest';
    playerInfo.textContent = 'Not logged in';
    playerEventsList.innerHTML = '<li>Login to see your events</li>';
    return;
  }

  playerName.textContent = currentUser.name || currentUser.phone;
  playerInfo.textContent = `Role: ${currentUser.role || 'Player'}`;

  // Find events the player joined
  const joined = [];
  for(const ev of sampleEvents){
    const mapping = eventPlayers[ev.id] || {};
    for(const pid in mapping){
      if(pid === currentUser.id){
        const teamObj = mapping[pid];
        const teamName = typeof teamObj === 'object' ? teamObj.team : teamObj;
        const rating = typeof teamObj === 'object' && teamObj.rating ? teamObj.rating : '—';
        const winner = ev.winner || '—';
        joined.push({
          event: ev.title,
          team: teamName,
          rating,
          winner
        });
      }
    }
  }

  if(joined.length === 0){
    playerEventsList.innerHTML = '<li>No registered events yet</li>';
  } else {
    playerEventsList.innerHTML = joined.map(j=>{
      return `<li>
        ${j.event} — Team: ${j.team} — Rating: ${j.rating} — Winner: ${j.winner}
      </li>`;
    }).join('');
  }
}


function renderManagerTeams(){
  if(!currentUser){
    managerTeamsDiv.innerHTML = '<p>Please login to see your teams.</p>';
    return;
  }

  managerTeamsDiv.innerHTML = '';

  // Gather teams where current user is manager
  const teams = [];

  for(const evId in eventPlayers){
    const playersMap = eventPlayers[evId];
    // Find if any player belongs to current manager
    const playerEntries = Object.values(playersMap).filter(p => p.managerId === currentUser.id);
    if(playerEntries.length > 0){
      const ev = sampleEvents.find(e => e.id === evId);
      const teamName = playerEntries[0].team;
      const playerNames = playerEntries.map(p => p.playerName);
      teams.push({ event: ev.title, team: teamName, players: playerNames });
    }
  }

  if(teams.length === 0){
    managerTeamsDiv.innerHTML = '<p>No teams registered yet.</p>';
    return;
  }

  teams.forEach(t=>{
    const card = document.createElement('div'); card.className='card';
    card.innerHTML = `
      <h4>${t.team} — ${t.event}</h4>
      <p>Players: ${t.players.join(', ')}</p>
      <button class="btn btn-request">Request Change</button>
    `;
    card.querySelector('.btn-request').onclick = ()=>alert('Request sent to admin (simulated)');
    managerTeamsDiv.appendChild(card);
  });
}

// Create Event
adminCreateEvent.addEventListener('click', () => {
  const title = adminEventTitle.value.trim();
  const sport = adminEventSport.value.trim();
  const starts = adminEventStarts.value;
  const status = adminEventStatus.value;

  if(!title || !sport || !starts){
    adminEventMsg.textContent = 'Fill all fields.';
    return;
  }

  const newEvent = { 
    id: 'e' + (Date.now()), 
    title, sport, starts, status, slots: ['Morning','Afternoon','Evening'] 
  };
  sampleEvents.push(newEvent);
  adminEventMsg.textContent = 'Event created successfully!';
  renderEvents(); // refresh frontend events
  renderAdminTeams(); // refresh admin team list
});

// Render Admin Teams
function renderAdminTeams(){
  adminTeamList.innerHTML = '';
  for(const ev of sampleEvents){
    const mapping = eventPlayers[ev.id] || {};
    if(Object.keys(mapping).length === 0) continue;

    const card = document.createElement('div'); card.className='card';
    const playerList = Object.entries(mapping).map(([pid, val])=>{
      let teamName = val.team || val; 
      let managerId = val.managerId || 'N/A';
      return `<li>Player ${pid} — Team: ${teamName} — Manager ID: ${managerId}</li>`;
    }).join('');

    card.innerHTML = `<h4>${ev.title} (${ev.status})</h4><ul>${playerList}</ul>`;
    adminTeamList.appendChild(card);
  }
}

function renderAdminEventDropdown(){
  adminSelectEvent.innerHTML = '<option value="">--Choose Event--</option>';
  sampleEvents.forEach(ev=>{
    adminSelectEvent.innerHTML += `<option value="${ev.id}">${ev.title}</option>`;
  });
}

// Call initially
renderAdminEventDropdown();


// ---- Login modal (simulated OTP)
const modal = document.getElementById('modal');
const phoneInput = document.getElementById('phone');
const sendOtp = document.getElementById('send-otp');
const otpArea = document.getElementById('otp-area');
const verifyOtp = document.getElementById('verify-otp');
const otpInput = document.getElementById('otp');
const modalMsg = document.getElementById('modal-msg');
const closeModal = document.getElementById('close-modal');

function openLoginModal(){ modal.classList.remove('hidden'); }
closeModal.addEventListener('click', ()=> modal.classList.add('hidden'));

sendOtp.addEventListener('click', ()=>{
  const phone = phoneInput.value.trim();
  if(!/^01\d{9}$/.test(phone)){ modalMsg.textContent='Enter a valid BD phone like 01XXXXXXXXX'; return; }
  // simulate sending otp
  otpArea.classList.remove('hidden'); modalMsg.textContent='OTP sent (simulated: use 123456)';
});

verifyOtp.addEventListener('click', ()=>{
  if(otpInput.value.trim() !== '123456'){ modalMsg.textContent='Wrong OTP (use 123456)'; return; }
  // create a simple user
  currentUser = { id: 'u'+Date.now(), phone: phoneInput.value.trim(), name: 'Player '+phoneInput.value.slice(-4), role: 'player' };
  modalMsg.textContent='Login success';
  setTimeout(()=>{ modal.classList.add('hidden'); renderProfile(); }, 700);
});

// ---- Init
renderEvents(); renderProfile(); renderManagerTeams();
renderAdminTeams();

// Expose some objects for debugging in browser console
window._demo = { sampleEvents, eventPlayers, currentUser };

adminSelectEvent.addEventListener('change', ()=>{
  const eventId = adminSelectEvent.value;
  adminPlayerPerformance.innerHTML = '';
  adminPerformanceMsg.textContent = '';

  if(!eventId) return;

  const mapping = eventPlayers[eventId] || {};
  if(Object.keys(mapping).length === 0){
    adminPlayerPerformance.innerHTML = '<p class="muted">No players registered for this event.</p>';
    return;
  }

  // Render each player with performance input
  for(const pid in mapping){
    const teamName = mapping[pid];
    adminPlayerPerformance.innerHTML += `
      <div style="margin-bottom:6px">
        <label>${pid} — Team: ${teamName} — Performance:</label>
        <input type="text" class="performance-input" data-pid="${pid}" placeholder="e.g. 2 Goals, 50 Runs">
      </div>
    `;
  }
});
adminSavePerformance.addEventListener('click', ()=>{
  const eventId = adminSelectEvent.value;
  if(!eventId){
    adminPerformanceMsg.textContent = 'Select an event first.';
    return;
  }

  const performanceInputs = document.querySelectorAll('.performance-input');
  for(const inp of performanceInputs){
    const pid = inp.dataset.pid;
    const value = inp.value.trim();
    if(!value) continue;

    // Store in eventPlayers
    eventPlayers[eventId][pid] = {
      team: eventPlayers[eventId][pid], 
      performance: value
    };
  }

  adminPerformanceMsg.textContent = 'Performance data saved!';
  renderProfile(); // update player dashboard
  renderAdminTeams(); // refresh admin team list
});
function renderRatingEventDropdown(){
  ratingSelectEvent.innerHTML = '<option value="">--Choose Event--</option>';
  sampleEvents.forEach(ev=>{
    ratingSelectEvent.innerHTML += `<option value="${ev.id}">${ev.title}</option>`;
  });
}

// Call initially
renderRatingEventDropdown();

ratingSelectEvent.addEventListener('change', ()=>{
  const eventId = ratingSelectEvent.value;
  ratingPlayerList.innerHTML = '';
  winnerTeamSelect.innerHTML = '<option value="">--Select Winner Team--</option>';
  ratingMsg.textContent = '';

  if(!eventId) return;

  const mapping = eventPlayers[eventId] || {};
  if(Object.keys(mapping).length === 0){
    ratingPlayerList.innerHTML = '<p class="muted">No players registered for this event.</p>';
    return;
  }

  // Get unique teams
  const teams = [...new Set(Object.values(mapping).map(v=>typeof v==='object'?v.team:v))];
  teams.forEach(team => {
    winnerTeamSelect.innerHTML += `<option value="${team}">${team}</option>`;
  });

  // Render each player with rating input
  for(const pid in mapping){
    const player = mapping[pid];
    const playerName = typeof player==='object' ? pid : pid; // you can replace pid with real name
    const rating = typeof player==='object' && player.rating ? player.rating : '';
    ratingPlayerList.innerHTML += `
      <div style="margin-bottom:6px">
        <label>${playerName} — Rating:</label>
        <input type="number" class="player-rating-input" data-pid="${pid}" min="1" max="10" value="${rating}">
      </div>
    `;
  }
});


saveRatingsBtn.addEventListener('click', ()=>{
  const eventId = ratingSelectEvent.value;
  const winnerTeam = winnerTeamSelect.value;

  if(!eventId || !winnerTeam){
    ratingMsg.textContent = 'Select event and winner team.';
    return;
  }

  const ratingInputs = document.querySelectorAll('.player-rating-input');
  for(const inp of ratingInputs){
    const pid = inp.dataset.pid;
    const rating = parseInt(inp.value);
    if(!eventPlayers[eventId][pid] || typeof eventPlayers[eventId][pid] !== 'object'){
      eventPlayers[eventId][pid] = { team: eventPlayers[eventId][pid] };
    }
    eventPlayers[eventId][pid].rating = rating;
  }

  // Save winner
  const eventObj = sampleEvents.find(ev=>ev.id===eventId);
  if(eventObj) eventObj.winner = winnerTeam;

  ratingMsg.textContent = 'Ratings and winner saved!';
  renderProfile(); // update player dashboards
});
