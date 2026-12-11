fetch("http://localhost:3000/api/estimate-meal-audio", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    audioBase64: "data:audio/webm;base64,UklGRjIAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAAABmYWN0BAAAAAAAAABkYXRhAAAAAA==",
    mimeType: "audio/webm"
  })
}).then(res => res.text()).then(console.log).catch(console.error);
