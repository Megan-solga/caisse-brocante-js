const prix = {
    "Fanta": 1.5,
    "Coca": 1.5,
    "Coca Zero": 1.5,
    "Ice Tea Peche": 1.5,
    "Jupiler": 2,
    "Tango": 2,
    "Mazout": 2,
    "Hoegaarden rose": 2,
    "Eau plate": 1.5,
    "Eau pétillante": 1.5,
    "Djo Bacq": 3,
    "Gribousine": 3,
    "Gribousine brune": 3,
    "Rosé": 3,
    "Blanc": 3,
    "Café": 2
};

const stockParDefaut = {
    "Fanta": 100,
    "Coca": 100,
    "Coca Zero": 100,
    "Ice Tea Peche": 100,
    "Jupiler": 100,
    "Tango": 100,
    "Mazout": 100,
    "Hoegaarden rose": 100,
    "Eau plate": 100,
    "Eau pétillante": 100,
    "Djo Bacq": 100,
    "Gribousine": 100,
    "Gribousine brune": 100,
    "Rosé": 100,
    "Blanc": 100,
    "Café": 100
};

let stock = JSON.parse(localStorage.getItem('stock')) || { ...stockParDefaut };

let commande = {};
let totalVentes = 0;
let historique = []; // Nouveau : tableau pour stocker l'historique

function ajouter(boisson) {
    let quantite = parseInt(prompt(`Combien de ${boisson} ?`, 1));
    if (isNaN(quantite) || quantite <= 0) return;
    if (stock[boisson] < quantite) {
        alert(`Stock insuffisant ! Il reste ${stock[boisson]} ${boisson}`);
        return;
    }
    stock[boisson] -= quantite;
    localStorage.setItem('stock', JSON.stringify(stock)); // Sauvegarder le stock dans localStorage
    if (!commande[boisson]) commande[boisson] = 0;
    commande[boisson] += quantite;
    afficherCommande();
    afficherStock();
}



function afficherCommande() {
    const liste = document.getElementById('liste-commande');
    liste.innerHTML = '';
    let total = 0;
    for (let b in commande) {
        let sousTotal = commande[b] * prix[b];
        total += sousTotal;
        let nom = b === 'BiereSpeciale' ? 'Bière spéciale' : (b === 'Biere' ? 'Bière' : b);
        liste.innerHTML += `<li>${nom} x${commande[b]} = ${(sousTotal).toFixed(2)} €</li>`;
    }
    document.getElementById('total').textContent = total.toFixed(2);
}

function afficherHistorique() {
    const liste = document.getElementById('liste-historique');
    liste.innerHTML = '';
    historique.forEach((cmd, idx) => {
        let details = [];
        let total = 0;
        for (let b in cmd) {
            if (b === 'total') continue;
            let nom = b === 'BiereSpeciale' ? 'Bière spéciale' : (b === 'Biere' ? 'Bière' : b);
            let sousTotal = cmd[b] * prix[b];
            total += sousTotal;
            details.push(`${nom} x${cmd[b]} = ${sousTotal.toFixed(2)} €`);
        }
        liste.innerHTML += `<li><strong>Commande ${idx + 1} :</strong> ${details.join(', ')} | <em>Total : ${cmd.total.toFixed(2)} €</em></li>`;
    });
}

function validerCommande() {
    let total = 0;
    for (let b in commande) {
        total += commande[b] * prix[b];
    }
    if (total === 0) {
        alert("Aucune boisson dans la commande !");
        return;
    }
    totalVentes += total;
    document.getElementById('total-ventes').textContent = totalVentes.toFixed(2);

    // Ajout à l'historique
    let commandeCopie = { ...commande, total };
    historique.push(commandeCopie);
    afficherHistorique();

    localStorage.setItem('ventes', JSON.stringify(totalVentes));
    localStorage.setItem('historique', JSON.stringify(historique));

    commande = {};
    afficherCommande();
    alert('Commande validée !');
}

function afficherStock() {
    const listeStock = document.getElementById('liste-stock');
    listeStock.innerHTML = '';
    for (const [boisson, quantite] of Object.entries(stock)) {
        const li = document.createElement('li');
        li.textContent = `${boisson}: ${quantite}`;
        listeStock.appendChild(li);
    }
}


function annulerCommande() {
    // Réajouter au stock les quantités de la commande annulée
    for (let b in commande) {
        if (stock[b] !== undefined) {
            stock[b] += commande[b];
        }
    }
    commande = {};
    afficherCommande();
    afficherStock(); // Mettre à jour l'affichage du stock
}
// Fonction pour générer et télécharger le PDF de l'historique
function telechargerHistoriquePDF() {
    // Utilise jsPDF (https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js)
    if (typeof window.jspdf === "undefined" && typeof window.jsPDF === "undefined") {
        alert("jsPDF n'est pas chargé !");
        return;
    }
    const doc = new (window.jspdf ? window.jspdf.jsPDF : window.jsPDF)();
    doc.setFontSize(14);
    doc.text("Historique des commandes", 10, 10);
    let y = 20;
    historique.forEach((cmd, idx) => {
        let details = [];
        for (let b in cmd) {
            if (b === 'total') continue;
            let nom = b === 'BiereSpeciale' ? 'Bière spéciale' : (b === 'Biere' ? 'Bière' : b);
            details.push(`${nom} x${cmd[b]}`);
        }
        doc.text(`Commande ${idx + 1} : ${details.join(', ')} | Total : ${cmd.total.toFixed(2)} €`, 10, y);
        y += 10;
        if (y > 270) { doc.addPage(); y = 10; }
    });
    // Ajout du total des ventes à la fin du PDF
    if (y > 270) { doc.addPage(); y = 10; }
    doc.setFontSize(16);
    doc.text(`Total des ventes : ${totalVentes.toFixed(2)} €`, 10, y + 10);
    doc.save("historique-commandes.pdf");
}

// Fonction pour supprimer l'historique
function supprimerHistorique() {
    if (!confirm("Voulez-vous vraiment supprimer tout l'historique ?")) return;
    historique = [];
    totalVentes = 0; // Remettre le total à 0
    stock = { ...stockParDefaut }; // Réinitialiser le stock à sa valeur par défaut
    localStorage.removeItem('historique'); // Supprimer l'historique du localStorage
    localStorage.removeItem('ventes'); // Supprimer aussi le total des ventes du stockage
    localStorage.setItem('stock', JSON.stringify(stock)); // Réinitialiser le stock dans localStorage
    document.getElementById('total-ventes').textContent = totalVentes.toFixed(2); // Mettre à jour l'affichage
    afficherHistorique();
    afficherCommande(); // Pour mettre à jour l'affichage de la commande
    afficherStock(); // Mettre à jour l'affichage du stock
}

window.onload = function () {
    const savedVentes = localStorage.getItem('ventes');
    const savedHistorique = localStorage.getItem('historique');
    const savedStock = localStorage.getItem('stock'); // Récupérer le stock depuis localStorage

    if (savedVentes) totalVentes = parseFloat(savedVentes);
    if (savedHistorique) historique = JSON.parse(savedHistorique);
    if (savedStock) stock = JSON.parse(savedStock); // Charger le stock sauvegardé

    document.getElementById('total-ventes').textContent = totalVentes.toFixed(2);
    afficherHistorique();
    afficherStock();
    document.getElementById('btn-pdf').onclick = telechargerHistoriquePDF;
    document.getElementById('btn-supprimer-historique').onclick = supprimerHistorique;
};