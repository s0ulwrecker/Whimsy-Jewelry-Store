window.WhimsyBot = {
  init(catalogProducts = []) {
    const container = document.createElement('div');
    container.innerHTML = `
      <button class="chat-toggle" id="chat-toggle-btn">✨ Ask Pip (AI)</button>
      <div class="chat-window" id="chat-window">
        <div class="chat-header">
          <span>🧚‍♀️ Pip — Craft Assistant</span>
          <button id="chat-close-btn" style="background:none;border:none;font-weight:bold;cursor:pointer;">✕</button>
        </div>
        <div class="chat-messages" id="chat-messages">
          <div class="msg bot">Hi! I'm Pip ✨ Ask me about our handmade jewelry, custom colors, shipping, or GCash checkout!</div>
        </div>
        <form class="chat-input-row" id="chat-form">
          <input type="text" id="chat-input" placeholder="Ask something sweet..." required />
          <button type="submit" class="btn btn-primary" style="padding:0.45rem 0.9rem;">Send</button>
        </form>
      </div>
    `;
    document.body.appendChild(container);

    const win = document.getElementById('chat-window');
    document.getElementById('chat-toggle-btn').onclick = () => win.classList.toggle('open');
    document.getElementById('chat-close-btn').onclick = () => win.classList.remove('open');

    document.getElementById('chat-form').onsubmit = async (e) => {
      e.preventDefault();
      const input = document.getElementById('chat-input');
      const text = input.value.trim();
      if (!text) return;

      this.appendMsg(text, 'user');
      input.value = '';

      const catalogSummary = catalogProducts.map(p => `${p.name} (₱${p.price})`).join(', ');
      try {
        const res = await StoreAPI.postData({
          action: 'ai_chat',
          message: text,
          catalog: catalogSummary
        });
        this.appendMsg(res.reply || "Let me check with the studio fairies!", 'bot');
      } catch {
        this.appendMsg("Oops, a little pixie dust interfered! Try asking again.", 'bot');
      }
    };
  },

  appendMsg(text, sender) {
    const box = document.getElementById('chat-messages');
    const div = document.createElement('div');
    div.className = `msg ${sender}`;
    div.textContent = text;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }
};
