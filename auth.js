const Auth = {
  DEMO_USERS: [
    { id:'u1', name:'Kavitha Rajan', role:'customer', phone:'9876543210', preferred_language:'ta' },
    { id:'u2', name:'Ramesh Yadav',  role:'customer', phone:'9876543211', preferred_language:'hi' },
    { id:'u3', name:'Priya Lakshmi', role:'customer', phone:'9876543212', preferred_language:'te' },
    { id:'u4', name:'Suresh Das',    role:'customer', phone:'9876543213', preferred_language:'bn' },
    { id:'u5', name:'Bank Officer',  role:'officer',  email:'officer@ruralsafe.in', password:'officer123' },
    { id:'u6', name:'Admin User',    role:'admin',    email:'admin@ruralsafe.in',   password:'admin123'   },
  ],
  _otp: null,
  _phone: null,

  sendOtp: async (phone) => {
    const cleaned = phone.replace(/\D/g,'');
    const user    = Auth.DEMO_USERS.find(u => u.phone === cleaned);
    if (!user) return { success:false, error:'userNotFound' };
    Auth._otp   = '123456';
    Auth._phone = cleaned;
    return { success:true };
  },

  verifyOtp: async (phone, otp) => {
    const cleaned = phone.replace(/\D/g,'');
    if (cleaned !== Auth._phone) return { success:false, error:'userNotFound' };
    if (otp.trim() !== Auth._otp) return { success:false, error:'invalidOtp' };
    const user = Auth.DEMO_USERS.find(u => u.phone === cleaned);
    Auth._save(user);
    return { success:true, user };
  },

  loginWithPassword: async (email, password) => {
    const user = Auth.DEMO_USERS.find(u =>
      u.email === email.trim() && u.password === password);
    if (!user) return { success:false, error:'wrongPassword' };
    Auth._save(user);
    return { success:true, user };
  },

  _save: (user) => {
    localStorage.setItem('rs_session', JSON.stringify({
      id:   user.id,
      name: user.name,
      role: user.role,
      lang: user.preferred_language || localStorage.getItem('lang') || 'en'
    }));
  },

  getSession: () => {
    try { return JSON.parse(localStorage.getItem('rs_session')); }
    catch(e) { return null; }
  },

  logout: () => {
    localStorage.removeItem('rs_session');
    localStorage.removeItem('lang');
    localStorage.removeItem('langSpeech');
    sessionStorage.setItem('just_logged_out', 'true');
    window.location.href = 'index.html';
  },

  redirect: (role) => {
    const map = { customer:'customer.html', officer:'officer.html', admin:'admin.html' };
    window.location.href = map[role] || 'index.html';
  },

  guard: (expectedRole) => {
    const s = Auth.getSession();
    if (!s) { window.location.href = 'login.html'; return null; }
    if (expectedRole && s.role !== expectedRole) {
      window.location.href = 'login.html'; return null;
    }
    return s;
  }
};