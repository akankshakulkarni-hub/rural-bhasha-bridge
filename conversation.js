const Conversation = {
  state:      'idle',
  transcript: '',
  classified: null,

  reset: () => {
    Conversation.state      = 'idle';
    Conversation.transcript = '';
    Conversation.classified = null;
  },

  classify: (text) => {
    return Complaints.classify(text);
  },

  buildConfirmMessage: (text, result) => {
    const catName = result.category?.label || 'General Issue';
    const icon    = result.category?.icon  || '📋';
    const pri     = result.priority === 'high' ? '🔴 HIGH' : '🟡 MEDIUM';
    if (result.isFraud) {
      return `🚨 This sounds like a FRAUD complaint! Marked as HIGH PRIORITY.\n\nCategory: ${icon} ${catName}\nPriority: ${pri}\n\nYour complaint has been registered. A bank officer will contact you immediately.`;
    }
    return `I understood your complaint:\n\nCategory: ${icon} ${catName}\nPriority: ${pri}\n\nYour complaint has been registered. A bank officer will contact you shortly.`;
  },
};