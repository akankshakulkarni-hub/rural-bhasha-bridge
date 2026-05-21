const Messages = {
  // Send a message
  send: async (senderId, receiverId, text) => {
    try {
      const sc = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_KEY);
      const { data, error } = await sc.from('messages').insert({
        sender_id:    senderId.toString(),
        receiver_id:  receiverId.toString(),
        message_text: text,
      }).select().single();
      if (error) throw error;
      return { success: true, data };
    } catch(e) {
      console.error('Messages.send error:', e);
      return { success: false };
    }
  },

  // Get thread between two users
  getThread: async (userId1, userId2) => {
    try {
      const sc = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_KEY);
      const { data, error } = await sc.from('messages')
        .select('*')
        .or(
          `and(sender_id.eq.${userId1},receiver_id.eq.${userId2}),` +
          `and(sender_id.eq.${userId2},receiver_id.eq.${userId1})`
        )
        .order('timestamp', { ascending: true });
      if (error) throw error;
      return data || [];
    } catch(e) {
      console.error('Messages.getThread error:', e);
      return [];
    }
  },

  // Get all messages received by a user (for customer inbox)
  getInbox: async (userId) => {
    try {
      const sc = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_KEY);
      const { data, error } = await sc.from('messages')
        .select('*')
        .or(`receiver_id.eq.${userId},sender_id.eq.${userId}`)
        .order('timestamp', { ascending: true });
      if (error) throw error;
      return data || [];
    } catch(e) {
      console.error('Messages.getInbox error:', e);
      return [];
    }
  },

  // Get all users who have messages with officer
  getActiveCustomers: async (officerId) => {
    try {
      const sc = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_KEY);
      const { data } = await sc.from('messages')
        .select('sender_id, receiver_id')
        .or(`sender_id.eq.${officerId},receiver_id.eq.${officerId}`);
      const ids = new Set();
      (data||[]).forEach(m => {
        if (m.sender_id   !== officerId.toString()) ids.add(m.sender_id);
        if (m.receiver_id !== officerId.toString()) ids.add(m.receiver_id);
      });
      return [...ids];
    } catch(e) { return []; }
  },

  // Poll for new messages
  poll: (userId, partnerId, onNew, intervalMs = 3000) => {
    let lastCount = 0;
    const timer = setInterval(async () => {
      const msgs = await Messages.getThread(userId, partnerId);
      if (msgs.length > lastCount) {
        lastCount = msgs.length;
        onNew(msgs);
      }
    }, intervalMs);
    return timer; // call clearInterval(timer) to stop
  }
};