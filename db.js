const db = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_KEY);

const DB = {
  getAllCustomers: async () => {
    const { data } = await db.from('customers').select('*');
    return data || [];
  },
  getCustomer: async (id) => {
    const { data } = await db.from('customers').select('*').eq('id', id).single();
    return data;
  },
  getAllTemplates: async () => {
    const { data } = await db.from('templates').select('*').eq('approved', true);
    return data || [];
  },
  createConversation: async (customerId, templateId, language) => {
    const { data } = await db.from('conversations')
      .insert({ customer_id: customerId, template_id: templateId, language, status: 'open' })
      .select().single();
    return data;
  },
  getConversationsForCustomer: async (customerId) => {
    const { data } = await db.from('conversations')
      .select('*, templates(*)')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false });
    return data || [];
  },
  getMessages: async (conversationId) => {
    const { data } = await db.from('messages')
      .select('*').eq('conversation_id', conversationId)
      .order('sent_at', { ascending: true });
    return data || [];
  },
  saveMessage: async (convId, sender, type, original, translated, srcLang, tgtLang, numericValues={}) => {
    const { data } = await db.from('messages')
      .insert({
        conversation_id: convId, sender, message_type: type,
        original_text: original, translated_text: translated,
        source_language: srcLang, target_language: tgtLang,
        numeric_values: numericValues
      }).select().single();
    return data;
  },
  createEscalation: async (convId, customerId, reason, sentiment) => {
  const { data, error } = await db.from('escalations')
    .insert({
      conversation_id: convId,
      customer_id: customerId,
      trigger_reason: reason,
      sentiment_label: sentiment,
      status: 'open'
    }).select().single();
  console.log('Escalation created:', data, error);
  return data;
},
  getOpenEscalations: async () => {
    const { data } = await db.from('escalations')
      .select('*, customers(name, preferred_language, city)')
      .eq('status', 'open')
      .order('created_at', { ascending: false });
    return data || [];
  },
  resolveEscalation: async (id, notes) => {
    await db.from('escalations')
      .update({ status: 'resolved', resolution_notes: notes }).eq('id', id);
  },
  getAuditLog: async (limit=50) => {
    const { data } = await db.from('audit_log')
      .select('*').order('logged_at', { ascending: false }).limit(limit);
    return data || [];
  },
  log: async (eventType, customerId, convId, description, metadata={}) => {
    await db.from('audit_log').insert({
      event_type: eventType, customer_id: customerId,
      conversation_id: convId, description, metadata
    });
  }
};