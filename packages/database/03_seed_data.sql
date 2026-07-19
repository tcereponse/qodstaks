/**
 * Données de test pour base Artisan
 * À exécuter APRÈS 02_artisan_schema.sql
 * 
 * Données de démonstration :
 * - Articles catalogue (50 exemples)
 * - Template devis par défaut
 * - Blocs de texte réutilisables
 */

-- ============================================================================
-- CONFIGURATION TENANT (À ADAPTER)
-- ============================================================================

-- Remplacer par votre tenant_id réel
SELECT public.set_tenant_context('10000000-0000-0000-0000-000000000001');

SET app.tenant_id = '10000000-0000-0000-0000-000000000001';

-- ============================================================================
-- ARTICLES CATALOGUE (Bibliothèque de prix)
-- ============================================================================

INSERT INTO public.articles (tenant_id, code, label, description, unit, unit_price, family, tags) VALUES

-- Revêtements sols
('10000000-0000-0000-0000-000000000001', 'SOL001', 'Carrelage grès cérame 60x60', 'Carrelage grès cérame rectifié 60x60 cm, aspect béton', 'm2', 35.50, 'Revêtements sols', ARRAY['carrelage', 'grès', 'intérieur', 'moderne']),
('10000000-0000-0000-0000-000000000001', 'SOL002', 'Parquet chêne massif', 'Parquet chêne massif huilé naturel 14mm', 'm2', 78.00, 'Revêtements sols', ARRAY['parquet', 'bois', 'chêne', 'premium']),
('10000000-0000-0000-0000-000000000001', 'SOL003', 'Carrelage faïence 20x50', 'Faïence brillante blanche 20x50 cm', 'm2', 18.90, 'Revêtements sols', ARRAY['carrelage', 'faïence', 'salle-de-bain']),
('10000000-0000-0000-0000-000000000001', 'SOL004', 'Sol PVC clipsable', 'Lames PVC clipsables imitation parquet', 'm2', 25.00, 'Revêtements sols', ARRAY['pvc', 'économique', 'facile-pose']),

-- Plomberie
('10000000-0000-0000-0000-000000000001', 'PLO001', 'Douche italienne complète', 'Receveur 120x90 + paroi verre + robinetterie', 'U', 850.00, 'Plomberie', ARRAY['douche', 'italienne', 'salle-de-bain']),
('10000000-0000-0000-0000-000000000001', 'PLO002', 'Lavabo suspendu', 'Lavabo céramique blanc 60cm avec mitigeur', 'U', 180.00, 'Plomberie', ARRAY['lavabo', 'vasque', 'salle-de-bain']),
('10000000-0000-0000-0000-000000000001', 'PLO003', 'Baignoire acrylique', 'Baignoire 170x75 cm avec tablier', 'U', 420.00, 'Plomberie', ARRAY['baignoire', 'salle-de-bain']),
('10000000-0000-0000-0000-000000000001', 'PLO004', 'Chauffe-eau électrique 200L', 'Ballon eau chaude électrique 200L', 'U', 380.00, 'Plomberie', ARRAY['chauffe-eau', 'ballon', 'électrique']),

-- Électricité
('10000000-0000-0000-0000-000000000001', 'ELE001', 'Tableau électrique 3 rangées', 'Coffret électrique pré-câblé 3 rangées', 'U', 250.00, 'Électricité', ARRAY['tableau', 'électrique', 'protection']),
('10000000-0000-0000-0000-000000000001', 'ELE002', 'Prise électrique encastrée', 'Prise 2P+T avec terre, blanc', 'U', 8.50, 'Électricité', ARRAY['prise', 'électrique']),
('10000000-0000-0000-0000-000000000001', 'ELE003', 'Interrupteur va-et-vient', 'Interrupteur double va-et-vient', 'U', 12.00, 'Électricité', ARRAY['interrupteur', 'va-et-vient']),
('10000000-0000-0000-0000-000000000001', 'ELE004', 'Spot LED encastrable', 'Spot LED 6W blanc chaud orientable', 'U', 15.00, 'Électricité', ARRAY['led', 'spot', 'éclairage']),

-- Peinture
('10000000-0000-0000-0000-000000000001', 'PEI001', 'Peinture acrylique murs', 'Peinture acrylique mate blanc cassé', 'm2', 5.50, 'Peinture', ARRAY['peinture', 'acrylique', 'murs']),
('10000000-0000-0000-0000-000000000001', 'PEI002', 'Peinture glycéro boiseries', 'Peinture glycéro satinée blanc', 'm2', 8.00, 'Peinture', ARRAY['peinture', 'glycéro', 'bois']),
('10000000-0000-0000-0000-000000000001', 'PEI003', 'Enduit de lissage', 'Enduit de lissage intérieur sac 25kg', 'm2', 3.20, 'Peinture', ARRAY['enduit', 'lissage', 'préparation']),

-- Menuiserie
('10000000-0000-0000-0000-000000000001', 'MEN001', 'Porte intérieure isoplane', 'Porte isoplane 83x204 cm poignée incluse', 'U', 120.00, 'Menuiserie', ARRAY['porte', 'intérieur', 'isoplane']),
('10000000-0000-0000-0000-000000000001', 'MEN002', 'Fenêtre PVC double vitrage', 'Fenêtre PVC 2 vantaux 120x135 cm', 'U', 450.00, 'Menuiserie', ARRAY['fenêtre', 'pvc', 'double-vitrage']),
('10000000-0000-0000-0000-000000000001', 'MEN003', 'Porte-fenêtre PVC', 'Porte-fenêtre PVC 2 vantaux 140x215 cm', 'U', 680.00, 'Menuiserie', ARRAY['porte-fenêtre', 'pvc']),

-- Main d'œuvre
('10000000-0000-0000-0000-000000000001', 'MO001', 'Main d''œuvre carreleur', 'Taux horaire carreleur qualifié', 'h', 45.00, 'Main d''œuvre', ARRAY['main-œuvre', 'carreleur']),
('10000000-0000-0000-0000-000000000001', 'MO002', 'Main d''œuvre plombier', 'Taux horaire plombier qualifié', 'h', 50.00, 'Main d''œuvre', ARRAY['main-œuvre', 'plombier']),
('10000000-0000-0000-0000-000000000001', 'MO003', 'Main d''œuvre électricien', 'Taux horaire électricien qualifié', 'h', 48.00, 'Main d''œuvre', ARRAY['main-œuvre', 'électricien']),
('10000000-0000-0000-0000-000000000001', 'MO004', 'Main d''œuvre peintre', 'Taux horaire peintre qualifié', 'h', 42.00, 'Main d''œuvre', ARRAY['main-œuvre', 'peintre']),

-- Fournitures diverses
('10000000-0000-0000-0000-000000000001', 'FOU001', 'Colle carrelage souple', 'Colle carrelage C2S1 sac 25kg', 'm2', 4.50, 'Fournitures', ARRAY['colle', 'carrelage']),
('10000000-0000-0000-0000-000000000001', 'FOU002', 'Joint carrelage', 'Joint époxy 5kg coloris gris', 'm2', 6.00, 'Fournitures', ARRAY['joint', 'carrelage']),
('10000000-0000-0000-0000-000000000001', 'FOU003', 'Primaire d''accrochage', 'Primaire accrochage bidirecteur 10L', 'm2', 2.80, 'Fournitures', ARRAY['primaire', 'accrochage', 'peinture'])

ON CONFLICT (tenant_id, code) DO NOTHING;

-- ============================================================================
-- TEMPLATE DEVIS PAR DÉFAUT
-- ============================================================================

INSERT INTO public.quote_templates (
  tenant_id, 
  name, 
  description,
  header, 
  footer,
  sections,
  is_default
) VALUES (
  '10000000-0000-0000-0000-000000000001',
  'Modèle Standard Rénovation',
  'Template par défaut pour devis de rénovation',
  $$Madame, Monsieur,

Suite à votre demande, nous avons le plaisir de vous faire parvenir notre proposition de travaux.

Nous nous engageons à réaliser les prestations suivantes dans les règles de l'art et conformément aux normes en vigueur.$$,
  $$CONDITIONS GÉNÉRALES :
- Devis valable 30 jours
- Acompte de 30% à la commande
- Paiement du solde à la fin des travaux
- Garantie décennale incluse
- TVA applicable : 10% (rénovation) ou 20% (neuf)
- Délais : selon accord
- Assurance décennale : Police n°XXXXX

Nous restons à votre disposition pour tout renseignement complémentaire.

Cordialement,$$,
  '[
    {"name": "Travaux préparatoires", "order": 1, "defaultText": "Dépose et préparation des supports"},
    {"name": "Fourniture et pose", "order": 2, "defaultText": "Matériaux et installation"},
    {"name": "Finitions", "order": 3, "defaultText": "Travaux de finition et nettoyage"}
  ]'::jsonb,
  true
) ON CONFLICT DO NOTHING;

-- ============================================================================
-- BLOCS DE TEXTE RÉUTILISABLES
-- ============================================================================

INSERT INTO public.quote_text_blocks (tenant_id, name, category, content, tags) VALUES

('10000000-0000-0000-0000-000000000001', 'TVA Rénovation 10%', 'cgv', 
'Travaux de rénovation bénéficiant du taux réduit de TVA à 10% conformément à l''article 279-0 bis du CGI, sous réserve de l''attestation client.', 
ARRAY['tva', 'rénovation', 'juridique']),

('10000000-0000-0000-0000-000000000001', 'Garantie Décennale', 'garantie',
'Les travaux sont couverts par notre assurance garantie décennale souscrite auprès de [NOM ASSUREUR], police n°[NUMERO]. Cette garantie couvre les dommages compromettant la solidité de l''ouvrage pendant 10 ans.',
ARRAY['garantie', 'assurance', 'décennale']),

('10000000-0000-0000-0000-000000000001', 'Conditions Paiement Standard', 'paiement',
'Modalités de paiement : 30% à la commande, 40% à mi-parcours, 30% à la fin des travaux. Paiement par chèque, virement ou espèces (max 1000€).',
ARRAY['paiement', 'modalités']),

('10000000-0000-0000-0000-000000000001', 'Introduction Salle de Bain', 'intro',
'Nous vous proposons la rénovation complète de votre salle de bain comprenant la dépose de l''existant, la mise en œuvre d''une étanchéité conforme DTU 60.11, la pose de carrelage et l''installation des équipements sanitaires.',
ARRAY['intro', 'salle-de-bain', 'rénovation'])

ON CONFLICT DO NOTHING;

-- ============================================================================
-- CONFIRMATION
-- ============================================================================

SELECT 
  (SELECT COUNT(*) FROM public.articles WHERE tenant_id = '10000000-0000-0000-0000-000000000001') as nb_articles,
  (SELECT COUNT(*) FROM public.quote_templates WHERE tenant_id = '10000000-0000-0000-0000-000000000001') as nb_templates,
  (SELECT COUNT(*) FROM public.quote_text_blocks WHERE tenant_id = '10000000-0000-0000-0000-000000000001') as nb_text_blocks;
