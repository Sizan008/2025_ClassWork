
const API = 'http://localhost:3000';
let users = [];
let currentUser = null;
const el = id => document.getElementById(id);

async function fetchUsers(){
  const res = await fetch(API + '/users');
  users = await res.json();
  const sel = el('userSelect');
  sel.innerHTML = users.map(u=>`<option value="${u.id}">${u.name}</option>`).join('');
  // restore login
  const saved = localStorage.getItem('news_user');
  if(saved){
    currentUser = JSON.parse(saved);
    sel.value = currentUser.id;
    updateAuthUI();
  }
}

function updateAuthUI(){
  el('loggedIn').textContent = currentUser ? `Logged in as: ${currentUser.name}` : '';
  el('logoutBtn').style.display = currentUser ? 'inline-block' : 'none';
}

el('userSelect').addEventListener('change', async (e)=>{
  const id = Number(e.target.value);
  currentUser = users.find(u=>u.id===id);
  localStorage.setItem('news_user', JSON.stringify(currentUser));
  updateAuthUI();
});

el('logoutBtn').addEventListener('click', ()=>{
  localStorage.removeItem('news_user');
  currentUser = null;
  updateAuthUI();
});

async function fetchNews(q=''){
  const res = await fetch(API + '/news');
  let list = await res.json();
  if(q){
    list = list.filter(n=>n.title.toLowerCase().includes(q.toLowerCase()));
  }
  renderNewsList(list);
}

function renderNewsList(list){
  const ul = el('newsList');
  if(list.length===0) ul.innerHTML='<li>No news found.</li>';
  else ul.innerHTML = list.map(n=>{
    const author = users.find(u=>u.id===n.author_id);
    const btns = [];
    const viewBtn = `<button data-id="${n.id}" class="viewBtn">View</button>`;
    btns.push(viewBtn);
    if(currentUser && currentUser.id === n.author_id){
      btns.push(`<button data-id="${n.id}" class="editBtn">Edit</button>`);
      btns.push(`<button data-id="${n.id}" class="deleteBtn">Delete</button>`);
    }
    return `<li class="newsItem"><h3>${n.title}</h3><p class="meta">By: ${author ? author.name : 'Unknown'} | Comments: ${n.comments.length}</p><div class="actions">${btns.join(' ')}</div></li>`;
  }).join('');
  // attach listeners
  document.querySelectorAll('.viewBtn').forEach(b=>b.addEventListener('click', ()=>openDetail(b.dataset.id)));
  document.querySelectorAll('.editBtn').forEach(b=>b.addEventListener('click', ()=>openEditor(b.dataset.id)));
  document.querySelectorAll('.deleteBtn').forEach(b=>b.addEventListener('click', (ev)=>deleteNews(ev.target.dataset.id)));
}

el('createBtn').addEventListener('click', ()=>{
  showEditor();
});

el('searchInput').addEventListener('input',(e)=>fetchNews(e.target.value));

function showEditor(){
  el('editorSection').classList.remove('hidden');
  el('newsListSection').classList.add('hidden');
  el('detailSection').classList.add('hidden');
  el('editorTitle').textContent = 'Create News';
  el('newsId').value = '';
  el('title').value = '';
  el('body').value = '';
}

function openEditor(id){
  fetch(API + '/news/' + id).then(r=>r.json()).then(n=>{
    showEditor();
    el('editorTitle').textContent = 'Edit News';
    el('newsId').value = n.id;
    el('title').value = n.title;
    el('body').value = n.body;
  });
}

el('cancelEdit').addEventListener('click', ()=>{
  el('editorSection').classList.add('hidden');
  el('newsListSection').classList.remove('hidden');
});

el('newsForm').addEventListener('submit', async (e)=>{
  e.preventDefault();
  if(!currentUser){
    alert('Please login first.');
    return;
  }
  const id = el('newsId').value;
  const title = el('title').value.trim();
  const body = el('body').value.trim();
  if(!title){alert('Title cannot be empty'); return;}
  if(body.length < 20){alert('Body must be at least 20 characters'); return;}
  if(id){
    // PATCH
    await fetch(API + '/news/' + id, {
      method:'PATCH',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({title, body})
    });
    alert('Updated');
  } else {
    // POST
    const payload = {title, body, author_id: currentUser.id, comments: []};
    await fetch(API + '/news', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify(payload)
    });
    alert('Created');
  }
  el('editorSection').classList.add('hidden');
  el('newsListSection').classList.remove('hidden');
  fetchNews();
});

async function openDetail(id){
  const res = await fetch(API + '/news/' + id);
  const n = await res.json();
  el('detailTitle').textContent = n.title;
  el('detailBody').textContent = n.body;
  const author = users.find(u=>u.id===n.author_id);
  el('detailAuthor').textContent = author ? author.name : 'Unknown';
  el('commentsList').innerHTML = n.comments.map(c=>{
    const cu = users.find(u=>u.id===c.user_id);
    return `<li><strong>${cu ? cu.name : 'User'}:</strong> ${c.text} <span class="small">(${c.timestamp})</span></li>`;
  }).join('');
  el('commentsCount').textContent = n.comments.length;
  // store current news id in add comment button
  el('addCommentBtn').dataset.id = id;
  // show/hide edit/delete in details
  document.querySelectorAll('.detailAction').forEach(x=>x.remove());
  if(currentUser && currentUser.id === n.author_id){
    // add edit/delete buttons
    const btnEdit = document.createElement('button'); btnEdit.textContent='Edit'; btnEdit.className='detailAction';
    btnEdit.addEventListener('click', ()=>openEditor(id));
    const btnDel = document.createElement('button'); btnDel.textContent='Delete'; btnDel.className='detailAction';
    btnDel.addEventListener('click', ()=>{ if(confirm('Delete?')) deleteNews(id); });
    el('detailSection').insertBefore(btnDel, el('comments'));
    el('detailSection').insertBefore(btnEdit, el('comments'));
  }
  el('detailSection').classList.remove('hidden');
  el('newsListSection').classList.add('hidden');
  el('editorSection').classList.add('hidden');
}

el('backToList').addEventListener('click', ()=>{
  el('detailSection').classList.add('hidden');
  el('newsListSection').classList.remove('hidden');
});

async function addComment(){
  const id = el('addCommentBtn').dataset.id;
  const text = el('commentText').value.trim();
  if(!currentUser){alert('Please login to comment'); return;}
  if(!text){alert('Comment cannot be empty'); return;}
  const res = await fetch(API + '/news/' + id);
  const n = await res.json();
  const comment = {user_id: currentUser.id, text, timestamp:new Date().toISOString()};
  const updated = {...n, comments: n.comments.concat(comment)};
  await fetch(API + '/news/' + id, {
    method:'PATCH',
    headers:{'Content-Type':'application/json'},
    body: JSON.stringify({comments: updated.comments})
  });
  el('commentText').value = '';
  openDetail(id);
}

el('addCommentBtn').addEventListener('click', addComment);

async function deleteNews(id){
  if(!currentUser){alert('Login required'); return;}
  if(!confirm('Are you sure you want to delete this news?')) return;
  await fetch(API + '/news/' + id, {method:'DELETE'});
  fetchNews();
}

// init
(async ()=>{
  await fetchUsers();
  await fetchNews();
})();
