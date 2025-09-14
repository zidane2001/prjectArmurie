import React from 'react';
import { Link } from 'react-router-dom';
const Footer: React.FC = () => {
  return <footer className="bg-gray-800 text-white">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-lg font-semibold mb-4">Armurerie</h3>
            <p className="text-gray-300 text-sm">
              Votre spécialiste en armes et accessoires depuis 1995. Conformité
              légale et sécurité sont nos priorités.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4">Informations</h3>
            <ul className="space-y-2 text-gray-300 text-sm">
              <li>
                <Link to="/a-propos" className="hover:text-white">
                  À propos
                </Link>
              </li>
              <li>
                <Link to="/mentions-legales" className="hover:text-white">
                  Mentions légales
                </Link>
              </li>
              <li>
                <Link to="/cgv" className="hover:text-white">
                  Conditions générales
                </Link>
              </li>
              <li>
                <Link to="/confidentialite" className="hover:text-white">
                  Politique de confidentialité
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4">Service client</h3>
            <ul className="space-y-2 text-gray-300 text-sm">
              <li>
                <Link to="/contact" className="hover:text-white">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-white">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/livraison" className="hover:text-white">
                  Livraison
                </Link>
              </li>
              <li>
                <Link to="/retours" className="hover:text-white">
                  Retours et remboursements
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4">Informations légales</h3>
            <ul className="space-y-2 text-gray-300 text-sm">
              <li>N° d'autorisation: AUT-000-0000</li>
              <li>SIRET: 000 000 000 00000</li>
              <li>Tél: 01 23 45 67 89</li>
              <li>Email: contact@armurerie.fr</li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-gray-700 text-center text-gray-400 text-sm">
          <p>© {new Date().getFullYear()} Armurerie. Tous droits réservés.</p>
          <p className="mt-2">
            Conformément à la législation en vigueur, l'accès à certains
            produits est soumis à la présentation de documents réglementaires.
          </p>
        </div>
      </div>
    </footer>;
};
export default Footer;