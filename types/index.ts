// Ce fichier contient des types et des interfaces pour structurer les données utilisées dans le projet.

export interface Drink {
    name: string;
    price: number;
}

export interface Order {
    drink: Drink;
    quantity: number;
}

export interface Sales {
    totalSales: number;
    orders: Order[];
}