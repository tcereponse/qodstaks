// stitchData.ts
import { ComponentNode, Template, Asset } from './stitchTypes';

export const componentTree: ComponentNode[] = [
    {
        id: 'landing-page',
        name: 'Landing Page',
        type: 'page',
        icon: 'layout',
        expanded: true,
        children: [
            {
                id: 'header',
                name: 'Header',
                type: 'section',
                icon: 'square',
                expanded: false,
                children: [
                    { id: 'logo', name: 'Logo', type: 'text', icon: 'type' },
                    { id: 'nav-menu', name: 'Navigation Menu', type: 'nav', icon: 'menu' },
                ],
            },
            {
                id: 'hero-section',
                name: 'Hero Section',
                type: 'section',
                icon: 'square',
                expanded: true,
                selected: true,
                children: [
                    { id: 'btn-group', name: 'Button Group', type: 'group', icon: 'layers' },
                ],
            },
            {
                id: 'features-1',
                name: 'Features Block 1',
                type: 'section',
                icon: 'grid',
                expanded: true,
                children: [
                    { id: 'headline-1', name: 'Headline', type: 'text', icon: 'type' },
                    { id: 'subtext-1', name: 'Subtext', type: 'text', icon: 'type' },
                ],
            },
            {
                id: 'features-2',
                name: 'Features Block 2',
                type: 'section',
                icon: 'grid',
                expanded: true,
                children: [
                    { id: 'headline-2', name: 'Headline', type: 'text', icon: 'type' },
                    { id: 'img-placeholder', name: 'Image Placeholder', type: 'image', icon: 'image' },
                ],
            },
            {
                id: 'cta-section',
                name: 'CTA Section',
                type: 'section',
                icon: 'square',
                expanded: false,
                children: [
                    { id: 'content-card', name: 'Content Card', type: 'group', icon: 'credit-card' },
                ],
            },
            { id: 'footer', name: 'Footer', type: 'section', icon: 'square' },
        ],
    },
];

export const templates: Template[] = [
    {
        id: 'minimalist-blog',
        name: 'Minimalist Blog',
        category: 'blog',
        thumbnail: 'minimalist',
    },
    {
        id: 'ecommerce-storefront',
        name: 'E-commerce Storefront',
        category: 'ecommerce',
        thumbnail: 'ecommerce',
    },
    {
        id: 'portfolio-showcase',
        name: 'Portfolio Showcase',
        category: 'portfolio',
        thumbnail: 'portfolio',
    },
    {
        id: 'saas-dashboard',
        name: 'SaaS Dashboard',
        category: 'saas',
        thumbnail: 'saas',
    },
];

export const assets: Asset[] = [
    { id: 'img-1', name: 'City skyline', type: 'image', preview: 'city' },
    { id: 'img-2', name: 'Team photo', type: 'image', preview: 'team' },
    { id: 'img-3', name: 'Abstract purple', type: 'image', preview: 'purple' },
    { id: 'img-4', name: 'Tech dark', type: 'image', preview: 'tech' },
    { id: 'icon-1', name: 'Shield icon', type: 'icon', preview: 'shield' },
    { id: 'icon-2', name: 'V icon', type: 'icon', preview: 'vee' },
    { id: 'icon-3', name: 'Swirl icon', type: 'icon', preview: 'swirl' },
    { id: 'icon-4', name: 'Box icon', type: 'icon', preview: 'box' },
    { id: 'icon-5', name: 'Globe icon', type: 'icon', preview: 'globe' },
    { id: 'icon-6', name: 'Node icon', type: 'icon', preview: 'node' },
    { id: 'icon-7', name: 'Pencil icon', type: 'icon', preview: 'pencil' },
    { id: 'icon-8', name: 'Cursor icon', type: 'icon', preview: 'cursor' },
];
