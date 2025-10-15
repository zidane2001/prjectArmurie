<?php
/**
 * Database - Classe de gestion de connexion et requêtes DB
 * Couche: Accès aux données
 * Pattern: Singleton pour une seule connexion PDO
 */

class Database {
    private static ?Database $instance = null;
    private PDO $connection;

    /**
     * Configuration de la base de données
     */
    private const DB_CONFIG = [
        'host' => 'localhost',
        'dbname' => 'colisselect_db',
        'charset' => 'utf8mb4'
    ];

    /**
     * Constructeur privé (Singleton)
     */
    private function __construct(array $config = []) {
        $config = array_merge(self::DB_CONFIG, $config);
        
        try {
            $dsn = "mysql:host={$config['host']};dbname={$config['dbname']};charset={$config['charset']}";
            
            $this->connection = new PDO(
                $dsn,
                $config['username'] ?? $_ENV['DB_USERNAME'],
                $config['password'] ?? $_ENV['DB_PASSWORD'],
                [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_EMULATE_PREPARES => false,
                    PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4"
                ]
            );
        } catch (PDOException $e) {
            error_log("Erreur connexion DB: " . $e->getMessage());
            throw new RuntimeException("Impossible de se connecter à la base de données");
        }
    }

    /**
     * Obtenir l'instance unique (Singleton)
     */
    public static function getInstance(array $config = []): Database {
        if (self::$instance === null) {
            self::$instance = new Database($config);
        }
        return self::$instance;
    }

    /**
     * Exécuter une requête SELECT avec paramètres préparés
     * @param string $sql Requête SQL
     * @param array $params Paramètres pour requête préparée
     * @return array Résultats
     */
    public function query(string $sql, array $params = []): array {
        try {
            $stmt = $this->connection->prepare($sql);
            $stmt->execute($params);
            return $stmt->fetchAll();
        } catch (PDOException $e) {
            error_log("Erreur requête DB: " . $e->getMessage());
            throw $e;
        }
    }

    /**
     * Exécuter une requête INSERT/UPDATE/DELETE
     * @param string $sql Requête SQL
     * @param array $params Paramètres pour requête préparée
     * @return bool Succès de l'opération
     */
    public function execute(string $sql, array $params = []): bool {
        try {
            $stmt = $this->connection->prepare($sql);
            return $stmt->execute($params);
        } catch (PDOException $e) {
            error_log("Erreur exécution DB: " . $e->getMessage());
            throw $e;
        }
    }

    /**
     * Obtenir l'ID du dernier insert
     */
    public function lastInsertId(): int {
        return (int) $this->connection->lastInsertId();
    }

    /**
     * Obtenir la connexion PDO brute (pour transactions)
     */
    public function getConnection(): PDO {
        return $this->connection;
    }

    /**
     * Démarrer une transaction
     */
    public function beginTransaction(): bool {
        return $this->connection->beginTransaction();
    }

    /**
     * Valider une transaction
     */
    public function commit(): bool {
        return $this->connection->commit();
    }

    /**
     * Annuler une transaction
     */
    public function rollBack(): bool {
        return $this->connection->rollBack();
    }

    /**
     * Exécuter une fonction dans une transaction
     * @param callable $callback Fonction à exécuter
     * @return mixed Résultat du callback
     */
    public function transaction(callable $callback) {
        try {
            $this->beginTransaction();
            $result = $callback($this);
            $this->commit();
            return $result;
        } catch (Exception $e) {
            $this->rollBack();
            error_log("Erreur transaction: " . $e->getMessage());
            throw $e;
        }
    }

    /**
     * Vérifier la connexion à la DB
     */
    public function ping(): bool {
        try {
            $this->connection->query('SELECT 1');
            return true;
        } catch (PDOException $e) {
            return false;
        }
    }

    /**
     * Empêcher le clonage (Singleton)
     */
    private function __clone() {}

    /**
     * Empêcher la désérialisation (Singleton)
     */
    public function __wakeup() {
        throw new RuntimeException("Cannot unserialize singleton");
    }
}
