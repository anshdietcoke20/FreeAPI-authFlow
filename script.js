const BASE_URL = 'https://api.freeapi.app/api/v1/users'

const state = {
    isLoggedIn: false,
    user:null, 
}

function saveToken(token){
    localStorage.setItem('accessToken', token)
}

function getToken(){
    return localStorage.getItem('accessToken')
}

function clearToken(){
    localStorage.removeItem('accessToken')
}

function getAuthHeaders(){
    return{
        'Content-type': 'application/json',
         'Authorization':  `Bearer ${getToken()}`,
    }
}

function showToast(msg, type = 'success'){
    const container = document.getElementById('toast-container')
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = msg;
    container.appendChild(toast)

    setTimeout(() => toast.remove(), 3000);
} 

//to prevent the user from clicking twice 
function setLoading(btnId, loading){
    const btn = document.getElementById(btnId);
    btn.disabled = loading;
    if(loading){
        btn.innerHTML = `<span class="spinner"></span> Loading...`
    } else{
const labels = 
{
    'login-btn': 'Sign In',
    'register-btn': 'Create Account',
    'logout-btn': 'Sign Out', 
}
btn.innerHTML = labels[btnId] || 'Submit';
    }
}

//switch between login and register 
function switchTab(tab){
    const isLogin = tab === 'login'; 

    document.getElementById('login-form').classList.toggle('hidden', !isLogin);
    document.getElementById('register-form').classList.toggle('hidden', isLogin);

    document.getElementById('tab-login').classList.toggle('active', isLogin);
    document.getElementById('tab-register').classList.toggle('active', !isLogin);

    document.getElementById('card-title').textContent = isLogin ? 'Welcome Back' : 'Create account';

    document.getElementById('card-sub').textContent = isLogin ? 'Sign in to your account to continue' : 'Fill in the details below to get started. '
}

function renderDashboard(user){
    document.getElementById('user-avatar').textContent = (user.username || '?')[0].toUpperCase();

    document.getElementById('user-name').textContent = user.username || '-'; 
    document.getElementById('user-email').textContent = user.email || '-'; 
    document.getElementById('d-username').textContent = user.username || '-'; 
    document.getElementById('d-role').textContent = user.role || '-'; 
    document.getElementById('d-id').textContent = (user._id || '—').slice(0, 8) + '…';
    document.getElementById('d-verified').textContent = user.isEmailVerified ? '✓ Yes' : '✗ No';

    document.getElementById('auth-card').classList.add('hidden');
    document.getElementById('dashboard-card').classList.remove('hidden')
}

//api calls 
async function handleRegister(){
    const username = document.getElementById('r-username').value.trim();
    const email= document.getElementById('r-email').value.trim();
    const password = document.getElementById('r-password').value.trim();
    const role= document.getElementById('r-role').value;

    if(!username || !email || !password){
        return showToast('Plase fill all the fields', 'error')
    }

    setLoading('register-btn', true)

    try{
        const res = await fetch(`${BASE_URL}/register`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({username, email, password, role},)
        })

        const data = await res.json();

        if(!res.ok){
            throw new Error(data.message || 'Registration failed') 
        }

        showToast('Account created! Please log in', 'success');
        switchTab('login')
    } catch (error){
        showToast(error.message, 'error')
    } finally{
        setLoading ('register-btn', false)
    }
}

async function handleLogin(){
    const username = document.getElementById('l-username').value.trim();
    const password = document.getElementById('l-password').value.trim();

    if(!username || !password){
        return showToast('Please enter your username and password', 'error')
    } 
    setLoading('login-btn', true)
    try{
        const res = await fetch(`${BASE_URL}/login`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({username, password}),
        })

        const data = await res.json();

        if(!res.ok) throw new Error(data.message || 'Login failed')

            const token = data.data?.accessToken
            if(token) saveToken(token);

            await fetchCurrentUser();
            showToast(`Welcome back, ${username}`, 'success')
    } catch(error){
        showToast(error.message, 'error')
    } finally{
        setLoading('login-btn', false)
    }
}

async function fetchCurrentUser() {
    const token = getToken();
    if (!token) throw new Error('No token found')

     const res = await fetch(`${BASE_URL}/current-user`, {
            method: 'GET',
            headers: getAuthHeaders(),
     })

 const data = await res.json()

 if(!res.ok) throw new Error(data.message || 'Could not fetch user')

    state.isLoggedIn = true
    state.user = data.data.user || data.data
    renderDashboard(state.user)
     }

async function handleLogout(){
    setLoading('logout-btn', true)

    try{
        const res = await fetch(`${BASE_URL}/logout`, {
            method: 'POST',
           headers: getAuthHeaders(),
        })

        clearToken()
        state.isLoggedIn = false; 
        state.user = null 

            document.getElementById('dashboard-card').classList.add('hidden')
            document.getElementById('auth-card').classList.remove('hidden')
            switchTab('login')

            showToast('You have been signed out', 'success')
} catch(error){
    clearToken()
    showToast(error.message, 'error')
} finally{
    setLoading('logout-btn', false)
}
}

//when page reloads instead of asking the user to login again, we ourselves check if the user has a valid session
(async function init() {
   try {
    await fetchCurrentUser();
   } catch{

   }
})()