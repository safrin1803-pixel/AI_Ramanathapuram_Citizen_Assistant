# 📸 How to Insert Your Own Original Prototype Photos
### உங்கள் ஒரிஜினல் புரோட்டோடைப் புகைப்படங்களை எவ்வாறு சேர்ப்பது?

You can easily replace the project report photos with your own original mobile photos or screenshots!
உங்கள் நிஜ போனில் எடுத்த போட்டோக்கள் அல்லது ஸ்கிரீன்ஷாட்களை இந்த அடைவில் அதே பெயரில் சேமிக்கவும்:

---

### 📂 File Slots & Recommended Content:

| File Name | Description (தமிழ் & English) | Suggested Photo Type |
|---|---|---|
| `photo1_mobile_home.jpg` (or `.png`) | **முகப்பு திரை (Home / Welcome Screen)** | உங்கள் போனில் செயலியின் முகப்பு திரை அல்லது போனை கையில் பிடித்தபடி எடுத்த புகைப்படம் |
| `photo2_disaster_navigation.jpg` (or `.png`) | **பேரிடர் மேப் & பாதுகாப்பு மையம் (Disaster Safe Map)** | புயல் பாதுகாப்பு மையத்தை காட்டும் நேரலை வரைபடத் திரை (Leaflet Map with Shelters) |
| `photo3_schemes_matcher.jpg` (or `.png`) | **அரசு நலத்திட்டங்கள் (Schemes Eligibility Screen)** | முண்டு மிளகாய், உளுந்து சாகுபடி அல்லது பிற திட்டங்கள் பட்டியலிடப்படும் திரை |
| `photo4_ai_chat.jpg` (or `.png`) | **AI வழிகாட்டி உரையாடல் (AI Citizen Chatbot)** | தமிழில் அல்லது ஆங்கிலத்தில் AI உதவியாளரிடம் உரையாடிய காட்சித் திரை |

---

### 🔄 How to Update the Report (எப்படி அப்டேட் செய்வது?):
1. Take photos or screenshots on your phone or computer.
2. Rename your photos to:
   - `photo1_mobile_home.jpg`
   - `photo2_disaster_navigation.jpg`
   - `photo3_schemes_matcher.jpg`
   - `photo4_ai_chat.jpg`
3. Paste them into this folder (`prototype_photos/`).
4. Run this simple command in PowerShell to automatically update the project report:
   ```powershell
   .\sync_photos.ps1
   ```
That's it! Your original photos will automatically appear in the official Project Report artifact!
