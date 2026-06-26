export function chunkVentes(row) {
  return `
Date: ${row.date_vente}
Canal: ${row.canal}
Magasin: ${row.id_magasin}
Catégorie: ${row.categorie}
CA HT: ${row.ca_ht}
Marge: ${row.marge_totale}
Quantité: ${row.quantite_totale}
`.trim();
}

