# Astro-Vastu-Neelam 🌌

Welcome to **Astro-Vastu-Neelam**, an interactive, ultra-premium 3D Web Experience designed to showcase world-class expertise in Vedic Astrology, Vastu Shastra, and Spiritual Healing. 

## 🪐 Features
- **Stunning 3D Solar System Background**: A cinematic, highly realistic Three.js background featuring the Sun, 8 orbiting planets (with high-resolution NASA textures, Saturn's rings, and Earth's moon), and a deeply atmospheric space dust parallax effect.
- **Glassmorphic UI**: Beautiful Frosted-glass UI cards using modern CSS techniques for a premium look and feel.
- **Interactive 3D Depth**: Integrated `Vanilla-tilt.js` allows the UI cards to responsively tilt based on mouse movement, perfectly complementing the 3D space background.
- **Clean Architecture**: Professionally structured directory sorting HTML files at the root and all styling, scripts, and imagery securely inside an `assets/` folder.
- **Fully Responsive**: Carefully designed to look breathtaking on both Desktop and Mobile devices.
- **Video Gallery**: Plays two featured MP4 videos directly on the home page.
- **On-Device Kundali Generator**: Creates a North Indian-style Vedic chart from birth details without sending them to an API. The chart uses simplified astronomical calculations and should be treated as an approximate preview.

## 🚀 How to Run

Since the incredible 3D planetary textures are loaded dynamically via CDN, you **must run the project through a local web server** to avoid CORS (Cross-Origin Resource Sharing) restrictions blocking the textures.

### Option 1: Using Python (Recommended)
If you have Python installed on your machine:
1. Open your terminal/command prompt in the project's root directory.
2. Run the following command:
   ```bash
   python -m http.server 8000
   ```
3. Open your browser and navigate to: `http://localhost:8000/`

### Option 2: Using Node.js (npx)
If you have Node.js installed:
1. Open your terminal in the root directory.
2. Run the following command:
   ```bash
   npx serve .
   ```
3. Open your browser to the local address provided (usually `http://localhost:3000/`).

### Option 3: VS Code Live Server
1. Open the project folder in Visual Studio Code.
2. Install the **"Live Server"** extension by Ritwick Dey.
3. Right-click on `index.html` (or `home.html`) and select **"Open with Live Server"**.

## 📂 Project Structure
```text
/
├── assets/
│   ├── css/             # Premium glassmorphic stylesheets
│   ├── js/              # Three.js cosmic logic and VanillaTilt
│   ├── images/          # Standard images 
│   ├── img/             # UI icons and logos
│   ├── videos/          # Background videos 
│   └── whatsapp-images/ # Client and certificate images
├── About.html           # Detailed information
├── Astrology.html       # Astrological expertise 
├── kundali.html         # Private, on-device kundali generator
├── WhatsApp Video 2026-12-20 at 19.26.34.mp4
├── WhatsApp Video 2026-12-20 at 19.27.46.mp4
├── certificate.html     # Credentials and client trust
├── contact.html         # Glassmorphic contact details
├── home.html            # Main landing page
├── index.html           # Standard web entry point (same as home.html)
├── service.html         # Premium services list
└── README.md            # Documentation
```

## 🛠 Technologies Used
- **HTML5 & Vanilla CSS3**: For the structural integrity and stunning glassmorphism.
- **Three.js**: For the immersive, cinematic 3D Solar System background.
- **Vanilla-tilt.js**: For the ultra-smooth 3D hover effects on UI cards.
- **FontAwesome**: For beautifully integrated vector icons.
- **Google Fonts**: Powered by 'Marcellus' (Headings) and 'Outfit' (Body text) for that premium astrological aesthetic.
