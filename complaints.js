const COMPLAINT_CATEGORIES = [
  { id:'atm',     label:'ATM Issue',      icon:'🏧', keywords:['atm','cash','dispense','withdraw','machine'] },
  { id:'upi',     label:'UPI Issue',      icon:'📱', keywords:['upi','gpay','phonepe','paytm','transfer','payment'] },
  { id:'card',    label:'Card Issue',      icon:'💳', keywords:['card','debit','credit','block','swipe'] },
  { id:'fraud',   label:'Fraud / Scam',   icon:'🚨', keywords:['fraud','scam','otp','cheat','hack','password','stole','fake'] },
  { id:'loan',    label:'Loan Issue',      icon:'🏦', keywords:['loan','emi','interest','repay','installment'] },
  { id:'account', label:'Account Issue',  icon:'📋', keywords:['account','balance','statement','kyc','update'] },
];

const FRAUD_KEYWORDS = ['otp','scam','someone asked','password','hack','cheat','stole','fraud','fake call'];

const Complaints = {
  classify: (text) => {
    const t = text.toLowerCase();
    let detected = null;
    let priority = 'medium';

    // Fraud check first — highest priority
    const isFraud = FRAUD_KEYWORDS.some(k => t.includes(k));
    if (isFraud) {
      detected = COMPLAINT_CATEGORIES.find(c => c.id === 'fraud');
      priority = 'high';
    } else {
      for (const cat of COMPLAINT_CATEGORIES) {
        const match = cat.keywords.filter(k => t.includes(k)).length;
        if (match >= 1) { detected = cat; break; }
      }
    }

    // Priority rules
    if (t.includes('urgent') || t.includes('immediately') || t.includes('emergency')) priority = 'high';
    if (!detected) detected = COMPLAINT_CATEGORIES.find(c => c.id === 'account');

    return { category: detected, priority, isFraud };
  },

  save: async (complaint) => {
    try {
      const supabaseClient = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_KEY);
      const { data, error } = await supabaseClient.from('complaints').insert({
        user_id:     complaint.userId,
        category:    complaint.category,
        description: complaint.description,
        priority:    complaint.priority,
        language:    complaint.language,
        status:      'open',
      }).select().single();
      if (error) throw error;

      // If fraud — also create escalation
      if (complaint.isFraud && complaint.conversationId) {
        await DB.createEscalation(
          complaint.conversationId,
          complaint.userId,
          'fraud_complaint',
          'DISTRESS'
        );
      }

      await DB.log('complaint_filed', complaint.userId, null,
        `${complaint.category} complaint filed. Priority: ${complaint.priority}`);

      return { success:true, data };
    } catch(e) {
      console.log('Complaint save error:', e);
      return { success:false };
    }
  },

  getAll: async () => {
    try {
      const supabaseClient = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_KEY);
      const { data } = await supabaseClient
        .from('complaints')
        .select('*')
        .order('created_at', { ascending:false });
      return data || [];
    } catch(e) { return []; }
  },

  getStats: async () => {
    const all = await Complaints.getAll();
    const byCategory = {};
    const byLanguage = {};
    let fraud = 0; let high = 0;

    all.forEach(c => {
      byCategory[c.category] = (byCategory[c.category]||0) + 1;
      byLanguage[c.language] = (byLanguage[c.language]||0) + 1;
      if (c.category === 'fraud') fraud++;
      if (c.priority  === 'high') high++;
    });

    return { total:all.length, byCategory, byLanguage, fraud, high, all };
  }
};