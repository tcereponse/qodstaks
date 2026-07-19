import React, { useState } from 'react';
import { ComponentNode } from '../types/ui-project';
import { ChevronDown, ChevronRight } from 'lucide-react';

const COMPONENT_CATEGORIES = [
  {
    category: 'Atoms',
    items: [
      { type: 'Button', label: 'Bouton', defaultProps: { children: 'Action' } },
      { type: 'Input', label: 'Champ texte', defaultProps: { placeholder: 'Saisissez...', label: 'Label' } },
      { type: 'Badge', label: 'Badge', defaultProps: { children: 'Nouveau' } },
      { type: 'Avatar', label: 'Avatar', defaultProps: { name: 'User' } },
    ]
  },
  {
    category: 'Molecules',
    items: [
      { type: 'Card', label: 'Carte', defaultProps: { children: 'Contenu de la carte', padding: 'md', variant: 'elevated' } },
      { type: 'Alert', label: 'Alerte', defaultProps: { title: 'Attention', description: 'Ceci est une alerte.' } },
      { type: 'ProgressBar', label: 'Progression', defaultProps: { value: 50, showLabel: true } },
      { type: 'Tabs', label: 'Onglets', defaultProps: {} },
    ]
  },
  {
    category: 'Organisms',
    items: [
      { type: 'Navbar', label: 'Navigation', defaultProps: { logo: 'Logo', items: [{ label: 'Accueil', href: '#' }, { label: 'Produits', href: '#' }] } },
      { type: 'DataTable', label: 'Tableau de données', defaultProps: { data: [{ id: 1, name: 'Item 1' }, { id: 2, name: 'Item 2' }], columns: [{ key: 'id', header: 'ID' }, { key: 'name', header: 'Nom' }] } },
      { type: 'PricingCard', label: 'Carte de prix', defaultProps: { name: 'Pro', price: 29, features: [{ text: 'Feature 1', included: true }] } },
    ]
  },
  {
    category: 'Templates',
    items: [
      { type: 'DashboardLayout', label: 'Layout Dashboard', defaultProps: { logo: 'Admin', sidebarItems: [{ label: 'Dashboard', href: '#' }] } },
      { type: 'EcommerceLayout', label: 'Layout E-commerce', defaultProps: { header: 'Shop Header', footer: 'Footer' } },
    ]
  },
  {
    category: 'E-commerce',
    items: [
      { type: 'ProductCard', label: 'Carte Produit', defaultProps: { name: 'Produit', price: 99.99, image: 'https://via.placeholder.com/150' } },
      { type: 'CartDrawer', label: 'Panier Latéral', defaultProps: { isOpen: true, items: [{ id: '1', name: 'Produit A', price: 10, quantity: 1, image: 'https://via.placeholder.com/50' }], onClose: () => { }, onUpdateQuantity: () => { }, onRemoveItem: () => { }, onCheckout: () => { } } },
    ]
  },
  {
    category: 'SaaS',
    items: [
      { type: 'StatsCard', label: 'Carte de statistiques', defaultProps: { title: 'Revenus', value: '1,200 €' } },
      { type: 'AuthForm', label: "Formulaire d'authentification", defaultProps: { onSubmit: () => { } } },
    ]
  },
  {
    category: 'Legacy (Basics)',
    items: [
      { type: 'ContainerLayout', label: 'Container' },
      { type: 'HeaderTypography', label: 'Header', defaultProps: { text: 'Titre' } },
      { type: 'TextTypography', label: 'Texte', defaultProps: { text: 'Texte' } },
      { type: 'ImageBlock', label: 'Image' },
    ]
  }
];

interface ComponentPaletteProps {
  onAdd: (node: ComponentNode) => void;
}

export function ComponentPalette({ onAdd }: ComponentPaletteProps) {
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({
    'Atoms': true,
    'Molecules': true,
    'Organisms': true,
  });

  const toggleCategory = (category: string) => {
    setOpenCategories(prev => ({ ...prev, [category]: !prev[category] }));
  };

  return (
    <div className="mt-4 flex flex-col gap-2">
      {COMPONENT_CATEGORIES.map(category => (
        <div key={category.category} className="border border-slate-800 rounded-lg overflow-hidden bg-slate-900/50">
          <button
            onClick={() => toggleCategory(category.category)}
            className="w-full flex items-center justify-between p-2 bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs font-semibold tracking-wider transition-colors"
          >
            {category.category}
            {openCategories[category.category] ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>

          {openCategories[category.category] && (
            <ul className="p-2 space-y-1">
              {category.items.map(comp => (
                <li key={comp.type}>
                  <button
                    className="w-full text-left p-2 rounded border border-transparent hover:border-blue-500/30 hover:bg-blue-500/10 text-slate-300 hover:text-blue-400 text-xs font-medium transition-all"
                    onClick={() => onAdd({
                      id: Math.random().toString(36).slice(2),
                      type: comp.type,
                      props: comp.defaultProps || {},
                      styles: {},
                      children: [],
                    })}
                  >
                    {comp.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}
