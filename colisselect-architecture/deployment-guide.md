# Guide de Déploiement - Colisselect

## Table des Matières
1. [Prérequis Système](#1-prérequis-système)
2. [Installation de l'Environnement](#2-installation-de-lenvironnement)
3. [Configuration de la Base de Données](#3-configuration-de-la-base-de-données)
4. [Déploiement de l'Application](#4-déploiement-de-lapplication)
5. [Configuration des Services](#5-configuration-des-services)
6. [Tests et Validation](#6-tests-et-validation)
7. [Mise en Production](#7-mise-en-production)
8. [Maintenance et Monitoring](#8-maintenance-et-monitoring)

---

## 1. Prérequis Système

### 1.1 Serveur VPS Recommandé
```yaml
Spécifications minimales:
  CPU: 4 vCores
  RAM: 8GB
  Stockage: 160GB SSD
  Bande passante: 1TB/mois
  OS: Ubuntu 22.04 LTS

Spécifications recommandées:
  CPU: 8 vCores
  RAM: 16GB
  Stockage: 320GB SSD
  Bande passante: 2TB/mois
```

### 1.2 Stack Technique
- **OS** : Ubuntu 22.04 LTS
- **Web Server** : LiteSpeed 6.0+
- **PHP** : 8.2+
- **Base de Données** : MySQL 8.0+
- **Cache** : Redis 7.0+
- **SSL** : Let's Encrypt
- **Monitoring** : Nagios + Grafana

---

## 2. Installation de l'Environnement

### 2.1 Mise à Jour du Système
```bash
#!/bin/bash
# Mise à jour complète du système
sudo apt update && sudo apt upgrade -y

# Installation des paquets essentiels
sudo apt install -y curl wget git unzip software-properties-common \
    apt-transport-https ca-certificates gnupg lsb-release

# Configuration du fuseau horaire
sudo timedatectl set-timezone Europe/Paris

# Configuration de la locale
sudo locale-gen fr_FR.UTF-8
sudo update-locale LANG=fr_FR.UTF-8
```

### 2.2 Installation de LiteSpeed
```bash
#!/bin/bash
# Téléchargement et installation de LiteSpeed
wget -O - https://repo.litespeed.sh | sudo bash
sudo apt update
sudo apt install -y openlitespeed

# Configuration initiale
sudo /usr/local/lsws/bin/lshttpd -v
sudo systemctl enable lsws
sudo systemctl start lsws

# Configuration du mot de passe admin
sudo /usr/local/lsws/admin/misc/admpass.sh
```

### 2.3 Installation de PHP 8.2
```bash
#!/bin/bash
# Ajout du repository PHP
sudo add-apt-repository ppa:ondrej/php -y
sudo apt update

# Installation de PHP et extensions
sudo apt install -y php8.2 php8.2-fpm php8.2-mysql php8.2-redis \
    php8.2-curl php8.2-gd php8.2-mbstring php8.2-xml php8.2-zip \
    php8.2-json php8.2-bcmath php8.2-intl php8.2-opcache

# Configuration PHP pour production
sudo tee /etc/php/8.2/fpm/conf.d/99-colisselect.ini << EOF
; Configuration Colisselect
memory_limit = 256M
max_execution_time = 60
max_input_time = 60
post_max_size = 50M
upload_max_filesize = 50M
max_file_uploads = 20

; OPcache
opcache.enable = 1
opcache.memory_consumption = 128
opcache.interned_strings_buffer = 8
opcache.max_accelerated_files = 4000
opcache.revalidate_freq = 2
opcache.fast_shutdown = 1

; Security
expose_php = Off
allow_url_fopen = Off
allow_url_include = Off
EOF

# Redémarrage PHP-FPM
sudo systemctl restart php8.2-fpm
```

### 2.4 Installation de MySQL 8.0
```bash
#!/bin/bash
# Installation de MySQL
sudo apt install -y mysql-server mysql-client

# Sécurisation de l'installation
sudo mysql_secure_installation

# Configuration pour production
sudo tee -a /etc/mysql/mysql.conf.d/mysqld.cnf << EOF

# Configuration Colisselect
[mysqld]
# Performance
innodb_buffer_pool_size = 4G
innodb_log_file_size = 256M
innodb_flush_log_at_trx_commit = 2
innodb_flush_method = O_DIRECT

# Sécurité
bind-address = 127.0.0.1
skip-networking = 0
local-infile = 0

# Logs
slow_query_log = 1
slow_query_log_file = /var/log/mysql/slow.log
long_query_time = 2

# Charset
character-set-server = utf8mb4
collation-server = utf8mb4_unicode_ci
EOF

# Redémarrage MySQL
sudo systemctl restart mysql
```

### 2.5 Installation de Redis
```bash
#!/bin/bash
# Installation de Redis
sudo apt install -y redis-server

# Configuration sécurisée
sudo tee /etc/redis/redis.conf << EOF
# Configuration Redis Colisselect
bind 127.0.0.1
port 6379
timeout 300
keepalive 60

# Sécurité
requirepass $(openssl rand -base64 32)
rename-command FLUSHDB ""
rename-command FLUSHALL ""
rename-command DEBUG ""

# Persistence
save 900 1
save 300 10
save 60 10000

# Memory
maxmemory 2gb
maxmemory-policy allkeys-lru
EOF

# Redémarrage Redis
sudo systemctl restart redis-server
sudo systemctl enable redis-server
```

---

## 3. Configuration de la Base de Données

### 3.1 Création de la Base de Données
```bash
#!/bin/bash
# Connexion à MySQL et création de la base
mysql -u root -p << EOF
-- Création de la base de données
CREATE DATABASE colisselect CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Création de l'utilisateur applicatif
CREATE USER 'colisselect_user'@'localhost' IDENTIFIED BY 'STRONG_PASSWORD_HERE';
GRANT SELECT, INSERT, UPDATE, DELETE ON colisselect.* TO 'colisselect_user'@'localhost';

-- Utilisateur pour les sauvegardes
CREATE USER 'backup_user'@'localhost' IDENTIFIED BY 'BACKUP_PASSWORD_HERE';
GRANT SELECT, LOCK TABLES ON colisselect.* TO 'backup_user'@'localhost';

FLUSH PRIVILEGES;
EOF
```

### 3.2 Import du Schéma
```bash
#!/bin/bash
# Import du schéma de base
mysql -u colisselect_user -p colisselect < database/schema.sql

# Import des données d'exemple (optionnel)
mysql -u colisselect_user -p colisselect < database/sample-data.sql

# Vérification de l'import
mysql -u colisselect_user -p colisselect -e "SHOW TABLES;"
```

### 3.3 Configuration des Sauvegardes
```bash
#!/bin/bash
# Script de sauvegarde automatique
sudo tee /usr/local/bin/backup-colisselect.sh << 'EOF'
#!/bin/bash

# Configuration
DB_NAME="colisselect"
DB_USER="backup_user"
DB_PASS="BACKUP_PASSWORD_HERE"
BACKUP_DIR="/var/backups/colisselect"
DATE=$(date +%Y%m%d_%H%M%S)
RETENTION_DAYS=30

# Création du répertoire de sauvegarde
mkdir -p $BACKUP_DIR

# Sauvegarde de la base de données
mysqldump -u $DB_USER -p$DB_PASS \
  --single-transaction \
  --routines \
  --triggers \
  --events \
  $DB_NAME | gzip > $BACKUP_DIR/colisselect_$DATE.sql.gz

# Sauvegarde des fichiers de l'application
tar -czf $BACKUP_DIR/files_$DATE.tar.gz \
  /var/www/colisselect/uploads \
  /var/www/colisselect/config \
  /var/www/colisselect/.env

# Nettoyage des anciennes sauvegardes
find $BACKUP_DIR -name "*.sql.gz" -mtime +$RETENTION_DAYS -delete
find $BACKUP_DIR -name "*.tar.gz" -mtime +$RETENTION_DAYS -delete

# Log du résultat
echo "$(date): Sauvegarde terminée - $BACKUP_DIR" >> /var/log/colisselect-backup.log
EOF

# Permissions et cron
sudo chmod +x /usr/local/bin/backup-colisselect.sh
sudo crontab -e
# Ajouter: 0 2 * * * /usr/local/bin/backup-colisselect.sh
```

---

## 4. Déploiement de l'Application

### 4.1 Préparation des Répertoires
```bash
#!/bin/bash
# Création de la structure de répertoires
sudo mkdir -p /var/www/colisselect
sudo mkdir -p /var/www/colisselect/{public,src,templates,config,logs,uploads}
sudo mkdir -p /var/www/colisselect/uploads/{testimonials,blog,documents}

# Permissions
sudo chown -R www-data:www-data /var/www/colisselect
sudo chmod -R 755 /var/www/colisselect
sudo chmod -R 775 /var/www/colisselect/{logs,uploads}
```

### 4.2 Configuration de l'Application
```bash
#!/bin/bash
# Création du fichier de configuration
sudo tee /var/www/colisselect/.env << EOF
# Configuration Colisselect Production

# Application
APP_ENV=production
APP_DEBUG=false
APP_URL=https://colisselect.com
APP_KEY=$(openssl rand -base64 32)

# Base de données
DB_HOST=localhost
DB_NAME=colisselect
DB_USER=colisselect_user
DB_PASS=STRONG_PASSWORD_HERE

# Redis
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
REDIS_PASS=REDIS_PASSWORD_HERE

# Email
MAIL_DRIVER=smtp
MAIL_HOST=smtp.sendgrid.net
MAIL_PORT=587
MAIL_USERNAME=apikey
MAIL_PASSWORD=YOUR_SENDGRID_API_KEY
MAIL_FROM_ADDRESS=noreply@colisselect.com
MAIL_FROM_NAME="Colisselect"

# APIs Externes
DHL_API_KEY=YOUR_DHL_API_KEY
FEDEX_API_KEY=YOUR_FEDEX_API_KEY
UPS_API_KEY=YOUR_UPS_API_KEY

# Paiement
STRIPE_PUBLIC_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...
PAYPAL_CLIENT_ID=YOUR_PAYPAL_CLIENT_ID
PAYPAL_CLIENT_SECRET=YOUR_PAYPAL_CLIENT_SECRET

# Sécurité
ENCRYPTION_KEY=$(openssl rand -base64 32)
JWT_SECRET=$(openssl rand -base64 64)
EOF

# Sécurisation du fichier
sudo chmod 600 /var/www/colisselect/.env
sudo chown www-data:www-data /var/www/colisselect/.env
```

### 4.3 Déploiement du Code
```bash
#!/bin/bash
# Clone du repository (ou upload des fichiers)
cd /var/www/colisselect

# Si utilisation de Git
git clone https://github.com/votre-org/colisselect.git .
git checkout production

# Installation des dépendances Composer
composer install --no-dev --optimize-autoloader

# Installation des dépendances NPM et build
npm install --production
npm run build

# Permissions finales
sudo chown -R www-data:www-data /var/www/colisselect
sudo chmod -R 755 /var/www/colisselect
sudo chmod -R 775 /var/www/colisselect/{logs,uploads,cache}
```

---

## 5. Configuration des Services

### 5.1 Configuration LiteSpeed
```bash
# Configuration du Virtual Host
sudo tee /usr/local/lsws/conf/vhosts/colisselect/vhconf.conf << EOF
docRoot                   /var/www/colisselect/public
vhDomain                  colisselect.com, www.colisselect.com
vhAliases                 
adminEmails               admin@colisselect.com
enableGzip                1

errorlog {
  useServer               1
  logLevel                WARN
  rollingSize             10M
}

accesslog {
  useServer               0
  fileName                /var/www/colisselect/logs/access.log
  logFormat               "%h %l %u %t \"%r\" %>s %b"
  rollingSize             100M
  keepDays                30
}

scripthandler {
  add                     lsphp82 php
}

phpIniOverride {
php_admin_value open_basedir "/var/www/colisselect:/tmp"
}

rewrite {
  enable                  1
  autoLoadHtaccess        1
}

vhssl {
  keyFile                 /etc/letsencrypt/live/colisselect.com/privkey.pem
  certFile                /etc/letsencrypt/live/colisselect.com/cert.pem
  certChain               /etc/letsencrypt/live/colisselect.com/chain.pem
}
EOF
```

### 5.2 Configuration SSL avec Let's Encrypt
```bash
#!/bin/bash
# Installation de Certbot
sudo apt install -y certbot

# Génération du certificat SSL
sudo certbot certonly --webroot \
  -w /var/www/colisselect/public \
  -d colisselect.com \
  -d www.colisselect.com \
  --email admin@colisselect.com \
  --agree-tos \
  --non-interactive

# Renouvellement automatique
sudo crontab -e
# Ajouter: 0 12 * * * /usr/bin/certbot renew --quiet
```

### 5.3 Configuration du Firewall
```bash
#!/bin/bash
# Configuration UFW
sudo ufw --force reset
sudo ufw default deny incoming
sudo ufw default allow outgoing

# Ports autorisés
sudo ufw allow ssh
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw allow 7080/tcp  # LiteSpeed Admin (temporaire)

# Activation du firewall
sudo ufw --force enable

# Vérification
sudo ufw status verbose
```

---

## 6. Tests et Validation

### 6.1 Tests de Connectivité
```bash
#!/bin/bash
# Test de la base de données
mysql -u colisselect_user -p -e "SELECT 1 FROM users LIMIT 1;" colisselect

# Test de Redis
redis-cli -a REDIS_PASSWORD ping

# Test du serveur web
curl -I https://colisselect.com/api/health

# Test des APIs externes
curl -s "https://colisselect.com/api/test/dhl" | jq .
curl -s "https://colisselect.com/api/test/fedex" | jq .
```

### 6.2 Tests Fonctionnels
```bash
#!/bin/bash
# Test de création de devis
curl -X POST https://colisselect.com/api/quotes \
  -H "Content-Type: application/json" \
  -d '{
    "origin_country": "FR",
    "destination_country": "DE",
    "weight": 2.5,
    "dimensions": {"length": 30, "width": 20, "height": 15},
    "service_type": "standard",
    "customer_email": "test@example.com"
  }'

# Test de tracking
curl -s "https://colisselect.com/api/tracking/COL1697823456001" | jq .

# Test de l'interface web
curl -I https://colisselect.com/
```

### 6.3 Tests de Performance
```bash
#!/bin/bash
# Installation d'Apache Bench
sudo apt install -y apache2-utils

# Test de charge basique
ab -n 1000 -c 10 https://colisselect.com/

# Test de l'API
ab -n 500 -c 5 -H "Content-Type: application/json" \
  -p quote-test.json https://colisselect.com/api/quotes/calculate
```

---

## 7. Mise en Production

### 7.1 Checklist Pré-Production
```yaml
Infrastructure:
  - [ ] Serveur configuré et sécurisé
  - [ ] Base de données optimisée
  - [ ] SSL configuré et valide
  - [ ] Firewall activé
  - [ ] Sauvegardes automatiques

Application:
  - [ ] Code déployé et testé
  - [ ] Configuration production
  - [ ] Variables d'environnement sécurisées
  - [ ] Logs configurés
  - [ ] Cache activé

Monitoring:
  - [ ] Health checks configurés
  - [ ] Alertes en place
  - [ ] Métriques collectées
  - [ ] Status page opérationnelle

Sécurité:
  - [ ] Mots de passe forts
  - [ ] Accès SSH sécurisé
  - [ ] Permissions fichiers correctes
  - [ ] Headers de sécurité
```

### 7.2 Script de Déploiement
```bash
#!/bin/bash
# Script de déploiement automatisé

set -e  # Arrêt en cas d'erreur

echo "🚀 Début du déploiement Colisselect"

# Sauvegarde pré-déploiement
echo "📦 Sauvegarde pré-déploiement..."
/usr/local/bin/backup-colisselect.sh

# Mise à jour du code
echo "📥 Mise à jour du code..."
cd /var/www/colisselect
git pull origin production

# Installation des dépendances
echo "📚 Installation des dépendances..."
composer install --no-dev --optimize-autoloader
npm ci --production
npm run build

# Migrations de base de données
echo "🗄️ Migrations de base de données..."
php artisan migrate --force

# Nettoyage du cache
echo "🧹 Nettoyage du cache..."
php artisan cache:clear
php artisan config:cache
php artisan route:cache

# Redémarrage des services
echo "🔄 Redémarrage des services..."
sudo systemctl reload php8.2-fpm
sudo systemctl reload lsws

# Tests post-déploiement
echo "✅ Tests post-déploiement..."
curl -f https://colisselect.com/api/health || exit 1

echo "🎉 Déploiement terminé avec succès!"
```

### 7.3 Rollback Procedure
```bash
#!/bin/bash
# Procédure de rollback

echo "⚠️  Début du rollback..."

# Arrêt des services
sudo systemctl stop lsws

# Restauration du code
cd /var/www/colisselect
git reset --hard HEAD~1

# Restauration de la base de données
LATEST_BACKUP=$(ls -t /var/backups/colisselect/colisselect_*.sql.gz | head -1)
zcat $LATEST_BACKUP | mysql -u colisselect_user -p colisselect

# Redémarrage des services
sudo systemctl start lsws

echo "✅ Rollback terminé"
```

---

## 8. Maintenance et Monitoring

### 8.1 Installation de Nagios
```bash
#!/bin/bash
# Installation de Nagios Core
sudo apt install -y nagios4 nagios-plugins-contrib

# Configuration pour Colisselect
sudo tee /etc/nagios4/conf.d/colisselect.cfg << EOF
# Configuration Nagios pour Colisselect

define host {
    use                     linux-server
    host_name              colisselect-prod
    alias                  Serveur Production Colisselect
    address                127.0.0.1
}

define service {
    use                    generic-service
    host_name              colisselect-prod
    service_description    HTTP
    check_command          check_http!-H colisselect.com -S
}

define service {
    use                    generic-service
    host_name              colisselect-prod
    service_description    MySQL
    check_command          check_mysql!-H localhost -u nagios -p password
}

define service {
    use                    generic-service
    host_name              colisselect-prod
    service_description    Redis
    check_command          check_tcp!6379
}
EOF

# Redémarrage Nagios
sudo systemctl restart nagios4
```

### 8.2 Logs et Monitoring
```bash
#!/bin/bash
# Configuration de la rotation des logs
sudo tee /etc/logrotate.d/colisselect << EOF
/var/www/colisselect/logs/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 644 www-data www-data
    postrotate
        systemctl reload php8.2-fpm
    endscript
}
EOF

# Script de monitoring personnalisé
sudo tee /usr/local/bin/monitor-colisselect.sh << 'EOF'
#!/bin/bash

# Vérification de l'espace disque
DISK_USAGE=$(df / | awk 'NR==2 {print $5}' | sed 's/%//')
if [ $DISK_USAGE -gt 90 ]; then
    echo "CRITICAL: Espace disque à ${DISK_USAGE}%"
    # Envoi d'alerte
fi

# Vérification de la charge système
LOAD=$(uptime | awk -F'load average:' '{print $2}' | awk '{print $1}' | sed 's/,//')
if (( $(echo "$LOAD > 4.0" | bc -l) )); then
    echo "WARNING: Charge système élevée: $LOAD"
fi

# Vérification des processus critiques
for service in mysql redis-server php8.2-fpm lsws; do
    if ! systemctl is-active --quiet $service; then
        echo "CRITICAL: Service $service arrêté"
    fi
done
EOF

sudo chmod +x /usr/local/bin/monitor-colisselect.sh

# Exécution toutes les 5 minutes
sudo crontab -e
# Ajouter: */5 * * * * /usr/local/bin/monitor-colisselect.sh
```

### 8.3 Maintenance Préventive
```bash
#!/bin/bash
# Script de maintenance hebdomadaire
sudo tee /usr/local/bin/maintenance-colisselect.sh << 'EOF'
#!/bin/bash

echo "🔧 Début de la maintenance Colisselect - $(date)"

# Nettoyage des logs anciens
find /var/log -name "*.log" -mtime +30 -delete
find /var/www/colisselect/logs -name "*.log" -mtime +7 -delete

# Optimisation de la base de données
mysql -u root -p << SQL
USE colisselect;
OPTIMIZE TABLE shipments;
OPTIMIZE TABLE tracking_events;
OPTIMIZE TABLE quotes;
OPTIMIZE TABLE blog_posts;
SQL

# Nettoyage du cache Redis
redis-cli -a REDIS_PASSWORD FLUSHDB

# Mise à jour des statistiques
php /var/www/colisselect/artisan stats:update

# Vérification de l'intégrité
php /var/www/colisselect/artisan check:integrity

echo "✅ Maintenance terminée - $(date)"
EOF

sudo chmod +x /usr/local/bin/maintenance-colisselect.sh

# Exécution tous les dimanches à 3h
sudo crontab -e
# Ajouter: 0 3 * * 0 /usr/local/bin/maintenance-colisselect.sh
```

---

## Conclusion

Ce guide de déploiement fournit toutes les étapes nécessaires pour mettre en production le site Colisselect de manière sécurisée et optimisée. 

### Points Clés
- **Sécurité** : Configuration robuste avec firewall, SSL et permissions appropriées
- **Performance** : Optimisation de tous les composants (PHP, MySQL, Redis)
- **Fiabilité** : Sauvegardes automatiques et monitoring complet
- **Maintenabilité** : Scripts d'automatisation et procédures documentées

### Prochaines Étapes
1. Personnaliser les configurations selon l'environnement spécifique
2. Tester le déploiement sur un environnement de staging
3. Former l'équipe aux procédures de maintenance
4. Planifier les mises à jour et évolutions futures