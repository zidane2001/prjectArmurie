import React, { useState, Component } from 'react';
import FlowNode from './FlowNode';
import FlowConnection from './FlowConnection';
const UserFlow: React.FC = () => {
  // State to track expanded/collapsed nodes
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    node1: true,
    node2: true,
    node3: true,
    node4: true,
    node5: true,
    node6: true,
    node7a: true,
    node7b: true,
    node8: true,
    node9: true,
    node10: true,
    node11: true,
    node12: true,
    node13: true
  });
  // Toggle expanded state for a node
  const toggleNode = (nodeId: string) => {
    setExpandedNodes(prev => ({
      ...prev,
      [nodeId]: !prev[nodeId]
    }));
  };
  return <div className="flow-container">
      {/* Main flow */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Column 1: Initial Navigation */}
        <div className="flex flex-col">
          <FlowNode id="node1" title="1. Arrivée et Navigation" description={["Utilisateur anonyme consulte la page d'accueil", 'Navigation libre sans connexion requise']} stepNumber={1} type="start" actions={[{
          text: 'Parcourir le catalogue',
          goto: '2'
        }, {
          text: 'Effectuer une recherche',
          goto: '3'
        }, {
          text: 'Voir son panier',
          goto: '4'
        }]} expanded={expandedNodes['node1']} onToggle={() => toggleNode('node1')} />
          <FlowConnection />
          <FlowNode id="node2" title="2. Navigation dans le catalogue" description={['Parcours des catégories de produits', 'Filtres par type, calibre, prix, etc.', 'Consultation des fiches produits détaillées']} stepNumber={2} type="process" actions={[{
          text: 'Ajouter au panier',
          goto: '4'
        }, {
          text: 'Retourner au catalogue'
        }]} expanded={expandedNodes['node2']} onToggle={() => toggleNode('node2')} />
          <FlowConnection />
          <FlowNode id="node3" title="3. Recherche de produits" description={['Utilisation de la barre de recherche', 'Consultation des résultats', 'Application de filtres supplémentaires']} stepNumber={3} type="process" actions={[{
          text: 'Consulter une fiche produit',
          goto: '2'
        }]} expanded={expandedNodes['node3']} onToggle={() => toggleNode('node3')} />
          <FlowConnection />
          <FlowNode id="node4" title="4. Gestion du Panier" description={['Ajout de produits au panier', 'Stock temporairement réservé', 'Consultation et modification du panier']} stepNumber={4} type="process" actions={[{
          text: 'Modifier les quantités'
        }, {
          text: 'Supprimer des articles'
        }, {
          text: 'Continuer ses achats',
          goto: '2'
        }, {
          text: 'Passer à la commande',
          goto: '5'
        }]} expanded={expandedNodes['node4']} onToggle={() => toggleNode('node4')} />
        </div>
        {/* Column 2: Checkout Process */}
        <div className="flex flex-col">
          <FlowNode id="node5" title="5. Déclenchement de la Commande" description={["Clic sur 'Commander' dans le panier", 'Redirection vers le tunnel de commande']} stepNumber={5} type="process" actions={[{
          text: 'Connexion ou Création de compte',
          goto: '6'
        }]} expanded={expandedNodes['node5']} onToggle={() => toggleNode('node5')} />
          <FlowConnection />
          <FlowNode id="node6" title="6. Point d'Entrée Compte Utilisateur" description={['Arrivée sur la page de connexion/inscription']} stepNumber={6} type="decision" actions={[{
          text: 'Se connecter',
          goto: '7a'
        }, {
          text: 'Créer un compte',
          goto: '7b'
        }, {
          text: 'Continuer sans compte (optionnel)',
          goto: '8'
        }]} expanded={expandedNodes['node6']} onToggle={() => toggleNode('node6')} />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <FlowConnection label="Compte existant" />
              <FlowNode id="node7a" title="7a. Connexion" description={['Saisie email et mot de passe', 'Validation des identifiants']} stepNumber={7} type="process" actions={[{
              text: 'Succès → Tunnel de commande',
              goto: '8'
            }, {
              text: "Échec → Message d'erreur"
            }]} expanded={expandedNodes['node7a']} onToggle={() => toggleNode('node7a')} />
            </div>
            <div>
              <FlowConnection label="Nouveau compte" />
              <FlowNode id="node7b" title="7b. Inscription" description={['Saisie email, mot de passe', 'Validation du format', 'Création de compte']} stepNumber={7} type="process" actions={[{
              text: 'Redirection vers tunnel',
              goto: '8'
            }]} expanded={expandedNodes['node7b']} onToggle={() => toggleNode('node7b')} />
            </div>
          </div>
          <FlowConnection />
          <FlowNode id="node8" title="8. Tunnel de Commande" description={['Étape 1: Récapitulatif du panier', 'Étape 2: Adresse de livraison', 'Étape 3: Upload des documents requis', 'Étape 4: Choix du transporteur', 'Étape 5: Validation conditions légales', 'Étape 6: Paiement sécurisé']} stepNumber={8} type="process" actions={[{
          text: 'Upload des documents',
          goto: '9'
        }, {
          text: 'Procéder au paiement',
          goto: '10'
        }]} expanded={expandedNodes['node8']} onToggle={() => toggleNode('node8')} />
        </div>
        {/* Column 3: Validation & Account */}
        <div className="flex flex-col">
          <FlowNode id="node9" title="9. Upload des Documents" description={['Upload des documents requis', "Pièce d'identité, permis de chasse/licence de tir", 'Justificatif de domicile', 'Documents associés au compte utilisateur']} stepNumber={9} type="process" actions={[{
          text: 'Validation administrative après paiement'
        }]} expanded={expandedNodes['node9']} onToggle={() => toggleNode('node9')} />
          <FlowConnection />
          <FlowNode id="node10" title="10. Paiement Sécurisé" description={['Redirection vers plateforme de paiement', 'Saisie des informations bancaires', 'Validation de la transaction']} stepNumber={10} type="process" actions={[{
          text: 'Succès → Confirmation commande',
          goto: '11'
        }, {
          text: 'Échec → Retour au tunnel'
        }]} expanded={expandedNodes['node10']} onToggle={() => toggleNode('node10')} />
          <FlowConnection />
          <FlowNode id="node11" title="11. Confirmation et Validation" description={['Page de confirmation avec numéro', 'Email de confirmation envoyé', "Statut: 'En attente de validation administrative'"]} stepNumber={11} type="process" actions={[{
          text: 'Notification admin pour validation',
          goto: '12'
        }]} expanded={expandedNodes['node11']} onToggle={() => toggleNode('node11')} />
          <FlowConnection />
          <FlowNode id="node12" title="12. Processus Administratif" description={['Administrateur reçoit notification', 'Vérification des documents fournis', 'Contrôle de conformité de la commande', "Vérification du statut légal de l'utilisateur"]} stepNumber={12} type="decision" actions={[{
          text: 'Validation → Préparation expédition'
        }, {
          text: 'Rejet → Annulation et remboursement'
        }]} expanded={expandedNodes['node12']} onToggle={() => toggleNode('node12')} />
          <FlowConnection />
          <FlowNode id="node13" title="13. Espace Client" description={["Accès à 'Mon compte'", 'Historique des commandes', 'Gestion des adresses', 'Modification des informations personnelles', "Consultation de l'état des documents", 'Téléchargement des factures']} stepNumber={13} type="end" expanded={expandedNodes['node13']} onToggle={() => toggleNode('node13')} />
        </div>
      </div>
      {/* Simplified Visual Flow Diagram */}
      <div className="mt-12 p-6 border-2 border-gray-200 rounded-lg bg-white">
        <h2 className="text-xl font-bold mb-6 text-center">
          Diagramme Visuel Simplifié
        </h2>
        <div className="overflow-x-auto">
          <div className="min-w-[800px]">
            <div className="flex flex-col items-center">
              <div className="flex justify-center space-x-8 mb-8">
                <div className="bg-green-50 border-2 border-green-300 rounded-lg p-3 text-center w-40">
                  <p className="font-medium">Navigation Anonyme</p>
                </div>
                <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-3 text-center w-40">
                  <p className="font-medium">Ajout Panier</p>
                </div>
                <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-3 text-center w-40">
                  <p className="font-medium">Validation Panier</p>
                </div>
                <div className="bg-amber-50 border-2 border-amber-300 rounded-lg p-3 text-center w-40">
                  <p className="font-medium">Connexion/Inscription</p>
                </div>
              </div>
              <div className="flex flex-col items-center">
                <ArrowDownComponent />
                <div className="flex justify-center space-x-8 mb-8">
                  <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-3 text-center w-40">
                    <p className="font-medium">Tunnel de Commande</p>
                  </div>
                  <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-3 text-center w-40">
                    <p className="font-medium">Upload Documents</p>
                  </div>
                  <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-3 text-center w-40">
                    <p className="font-medium">Paiement</p>
                  </div>
                </div>
                <ArrowDownComponent />
                <div className="flex justify-center space-x-8 mb-8">
                  <div className="bg-amber-50 border-2 border-amber-300 rounded-lg p-3 text-center w-40">
                    <p className="font-medium">Validation Admin</p>
                  </div>
                  <div className="bg-purple-50 border-2 border-purple-300 rounded-lg p-3 text-center w-40">
                    <p className="font-medium">Expédition</p>
                  </div>
                </div>
                <ArrowDownComponent />
                <div className="bg-purple-50 border-2 border-purple-300 rounded-lg p-3 text-center w-60">
                  <p className="font-medium">Suivi Commande Espace Client</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Advantages section */}
      <div className="mt-12 p-6 border-2 border-gray-200 rounded-lg bg-white">
        <h2 className="text-xl font-bold mb-4">Avantages de cette Approche</h2>
        <ul className="space-y-2 list-disc pl-5">
          <li>
            <span className="font-medium">
              Expérience utilisateur optimale :
            </span>{' '}
            Navigation libre sans friction de connexion
          </li>
          <li>
            <span className="font-medium">Conversion préservée :</span> Le
            panier se remplit avant la demande de connexion
          </li>
          <li>
            <span className="font-medium">Données sécurisées :</span> Les
            informations personnelles ne sont demandées qu'au moment nécessaire
          </li>
          <li>
            <span className="font-medium">Création de compte naturelle :</span>{' '}
            L'utilisateur voit l'intérêt de créer un compte pour finaliser son
            achat
          </li>
          <li>
            <span className="font-medium">Gestion des stocks :</span>{' '}
            Réservation temporaire des articles pendant la navigation
          </li>
        </ul>
        <h3 className="text-lg font-bold mt-6 mb-3">Sécurité Maintenue</h3>
        <ul className="space-y-2 list-disc pl-5">
          <li>Validation administrative systématique avant expédition</li>
          <li>Vérification des documents obligatoire</li>
          <li>Authentification requise pour les données sensibles</li>
          <li>Journalisation complète de toutes les transactions</li>
          <li>Contrôles d'âge lors de l'inscription</li>
        </ul>
      </div>
    </div>;
};
// Helper component for arrows in the simplified diagram
const ArrowDownComponent = () => <div className="h-8 flex items-center justify-center my-2">
    <div className="h-full w-0.5 bg-gray-300"></div>
  </div>;
export default UserFlow;