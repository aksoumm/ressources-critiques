#!/bin/bash

echo "🚀 Installation de Ressources Critiques"
echo "========================================"
echo ""

# Vérifier Node.js
if ! command -v node &> /dev/null
then
    echo "❌ Node.js n'est pas installé"
    echo "Installez Node.js depuis https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js détecté: $(node -v)"
echo ""

# Installer les dépendances
echo "📦 Installation des dépendances..."
npm install

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Installation réussie !"
    echo ""
    echo "🎉 Prêt à démarrer !"
    echo ""
    echo "Commandes disponibles :"
    echo "  npm run dev       → Lance le site (http://localhost:5173)"
    echo "  npm run admin     → Lance le back-office (http://localhost:5173/reugny.html)"
    echo "  npm run build     → Build pour production"
    echo ""
    echo "📖 Consultez README.md ou QUICK_START.md pour plus d'infos"
else
    echo ""
    echo "❌ Erreur lors de l'installation"
    echo "Vérifiez votre connexion internet et réessayez"
fi
