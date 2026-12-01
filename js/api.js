window.StoreAPI = {
  async fetchStoreData() {
    try {
      const res = await fetch(`${STORE_CONFIG.apiEndpoint}?action=init`);
      const data = await res.json();
      if (data.status === 'ok') return data;
    } catch (e) {
      console.warn("Using offline fallback catalog:", e);
    }
    return {
      products: STORE_CONFIG.fallbackProducts,
      reviews: [
        {
          name: "Clarisse M.",
          rating: 5,
          item: "Mushroom & Daisy Clay Earrings",
          comment: "Super lightweight and the pastel packaging felt like opening a fairy gift!"
        }
      ]
    };
  },

  async postData(payload) {
    const res = await fetch(STORE_CONFIG.apiEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return res.json();
  }
};
