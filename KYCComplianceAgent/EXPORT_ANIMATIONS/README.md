# 🎨 ANIMATIONS DIRECT DEVISE

## 📁 Fichiers d'Animation

### 1. **animated-background.tsx**
- Fond animé avec symboles de devises flottants
- Canvas HTML5 avec animation JavaScript
- Symboles : €, $, £, ¥, ₹, ₽, ₿, د.م, ﷼

### 2. **animations.css**
- Toutes les animations CSS du projet
- Keyframes, transitions, effets glassmorphism
- Classes utilitaires responsive

## 🚀 Comment Utiliser

### Pour React/Next.js :
```jsx
import { AnimatedBackground } from './animated-background'

function App() {
  return (
    <div className="relative">
      <AnimatedBackground />
      <div className="relative z-10">
        {/* Ton contenu ici */}
      </div>
    </div>
  )
}
```

### Pour CSS :
```html
<link rel="stylesheet" href="animations.css">

<div class="animate-fade-in-up glass glow-violet">
  Contenu avec animations
</div>
```

## 🎯 Classes Principales

- `animate-fade-in` - Apparition en fondu
- `animate-slide-in-left` - Glissement depuis la gauche
- `animate-bounce-slow` - Rebond lent
- `glass` - Effet glassmorphism
- `glow-violet` - Lueur violette
- `skeleton` - Animation de chargement

## 🎨 Personnalisation

### Changer les couleurs :
```css
:root {
  --primary: 139 92 246; /* Violet */
  --secondary: 236 72 153; /* Rose */
}
```

### Changer les symboles flottants :
```javascript
const symbols = ["🚀", "⭐", "💎", "🔥"] // Dans animated-background.tsx
```